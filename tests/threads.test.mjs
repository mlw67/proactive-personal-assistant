/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
import test from 'node:test'
import assert from 'node:assert/strict'
import { contextPrefix, splitContextPrefix } from '../lib/threads.js'

test('context prefixes round-trip task and notice threads with labels containing separators', () => {
  const task = { kind: 'task', id: 'T-001', label: 'Outline · round one' }
  const taskText = contextPrefix(task)
  assert.equal(taskText, '【任务 · T-001 · Outline · round one】')
  assert.deepEqual(splitContextPrefix(taskText + ' 给我一个下一步'), { context: task, text: '给我一个下一步' })

  const notice = { kind: 'notice', id: 'N-0002', label: 'Check the deadline' }
  assert.deepEqual(splitContextPrefix(contextPrefix(notice) + 'What now?'), { context: notice, text: 'What now?' })
})

test('legacy task prefixes and plain chat messages stay compatible', () => {
  assert.deepEqual(splitContextPrefix('【Outline · T-009】Do the next thing'), {
    context: { kind: 'task', id: 'T-009', label: 'Outline' }, text: 'Do the next thing',
  })
  assert.deepEqual(splitContextPrefix('A regular message with no context'), { context: null, text: 'A regular message with no context' })
  assert.deepEqual(splitContextPrefix('【not a thread marker】 hello'), { context: null, text: '【not a thread marker】 hello' })
})

test('contextPrefix sanitises newlines/brackets and supports old taskId callers', () => {
  assert.equal(contextPrefix({ taskId: 'T-003', title: 'Line\nBreak' }), '【任务 · T-003 · Line Break】')
  assert.equal(contextPrefix({ kind: 'task', id: '', label: 'Only a label' }), '【Only a label】')
  assert.equal(contextPrefix(null), '')
})
