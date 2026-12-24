/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {
  buildPythonCandidates, createMascotController, isProcessAlive, resolveMascotHome,
} from '../lib/mascot-control.js'

test('mascot home resolves an explicit override and the default user directory', () => {
  assert.equal(resolveMascotHome({ PERSONAL_AGENT_HOME: '  C:/tmp/custom-home  ' }), path.resolve('C:/tmp/custom-home'))
  assert.equal(resolveMascotHome({}), path.join(os.homedir(), '.personal-agent'))
})

test('Python candidates prefer windowless launchers on Windows and preserve argv', () => {
  const base = {
    scriptPath: 'C:/pkg/mascot/mascot.py', statePath: 'C:/home/mascot-state.json',
    theme: 'datawhale', lang: 'en',
  }
  const win = buildPythonCandidates({ ...base, platform: 'win32', env: {} })
  assert.deepEqual(win.map((item) => item.command), ['pyw', 'pythonw', 'py', 'python'])
  assert.deepEqual(win[0].args.slice(0, 5), ['-3', base.scriptPath, '--state', base.statePath, '--theme'])
  assert.ok(win[0].args.includes('datawhale'))
  assert.ok(win[0].args.includes('en'))
  const linux = buildPythonCandidates({ ...base, platform: 'linux', env: {} })
  assert.deepEqual(linux.map((item) => item.command), ['python3', 'python'])
  assert.deepEqual(linux[0].args.slice(0, 3), [base.scriptPath, '--state', base.statePath])
  const custom = buildPythonCandidates({ ...base, platform: 'linux', env: { PERSONAL_AGENT_PYTHON: '/opt/py' } })
  assert.equal(custom[0].command, '/opt/py')
})

test('mascot controller reports status and refuses invalid themes without spawning', async () => {
  const home = await mkdtemp(path.join(os.tmpdir(), 'pa-mascot-control-'))
  try {
    assert.equal(isProcessAlive(process.pid), true)
    assert.equal(isProcessAlive(0), false)
    assert.equal(isProcessAlive(999_999_999), false)
    const controller = createMascotController({ homeDir: home, statePath: path.join(home, 'state.json'), scriptPath: 'no-script.py', platform: 'linux' })
    assert.deepEqual(await controller.status(), { running: false, pid: null })
    const invalid = await controller.start('unknown', 'zh')
    assert.equal(invalid.code, 'INVALID_MASCOT_THEME')
    const stopped = await controller.stop()
    assert.equal(stopped.ok, true)
    assert.equal(stopped.running, false)
    await writeFile(controller.pidPath, String(process.pid))
    assert.deepEqual(await controller.status(), { running: true, pid: process.pid })
    // Do not call stop() here: the pid deliberately belongs to this test process.
  } finally {
    await rm(home, { recursive: true, force: true })
  }
})
