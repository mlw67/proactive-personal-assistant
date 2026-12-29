/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
import test from 'node:test'
import assert from 'node:assert/strict'
import { firstWorkspaceDirectory, workspaceMainDirectory } from '../lib/workspace-dir.js'

test('DSH 0.4 workspace directories come from the default environment, not workspace.path', () => {
  const registry = {
    environments: {
      mainDirectory(id) {
        assert.equal(id, 'env-1')
        return 'E:/work/main'
      },
    },
  }
  const workspace = { id: 'ws-1', title: 'Work', defaultEnvironmentId: 'env-1' }
  assert.equal(workspace.path, undefined)
  assert.equal(workspaceMainDirectory(workspace, registry), 'E:/work/main')
})

test('the first workspace with a readable main directory wins', () => {
  const registry = {
    environments: {
      mainDirectory(id) {
        if (id === 'env-2') return 'D:/workspace/two'
        throw new Error('missing environment')
      },
    },
    list() {
      return [
        { id: 'ws-broken', defaultEnvironmentId: 'missing' },
        { id: 'ws-2', defaultEnvironmentId: 'env-2' },
        { id: 'ws-3', defaultEnvironmentId: 'env-3' },
      ]
    },
  }
  assert.equal(firstWorkspaceDirectory(registry), 'D:/workspace/two')
})

test('legacy workspace.path and unavailable registries remain safe fallbacks', () => {
  assert.equal(workspaceMainDirectory({ path: 'C:/legacy' }, null), 'C:/legacy')
  assert.equal(workspaceMainDirectory({ defaultEnvironmentId: 'e', path: 'C:/legacy' }, { environments: { mainDirectory() { throw new Error('gone') } } }), 'C:/legacy')
  assert.equal(firstWorkspaceDirectory({ list() { return [{ path: 'C:/old' }] } }), 'C:/old')
  assert.equal(firstWorkspaceDirectory(null), null)
  assert.equal(firstWorkspaceDirectory({ list() { throw new Error('not ready') } }), null)
  assert.equal(workspaceMainDirectory(null, {}), null)
})
