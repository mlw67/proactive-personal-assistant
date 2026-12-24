/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
import test from 'node:test'
import assert from 'node:assert/strict'
import { buildTaskDraftPrompt, parseTaskDraftOutput, TASK_DRAFT_SYSTEM } from '../lib/task-draft.js'
import { localMs } from './helpers.mjs'

test('task draft prompt carries today and the user text without a domain seed', () => {
  const prompt = buildTaskDraftPrompt('  下周三前写一份一页纸方案，先列三个重点  ', { nowMs: localMs(2026, 12, 24, 10), today: '2026-12-24' })
  assert.match(prompt.user, /当前日期：2026-12-24（周四/)
  assert.match(prompt.user, /一页纸方案/)
  assert.equal(prompt.system, TASK_DRAFT_SYSTEM)
  assert.match(prompt.system, /不要创建任务/)
  assert.match(prompt.system, /nextAction/)
  assert.match(prompt.system, /tags/)
})

test('parseTaskDraftOutput accepts JSON fenced in markdown and normalises draft fields', () => {
  const raw = '```json\n' + JSON.stringify({
    title: '整理一页纸方案', outcome: '一份可分享的方案',
    nextAction: '列出三个重点', acceptance: ['包含三个重点', '能直接发送', ''],
    priority: 'P1', due: '2026-12-30', tags: ['#工作', ' 方案 ', '', '工作'], notes: '下周三前完成',
  }) + '\n```'
  const result = parseTaskDraftOutput(raw)
  assert.equal(result.ok, true)
  assert.equal(result.draft.title, '整理一页纸方案')
  assert.equal(result.draft.priority, 'p1')
  assert.equal(result.draft.due, '2026-12-30')
  assert.equal(result.draft.acceptance, '包含三个重点\n能直接发送')
  assert.deepEqual(result.draft.tags, ['工作', '方案'])
  assert.deepEqual(result.missing, [])
})

test('parseTaskDraftOutput keeps missing fields null and never invents invalid dates or priorities', () => {
  const result = parseTaskDraftOutput(JSON.stringify({
    title: '只给了目标', outcome: null, nextAction: null, acceptance: [], priority: 'P9', due: '2026-02-30', tags: [], notes: null,
  }))
  assert.equal(result.ok, true)
  assert.equal(result.draft.priority, null)
  assert.equal(result.draft.due, null)
  assert.equal(result.draft.acceptance, null)
  assert.deepEqual(result.missing, ['outcome', 'nextAction', 'acceptance', 'priority', 'due', 'tags', 'notes'])
  const fallback = parseTaskDraftOutput(JSON.stringify({ title: 'snake', next_action: 'one step', acceptance: 'one\ntwo' }))
  assert.equal(fallback.draft.nextAction, 'one step')
  assert.equal(fallback.draft.acceptance, 'one\ntwo')
})

test('parseTaskDraftOutput rejects invalid or title-less output with stable codes', () => {
  assert.equal(parseTaskDraftOutput('').code, 'EMPTY_DRAFT')
  assert.equal(parseTaskDraftOutput('no json here').code, 'BAD_DRAFT_JSON')
  assert.equal(parseTaskDraftOutput('{bad json}').code, 'BAD_DRAFT_JSON')
  assert.equal(parseTaskDraftOutput(JSON.stringify({ outcome: 'x' })).code, 'DRAFT_TITLE_MISSING')
})
