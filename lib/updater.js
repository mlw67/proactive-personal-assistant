/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
// Explicit, user-triggered updates for this bundle. Checking uses git's
// ls-remote against the public GitHub repository; applying delegates the file
// operations, HMR/reload and rollback to DSH's pluginManager.

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { PLUGIN_VERSION } from './constants.js'

export const UPDATE_PACKAGE = 'dsh-proactive-personal-assistant'
export const UPDATE_REPO = 'mlw67/proactive-personal-assistant'
export const UPDATE_REMOTE = `https://github.com/${UPDATE_REPO}.git`
export const UPDATE_RELEASE_BASE = `https://github.com/${UPDATE_REPO}/releases/tag/`
const execFileAsync = promisify(execFile)

function parseParts(value) {
  const match = String(value ?? '').trim().match(/^v?(\d+)\.(\d+)\.(\d+)$/)
  if (!match) return null
  const parts = match.slice(1).map(Number)
  if (parts.some((part) => !Number.isSafeInteger(part))) return null
  return parts
}

/** Parse a stable SemVer release version (with an optional leading v). */
export function parseStableVersion(value) {
  const parts = parseParts(value)
  return parts ? parts.join('.') : null
}

/** Compare two stable versions: -1 when a < b, 0 when equal, 1 when a > b. */
export function compareVersions(a, b) {
  const left = parseParts(a)
  const right = parseParts(b)
  if (!left || !right) throw new Error('invalid version')
  for (let i = 0; i < 3; i += 1) {
    if (left[i] !== right[i]) return left[i] < right[i] ? -1 : 1
  }
  return 0
}

