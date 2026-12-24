/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
import test from 'node:test'
import assert from 'node:assert/strict'
import { buildBriefs, mondayOf } from '../lib/briefs.js'
import { localMs } from './helpers.mjs'

const NOW = localMs(2026, 12, 24, 10)
const iso = (ms) => new Date(ms).toISOString()

function task(overrides) {
  return {
    id: 'T-000', title: 'Untitled', outcome: null, nextAction: 'Take a step', acceptance: null,
    status: 'next', priority: 'p2', due: null, tags: [], notes: null,
    createdAt: iso(localMs(2026, 12, 1, 9)), updatedAt: iso(localMs(2026, 12, 20, 9)),
    completedAt: null, reviewRequestedAt: null, lastProgress: null,
    autonomy: { enabled: false, state: 'off', maxRounds: 1, roundsUsed: 0, activeRun: null, lastResult: null, lastRunAt: null },
    ...overrides,
  }
}

test('buildBriefs produces deterministic daily, weekly and quadrant views without mutation', () => {
  const tasks = [
    task({ id: 'T-001', title: 'Overdue high', priority: 'p0', status: 'doing', due: '2026-12-22', nextAction: 'Fix the blocker' }),
    task({ id: 'T-002', title: 'Important later', priority: 'p1', status: 'next', due: '2026-12-30', nextAction: 'Draft outline' }),
    task({ id: 'T-003', title: 'Due today', priority: 'p2', status: 'next', due: '2026-12-24', nextAction: null, createdAt: iso(localMs(2026, 12, 23, 9)) }),
    task({ id: 'T-004', title: 'Parked idea', priority: 'p3', status: 'inbox', due: null, nextAction: 'Decide later' }),
    task({ id: 'T-005', title: 'Needs review', priority: 'p1', status: 'review', due: '2026-12-23', nextAction: 'Check evidence' }),
    task({ id: 'T-006', title: 'Finished this week', priority: 'p2', status: 'done', due: '2026-12-23', completedAt: iso(localMs(2026, 12, 24, 9)), createdAt: iso(localMs(2026, 12, 22, 9)) }),
    task({ id: 'T-007', title: 'Paused high', priority: 'p0', status: 'paused', due: '2026-12-20' }),
    task({ id: 'T-008', title: 'Next week', priority: 'p2', status: 'next', due: '2027-01-05' }),
  ]
  const snapshot = JSON.stringify(tasks)
  const briefs = buildBriefs(tasks, NOW, { openDecisions: 2, unread: 3 })
  assert.equal(JSON.stringify(tasks), snapshot, 'brief builders must not mutate task records')
  assert.equal(briefs.daily.date, '2026-12-24')
  assert.equal(briefs.daily.topActions.length, 3)
  assert.deepEqual(briefs.daily.topActions.map((item) => item.id), ['T-001', 'T-002', 'T-003'])
  assert.deepEqual(briefs.daily.topActions[0].why, ['overdue', 'p0', 'doing'])
  assert.ok(briefs.daily.topActions[2].why.includes('due_today'))
  assert.ok(briefs.daily.topActions[2].why.includes('no_next_action'))
  assert.equal(briefs.daily.counts.actionable, 5)
  assert.equal(briefs.daily.counts.overdue, 2)
  assert.equal(briefs.daily.counts.review, 1)
  assert.equal(briefs.daily.counts.openDecisions, 2)
  assert.equal(briefs.daily.counts.unread, 3)
  assert.deepEqual(briefs.daily.overdue.map((item) => item.id), ['T-001', 'T-005'])

  assert.equal(briefs.weekly.weekStart, '2026-12-21')
  assert.equal(briefs.weekly.weekEnd, '2026-12-27')
  assert.equal(briefs.weekly.counts.dueThisWeek, 3)
  assert.equal(briefs.weekly.counts.completedThisWeek, 1)
  assert.equal(briefs.weekly.counts.createdThisWeek, 2)
  assert.equal(briefs.weekly.completedThisWeek[0].id, 'T-006')
  assert.equal(briefs.weekly.completedThisWeek[0].overdue, false)
  assert.equal(briefs.weekly.byStatus.done, 1)
  assert.equal(briefs.weekly.byStatus.paused, 1)

  const groups = Object.fromEntries(briefs.quadrants.groups.map((group) => [group.key, group.tasks.map((item) => item.id)]))
  assert.deepEqual(groups.important_urgent, ['T-001', 'T-005'])
  assert.deepEqual(groups.important_not_urgent, ['T-002'])
  assert.deepEqual(groups.urgent_not_important, ['T-003'])
  assert.deepEqual(groups.not_important_not_urgent, ['T-008', 'T-004'])
  assert.equal(briefs.quadrants.today, '2026-12-24')
})

test('weekly ISO range starts on Monday and handles an empty ledger', () => {
  assert.equal(mondayOf('2026-12-24'), '2026-12-21')
  assert.equal(mondayOf('2026-12-27'), '2026-12-21')
  assert.equal(mondayOf('2026-12-28'), '2026-12-28')
  const empty = buildBriefs([], NOW, {})
  assert.equal(empty.daily.topActions.length, 0)
  assert.equal(empty.daily.counts.total, 0)
  assert.equal(empty.weekly.counts.total, 0)
  assert.equal(empty.quadrants.groups.reduce((sum, group) => sum + group.tasks.length, 0), 0)
  assert.match(empty.generatedAt, /^2026-12-24T/)
})

test('overdue is not shown for completed tasks and review/due lists keep useful details', () => {
  const done = task({ id: 'T-010', title: 'Done late', status: 'done', due: '2026-12-01', completedAt: iso(localMs(2026, 12, 24, 8)) })
  const briefs = buildBriefs([done], NOW)
  assert.equal(briefs.weekly.completedThisWeek[0].overdue, false)
  assert.equal(briefs.daily.overdue.length, 0)
  assert.deepEqual(briefs.daily.review, [])
})
