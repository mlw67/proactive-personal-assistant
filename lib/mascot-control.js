/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
// Local process control for the optional Tk mascot. There is no shell string
// interpolation: the Python executable and arguments are spawned as an argv
// array, and only user-owned local processes started from mascot.pid are
// signalled.

import { spawn } from 'node:child_process'
import { readFile, unlink } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { MASCOT_THEMES } from './constants.js'

export function resolveMascotHome(env = process.env) {
  const override = String(env.PERSONAL_AGENT_HOME || '').trim()
  return override ? path.resolve(override) : path.join(os.homedir(), '.personal-agent')
}

export function isProcessAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 1) return false
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return error && error.code === 'EPERM'
  }
}

/**
 * Candidate argv arrays in preference order. Tests can exercise this on any
 * platform without starting Python.
 */
export function buildPythonCandidates({ platform = process.platform, env = process.env, scriptPath, statePath, theme, lang }) {
  const args = [
    '--state', statePath, '--theme', theme, '--lang', lang === 'en' ? 'en' : 'zh',
  ]
  const explicit = String(env.PERSONAL_AGENT_PYTHON || '').trim()
  const candidates = []
  if (explicit) candidates.push({ command: explicit, args: [scriptPath, ...args] })
  if (platform === 'win32') {
    candidates.push({ command: 'pyw', args: ['-3', scriptPath, ...args] })
    candidates.push({ command: 'pythonw', args: [scriptPath, ...args] })
    candidates.push({ command: 'py', args: ['-3', scriptPath, ...args] })
    candidates.push({ command: 'python', args: [scriptPath, ...args] })
  } else {
    candidates.push({ command: 'python3', args: [scriptPath, ...args] })
    candidates.push({ command: 'python', args: [scriptPath, ...args] })
  }
  return candidates
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function waitFor(predicate, timeoutMs, intervalMs = 120) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (await predicate()) return true
    await wait(intervalMs)
  }
  return Boolean(await predicate())
}

function spawnOne(command, args, options) {
  return new Promise((resolve) => {
    let child
    try {
      child = spawn(command, args, {
        detached: true, stdio: 'ignore', windowsHide: true,
        env: options.env, cwd: options.cwd,
      })
    } catch {
      resolve(false)
      return
    }
    let settled = false
    child.once('error', () => {
      if (settled) return
      settled = true
      resolve(false)
    })
    child.once('spawn', () => {
      if (settled) return
      settled = true
      try { child.unref() } catch {}
      resolve(true)
    })
  })
}

export function createMascotController(options = {}) {
  const homeDir = path.resolve(options.homeDir || resolveMascotHome(options.env || process.env))
  const pidPath = path.join(homeDir, 'mascot.pid')
  const statePath = options.statePath
  const scriptPath = options.scriptPath
  const env = { ...(options.env || process.env), PERSONAL_AGENT_HOME: homeDir }
  const platform = options.platform || process.platform
  const spawnImpl = options.spawnImpl || spawnOne
  const logPath = path.join(homeDir, 'mascot.log')

  async function readPid() {
    try {
      const value = Number((await readFile(pidPath, 'utf8')).trim())
      return Number.isInteger(value) && value > 1 ? value : null
    } catch {
      return null
    }
  }

  async function status() {
    const pid = await readPid()
    if (pid && isProcessAlive(pid)) return { running: true, pid }
    return { running: false, pid: null }
  }

  async function removePidIf(pid) {
    try {
      const current = await readPid()
      if (current === pid || !isProcessAlive(current)) await unlink(pidPath)
    } catch {}
  }

  async function start(theme = 'sprout', lang = 'zh') {
    if (!MASCOT_THEMES.includes(theme)) {
      return { ok: false, code: 'INVALID_MASCOT_THEME', message: '未知的小精灵形象' }
    }
    if (typeof statePath !== 'string' || typeof scriptPath !== 'string') {
      return { ok: false, code: 'MASCOT_NOT_CONFIGURED', message: '小精灵脚本路径未配置' }
    }
    const current = await status()
    if (current.running) return { ok: true, running: true, already: true, pid: current.pid, theme }
    const candidates = buildPythonCandidates({ platform, env, scriptPath, statePath, theme, lang })
    for (const candidate of candidates) {
      const spawned = await spawnImpl(candidate.command, candidate.args, { env, cwd: path.dirname(scriptPath) })
      if (!spawned) continue
      const up = await waitFor(async () => (await status()).running, 2400)
      if (up) {
        const after = await status()
        return { ok: true, running: true, pid: after.pid, theme, already: false }
      }
    }
    return {
      ok: false, code: 'MASCOT_START_FAILED', running: false,
      message: `无法启动桌面小精灵。请确认已安装 Python 3.9+ 与 Tkinter，然后重试；日志：${logPath}`,
    }
  }

  async function stop() {
    const current = await status()
    if (!current.running) {
      await removePidIf(null)
      return { ok: true, running: false, stopped: false }
    }
    try {
      process.kill(current.pid, 'SIGTERM')
    } catch (error) {
      if (error && error.code !== 'ESRCH') {
        return { ok: false, code: 'MASCOT_STOP_FAILED', running: true, message: String(error.message || error) }
      }
    }
    let exited = await waitFor(() => !isProcessAlive(current.pid), 2200)
    if (!exited) {
      try { process.kill(current.pid, 'SIGKILL') } catch {}
      exited = await waitFor(() => !isProcessAlive(current.pid), 1200)
    }
    if (!exited) {
      return { ok: false, code: 'MASCOT_STOP_FAILED', running: true, message: '小精灵进程未能在预期时间内退出' }
    }
    await removePidIf(current.pid)
    return { ok: true, running: false, stopped: true, pid: current.pid }
  }

  return { status, start, stop, homeDir, pidPath, logPath, statePath, scriptPath }
}
