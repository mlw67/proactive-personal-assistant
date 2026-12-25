/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  compareVersions, createUpdateService, isOurGitSource, parseStableVersion, parseTagListing,
  pinnedGitSpec, UPDATE_PACKAGE, UPDATE_REPO,
} from '../lib/updater.js'

const sha = (char) => char.repeat(40)
const OLD = sha('a')
const NEW = sha('b')
const latest = (version = '1.4.0', commit = NEW) => ({
  version, tag: `v${version}`, sha: commit, url: `https://github.com/${UPDATE_REPO}/releases/tag/v${version}`,
})

function managerWith(bundle, overrides = {}) {
  const calls = []
  const manager = {
    calls,
    async listBundles() { calls.push(['listBundles']); return [bundle] },
    async updateBundle(...args) {
      calls.push(['updateBundle', ...args])
      return { from: '1.3.0', to: '1.4.0', step: 'install', result: { changed: true, application: 'applied', stage: 'install', target: UPDATE_PACKAGE, version: '1.4.0' } }
    },
    async removeBundle(name) {
      calls.push(['removeBundle', name])
      return { changed: true, application: 'applied', stage: 'remove', target: name }
    },
    async installBundle(spec, options) {
      calls.push(['installBundle', spec, options])
      return { changed: true, application: 'applied', stage: 'install', target: spec, version: options.expected.version }
    },
    ...overrides,
  }
  return manager
}

test('semver helpers compare numeric parts and reject non-stable tags', () => {
  assert.equal(parseStableVersion('v1.2.0'), '1.2.0')
  assert.equal(parseStableVersion('1.10.3'), '1.10.3')
  assert.equal(parseStableVersion('v1.3.0-rc.1'), null)
  assert.equal(parseStableVersion('main'), null)
  assert.equal(compareVersions('1.2.0', '1.10.0'), -1)
  assert.equal(compareVersions('1.10.0', '1.2.0'), 1)
  assert.equal(compareVersions('1.2.0', '1.2.0'), 0)
  assert.throws(() => compareVersions('bad', '1.0.0'))
})

test('parseTagListing selects the highest stable tag and its peeled commit', () => {
  const stdout = [
    `${sha('1')}\trefs/tags/v1.2.0`,
    `${sha('2')}\trefs/tags/v1.3.0`,
    `${sha('c')}\trefs/tags/v1.3.0^{}`,
    `${sha('3')}\trefs/tags/v1.2.0-rc.1`,
    `${sha('4')}\trefs/tags/v1.9.0`,
    `${sha('5')}\trefs/tags/v1.10.0`,
    `${sha('6')}\trefs/tags/not-a-version`,
  ].join('\n')
  const best = parseTagListing(stdout)
  assert.equal(best.version, '1.10.0')
  assert.equal(best.sha, sha('5'))
  assert.equal(best.tag, 'v1.10.0')
  const annotated = parseTagListing(stdout.split('\n').slice(0, 4).join('\n'))
  assert.equal(annotated.version, '1.3.0')
  assert.equal(annotated.sha, sha('c'), 'annotated tags must use the peeled commit, never the tag object')
  assert.equal(parseTagListing(''), null)
})

test('only the public GitHub repository source forms are recognised for migration', () => {
  assert.equal(isOurGitSource('github:mlw67/proactive-personal-assistant'), true)
  assert.equal(isOurGitSource('github:mlw67/proactive-personal-assistant#' + OLD), true)
  assert.equal(isOurGitSource('git+https://github.com/mlw67/proactive-personal-assistant.git#' + OLD), true)
  assert.equal(isOurGitSource('https://github.com/mlw67/proactive-personal-assistant'), true)
  assert.equal(isOurGitSource('link:../proactive-personal-assistant'), false)
  assert.equal(isOurGitSource('github:someone/other#main'), false)
  assert.equal(pinnedGitSpec(latest('1.4.0', NEW)), `git+https://github.com/${UPDATE_REPO}.git#${NEW}`)
})