/** Pick the newest stable vX.Y.Z tag from `git ls-remote --tags` output. */
export function parseTagListing(stdout) {
  const tags = new Map()
  for (const raw of String(stdout ?? '').split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const tab = line.indexOf('\t')
    const ref = tab < 0 ? line : line.slice(tab + 1)
    const sha = (tab < 0 ? line.split(/\s+/)[0] : line.slice(0, tab)).trim()
    if (!/^refs\/tags\//.test(ref) || !/^[0-9a-f]{40}$/i.test(sha)) continue
    let name = ref.slice('refs/tags/'.length)
    const peeled = name.endsWith('^{}')
    if (peeled) name = name.slice(0, -3)
    if (!parseStableVersion(name)) continue
    const entry = tags.get(name) || { direct: null, peeled: null }
    if (peeled) entry.peeled = sha.toLowerCase()
    else entry.direct = sha.toLowerCase()
    tags.set(name, entry)
  }
  let best = null
  for (const [tag, entry] of tags) {
    // Annotated tags expose the commit on refs/tags/<tag>^{}; lightweight
    // tags point at the commit directly. Never install a tag object as a commit.
    const sha = entry.peeled || entry.direct
    if (!sha) continue
    const version = parseStableVersion(tag)
    if (!best || compareVersions(version, best.version) > 0) {
      best = { version, tag, sha, url: UPDATE_RELEASE_BASE + encodeURIComponent(tag) }
    }
  }
  return best
}

/** Resolve the remote's latest release tag and its commit without asking for credentials. */
export async function gitLatestRelease({ remote = UPDATE_REMOTE, timeoutMs = 15000 } = {}) {
  let stdout
  try {
    const result = await execFileAsync('git', ['ls-remote', '--tags', remote], {
      timeout: timeoutMs,
      windowsHide: true,
      maxBuffer: 512 * 1024,
      encoding: 'utf8',
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' },
    })
    stdout = result.stdout
  } catch (error) {
    const failure = new Error('无法连接 GitHub 检查更新')
    failure.code = 'UPDATE_CHECK_FAILED'
    failure.detail = String(error?.stderr || error?.message || error).trim().slice(0, 500)
    throw failure
  }
  const latest = parseTagListing(stdout)
  if (!latest) {
    const failure = new Error('仓库尚未发布可用的版本标签')
    failure.code = 'NO_RELEASE_TAG'
    throw failure
  }
  return latest
}

function normalizedSource(source) {
  return String(source ?? '').trim().replace(/#.*$/, '').replace(/\/+$/, '').toLowerCase()
}

/** Is this the public GitHub repository that this updater was built for? */
export function isOurGitSource(source) {
  const value = normalizedSource(source)
  const repo = `${UPDATE_REPO.toLowerCase()}.git`
  return [
    `github:${UPDATE_REPO.toLowerCase()}`,
    `git+https://github.com/${repo}`, `https://github.com/${repo}`,
    `git+http://github.com/${repo}`, `http://github.com/${repo}`,
    `git+ssh://git@github.com/${repo}`, `ssh://git@github.com/${repo}`,
    `git@github.com:${repo}`, `git+https://github.com/${UPDATE_REPO.toLowerCase()}`,
    `https://github.com/${UPDATE_REPO.toLowerCase()}`,
  ].includes(value)
}

export function pinnedGitSpec(latest) {
  // Use an explicit HTTPS transport: pnpm may resolve `github:…#<commit>`
  // through git@github.com (SSH), which a machine without an SSH key cannot
  // read. The public HTTPS form works with the same Git fetch and DSH's
  // pinnedGitOrigin treats both forms as one repository.
  return `git+https://github.com/${UPDATE_REPO}.git#${latest.sha}`
}

function managerError(value) {
  const failure = value && typeof value === 'object' && 'error' in value ? value.error : value
  if (!failure) return ''
  if (typeof failure === 'string') return failure.slice(0, 600)
  const code = failure.code ? `${failure.code}: ` : ''
  return String(code + (failure.diagnostic || failure.message || failure.reason || '')).slice(0, 600)
}

function applicationSucceeded(application) {
  return application === 'applied' || application === 'restart-required' || application === 'overridden'
}

/**
 * Build the updater with an injected manager provider and release source so
 * tests never touch the network or a real DSH profile.
 */
export function createUpdateService({ managerProvider, latestRelease = gitLatestRelease, currentVersion = PLUGIN_VERSION, now = Date.now, cacheMs = 60000 } = {}) {
  let cachedTags = null
  const getManager = () => {
    try { return managerProvider ? managerProvider() : null } catch { return null }
  }
  async function latest({ force = false } = {}) {
    if (!force && cachedTags && now() - cachedTags.at < cacheMs) return cachedTags.value
    const value = await latestRelease()
    if (!value || !parseStableVersion(value.version) || !/^[0-9a-f]{40}$/i.test(String(value.sha || ''))) {
      const failure = new Error('更新源返回了无效的版本信息')
      failure.code = 'INVALID_RELEASE'
      throw failure
    }
    cachedTags = { at: now(), value }
    return value
  }
  async function readBundle() {
    const manager = getManager()
    if (!manager || typeof manager.listBundles !== 'function') return { manager, managerAvailable: false, bundle: null }
    try {
      const listed = await manager.listBundles({ names: [UPDATE_PACKAGE] })
      const rows = Array.isArray(listed) ? listed : (Array.isArray(listed?.entries) ? listed.entries : [])
      return { manager, managerAvailable: true, bundle: rows.find((item) => item?.name === UPDATE_PACKAGE) || null }
    } catch (error) {
      return { manager, managerAvailable: true, error: error?.message || String(error), bundle: null }
    }
  }
  function availability(bundle) {
    if (!bundle) return { canApply: false, reason: 'NOT_MANAGED', mode: null }
    if (!bundle.installed) return { canApply: false, reason: 'NOT_INSTALLED', mode: null }
    if (bundle.readOnlyReason) return { canApply: false, reason: 'NOT_MANAGED', mode: null }
    if (bundle.update === 'git') return { canApply: Boolean(bundle.removable), reason: bundle.removable ? null : 'NOT_MANAGED', mode: 'plugin-manager' }
    if (bundle.update === 'registry') return { canApply: Boolean(bundle.removable), reason: bundle.removable ? null : 'NOT_MANAGED', mode: 'plugin-manager' }
    if (String(bundle.source || '').toLowerCase().startsWith('link:')) return { canApply: false, reason: 'LOCAL_LINK', mode: null }
    if (bundle.removable && isOurGitSource(bundle.source)) return { canApply: true, reason: null, mode: 'replace' }
    return { canApply: false, reason: 'NOT_MANAGED', mode: null }
  }
  async function check({ force = false } = {}) {
    let latestInfo
    try { latestInfo = await latest({ force }) } catch (error) {
      return { ok: false, code: error?.code || 'UPDATE_CHECK_FAILED', detail: String(error?.detail || error?.message || error).slice(0, 600), currentVersion }
    }
    const state = await readBundle()
    const installedVersion = parseStableVersion(state.bundle?.version) || currentVersion
    const delta = compareVersions(latestInfo.version, installedVersion)
    const status = delta > 0 ? 'available' : (delta === 0 ? 'current' : 'ahead')
    const can = state.managerAvailable ? availability(state.bundle) : { canApply: false, reason: 'PLUGIN_MANAGER_UNAVAILABLE', mode: null }
    return {
      ok: true, status, currentVersion: installedVersion, latest: latestInfo,
      canApply: can.canApply && status === 'available', reason: can.reason || null,
      mode: status === 'available' ? can.mode : null,
    }
  }
  function mapUpdateResult(result) {
    const last = result?.result || {}
    const application = last.application || 'failed'
    if (!applicationSucceeded(application)) {
      return {
        ok: false, code: 'UPDATE_FAILED', stage: result?.step || last.stage || 'install',
        detail: managerError(last.error) || String(last.error || application),
        restored: Boolean(result?.restore && applicationSucceeded(result.restore.application)),
        restoreDetail: result?.restore ? managerError(result.restore.error) : '',
      }
    }
    return { ok: true, updated: true, from: result?.from || '', to: result?.to || '', application, restartRequired: application === 'restart-required', restartReason: last.restartReason || null }
  }
  async function apply() {
    const checked = await check({ force: true })
    if (!checked.ok) return checked
    if (!checked.canApply) return checked.status === 'available'
      ? { ok: false, code: checked.reason || 'NOT_MANAGED', status: checked.status, latest: checked.latest }
      : { ok: true, updated: false, status: checked.status, currentVersion: checked.currentVersion, latest: checked.latest }
    const manager = getManager()
    const state = await readBundle()
    const bundle = state.bundle
    if (!manager || !bundle) return { ok: false, code: 'PLUGIN_MANAGER_UNAVAILABLE' }
    const always = availability(bundle)
    if (!always.canApply) return { ok: false, code: always.reason || 'NOT_MANAGED' }
    const targetVersion = checked.latest.version
    try {
      if (always.mode === 'plugin-manager') {
        const options = bundle.update === 'git' ? { spec: pinnedGitSpec(checked.latest) } : undefined
        const result = options === undefined
          ? await manager.updateBundle(UPDATE_PACKAGE, targetVersion)
          : await manager.updateBundle(UPDATE_PACKAGE, targetVersion, options)
        const mapped = mapUpdateResult(result)
        return { ...mapped, from: mapped.from || bundle.version || currentVersion, to: mapped.to || targetVersion }
      }
      // Older installs used a GitHub shorthand such as github:owner/repo (no
      // full commit), which DSH's updateBundle rightly refuses. One migration
      // replaces it through the same manager: remove, verify/install the
      // pinned release, restore the previous source on failure. Future updates
      // then use DSH's own git updateBundle path.
      const oldSource = String(bundle.source || '')
      const wasEnabled = bundle.enabled !== false
      let removal
      try { removal = await manager.removeBundle(UPDATE_PACKAGE) }
      catch (error) { return { ok: false, code: 'UPDATE_FAILED', stage: 'remove', detail: String(error?.message || error).slice(0, 600) } }
      if (!('application' in (removal || {})) && 'changed' in (removal || {}) && !removal.changed) {
        return { ok: false, code: 'UPDATE_FAILED', stage: 'remove', detail: managerError(removal.error || removal) || 'the installed bundle was not removed' }
      }
      if (removal && (removal.application === 'failed' || removal.application === 'cancelled')) {
        return { ok: false, code: 'UPDATE_FAILED', stage: 'remove', detail: managerError(removal.error) || String(removal.application) }
      }
      let installation
      try {
        installation = await manager.installBundle(pinnedGitSpec(checked.latest), {
          expected: { name: UPDATE_PACKAGE, version: targetVersion }, enabled: wasEnabled,
        })
      } catch (error) {
        installation = { application: 'failed', error: { code: 'operation-error', diagnostic: String(error?.message || error) } }
      }
      const installed = installation && applicationSucceeded(installation.application) && String(installation.version || '') === targetVersion
      if (!installed) {
        let restore = null
        try {
          restore = await manager.installBundle(oldSource, { expected: { name: UPDATE_PACKAGE, version: bundle.version }, enabled: wasEnabled })
        } catch (error) {
          restore = { application: 'failed', error: { code: 'operation-error', diagnostic: String(error?.message || error) } }
        }
        return {
          ok: false, code: 'UPDATE_FAILED', stage: 'install',
          detail: managerError(installation?.error) || 'the new release did not install',
          restored: Boolean(restore && applicationSucceeded(restore.application)),
          restoreDetail: managerError(restore?.error),
        }
      }
      return { ok: true, updated: true, from: bundle.version || currentVersion, to: targetVersion, application: installation.application, restartRequired: installation.application === 'restart-required', restartReason: installation.restartReason || null }
    } catch (error) {
      return { ok: false, code: 'UPDATE_FAILED', detail: String(error?.message || error).slice(0, 600) }
    }
  }
  return { check, apply }
}