test('update check reports current, available, local-only and manager-missing states', async () => {
  let sourceCalls = 0
  const gitBundle = { name: UPDATE_PACKAGE, version: '1.3.0', installed: true, removable: true, enabled: true, update: 'git', source: `github:${UPDATE_REPO}#${OLD}` }
  const service = createUpdateService({
    managerProvider: () => managerWith(gitBundle),
    latestRelease: async () => { sourceCalls += 1; return latest('1.4.0') },
    currentVersion: '1.3.0',
  })
  const available = await service.check()
  assert.equal(available.ok, true)
  assert.equal(available.status, 'available')
  assert.equal(available.canApply, true)
  assert.equal(available.mode, 'plugin-manager')
  assert.equal(available.latest.sha, NEW)
  await service.check()
  assert.equal(sourceCalls, 1, 'release tag lookup is cached')
  await service.check({ force: true })
  assert.equal(sourceCalls, 2)

  const current = await createUpdateService({ managerProvider: () => managerWith(gitBundle), latestRelease: async () => latest('1.3.0'), currentVersion: '1.3.0' }).check()
  assert.equal(current.status, 'current')
  assert.equal(current.canApply, false)
  const local = { ...gitBundle, update: undefined, source: 'link:E:/dev/proactive-personal-assistant' }
  const linked = await createUpdateService({ managerProvider: () => managerWith(local), latestRelease: async () => latest('1.4.0'), currentVersion: '1.3.0' }).check()
  assert.equal(linked.status, 'available')
  assert.equal(linked.canApply, false)
  assert.equal(linked.reason, 'LOCAL_LINK')
  const missing = await createUpdateService({ managerProvider: () => null, latestRelease: async () => latest('1.4.0'), currentVersion: '1.3.0' }).check()
  assert.equal(missing.canApply, false)
  assert.equal(missing.reason, 'PLUGIN_MANAGER_UNAVAILABLE')
})

test('apply uses DSH pluginManager.updateBundle for git and registry-installed bundles', async () => {
  const gitBundle = { name: UPDATE_PACKAGE, version: '1.3.0', installed: true, removable: true, enabled: true, update: 'git', source: `github:${UPDATE_REPO}#${OLD}` }
  const manager = managerWith(gitBundle)
  const service = createUpdateService({ managerProvider: () => manager, latestRelease: async () => latest('1.4.0'), currentVersion: '1.3.0' })
  const updated = await service.apply()
  assert.equal(updated.ok, true)
  assert.equal(updated.updated, true)
  assert.equal(updated.from, '1.3.0')
  assert.equal(updated.to, '1.4.0')
  assert.equal(updated.restartRequired, false)
  const call = manager.calls.find((row) => row[0] === 'updateBundle')
  assert.deepEqual(call, ['updateBundle', UPDATE_PACKAGE, '1.4.0', { spec: `git+https://github.com/${UPDATE_REPO}.git#${NEW}` }])
  assert.equal(manager.calls.some((row) => row[0] === 'removeBundle' || row[0] === 'installBundle'), false)

  const registryBundle = { ...gitBundle, update: 'registry', source: `@deepseek-ai/dsh-feishu@1.3.0` }
  const registryManager = managerWith(registryBundle)
  const registry = createUpdateService({ managerProvider: () => registryManager, latestRelease: async () => latest('1.4.0'), currentVersion: '1.3.0' })
  assert.equal((await registry.apply()).ok, true)
  const registryCall = registryManager.calls.find((row) => row[0] === 'updateBundle')
  assert.deepEqual(registryCall, ['updateBundle', UPDATE_PACKAGE, '1.4.0'])
})

test('unpinned GitHub shorthand migrates through removeBundle + pinned installBundle, with restore on failure', async () => {
  const unpinned = { name: UPDATE_PACKAGE, version: '1.3.0', installed: true, removable: true, enabled: true, source: 'github:mlw67/proactive-personal-assistant' }
  const manager = managerWith(unpinned)
  const service = createUpdateService({ managerProvider: () => manager, latestRelease: async () => latest('1.4.0'), currentVersion: '1.3.0' })
  const check = await service.check()
  assert.equal(check.canApply, true)
  assert.equal(check.mode, 'replace')
  const result = await service.apply()
  assert.equal(result.ok, true)
  assert.equal(result.to, '1.4.0')
  const mutations = manager.calls.filter((row) => row[0] === 'removeBundle' || row[0] === 'installBundle')
  assert.deepEqual(mutations.map((row) => row[0]), ['removeBundle', 'installBundle'])
  assert.equal(mutations[0][1], UPDATE_PACKAGE)
  assert.equal(mutations[1][1], `git+https://github.com/${UPDATE_REPO}.git#${NEW}`)
  assert.deepEqual(mutations[1][2], { expected: { name: UPDATE_PACKAGE, version: '1.4.0' }, enabled: true })

  const failManager = managerWith(unpinned, {
    async installBundle(spec, options) {
      failManager.calls.push(['installBundle', spec, options])
      if (spec.includes('#')) return { changed: false, application: 'failed', stage: 'install', target: spec, error: { code: 'operation-error', diagnostic: 'git fetch failed' } }
      return { changed: true, application: 'applied', stage: 'install', target: spec, version: options.expected.version }
    },
  })
  const failed = await createUpdateService({ managerProvider: () => failManager, latestRelease: async () => latest('1.4.0'), currentVersion: '1.3.0' }).apply()
  assert.equal(failed.ok, false)
  assert.equal(failed.code, 'UPDATE_FAILED')
  assert.equal(failed.stage, 'install')
  assert.equal(failed.restored, true)
  assert.match(failed.detail, /git fetch failed/)
  const installs = failManager.calls.filter((row) => row[0] === 'installBundle')
  assert.equal(installs.length, 2)
  assert.equal(installs[1][1], 'github:mlw67/proactive-personal-assistant')
  assert.deepEqual(installs[1][2], { expected: { name: UPDATE_PACKAGE, version: '1.3.0' }, enabled: true })
})

test('failed pluginManager updates expose diagnostics and restoration state; unavailable source does not touch the manager', async () => {
  const bundle = { name: UPDATE_PACKAGE, version: '1.3.0', installed: true, removable: true, enabled: true, update: 'git', source: `github:${UPDATE_REPO}#${OLD}` }
  const failedManager = managerWith(bundle, {
    async updateBundle(...args) {
      failedManager.calls.push(['updateBundle', ...args])
      return { from: '1.3.0', to: '1.4.0', step: 'install', result: { changed: false, application: 'failed', error: { code: 'operation-error', diagnostic: 'permission denied' } }, restore: { changed: true, application: 'applied' } }
    },
  })
  const failed = await createUpdateService({ managerProvider: () => failedManager, latestRelease: async () => latest('1.4.0'), currentVersion: '1.3.0' }).apply()
  assert.equal(failed.ok, false)
  assert.equal(failed.restored, true)
  assert.match(failed.detail, /permission denied/)

  const restartManager = managerWith(bundle, {
    async updateBundle(...args) {
      restartManager.calls.push(['updateBundle', ...args])
      return { from: '1.3.0', to: '1.4.0', step: 'install', result: { changed: true, application: 'restart-required', restartReason: 'no-hmr', stage: 'install' } }
    },
  })
  const restart = await createUpdateService({ managerProvider: () => restartManager, latestRelease: async () => latest('1.4.0'), currentVersion: '1.3.0' }).apply()
  assert.equal(restart.ok, true)
  assert.equal(restart.restartRequired, true)
  assert.equal(restart.restartReason, 'no-hmr')

  const localManager = managerWith({ ...bundle, update: undefined, source: 'link:E:/dev/proactive-personal-assistant' })
  const local = await createUpdateService({ managerProvider: () => localManager, latestRelease: async () => latest('1.4.0'), currentVersion: '1.3.0' }).apply()
  assert.equal(local.ok, false)
  assert.equal(local.code, 'LOCAL_LINK')
  assert.equal(localManager.calls.some((row) => row[0] === 'updateBundle' || row[0] === 'removeBundle' || row[0] === 'installBundle'), false)
})

test('a release lookup failure is a structured check error', async () => {
  const error = new Error('offline')
  error.code = 'UPDATE_CHECK_FAILED'
  const service = createUpdateService({ managerProvider: () => null, latestRelease: async () => { throw error }, currentVersion: '1.3.0' })
  const checked = await service.check()
  assert.equal(checked.ok, false)
  assert.equal(checked.code, 'UPDATE_CHECK_FAILED')
  assert.equal((await service.apply()).ok, false)
})
