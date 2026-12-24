/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
// Read-only, deterministic briefs. Nothing here calls a model or mutates a
// task. The output is plain data; the browser owns all presentation wording.

import { dateKey, iso, isValidDateKey, toMs } from './time.js'

const PRIORITY_RANK = { p0: 0, p1: 1, p2: 2, p3: 3 }
const STATUS_RANK = { doing: 0, review: 1, next: 2, inbox: 3, paused: 4, done: 5 }
const ACTIONABLE = new Set(['inbox', 'next', 'doing'])
const OPEN = new Set(['inbox', 'next', 'doing', 'review'])

function dayNumber(value) {
  if (!isValidDateKey(value)) return null
  const [y, m, d] = value.split('-').map(Number)
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000)
}

function keyFromDayNumber(n) {
  const date = new Date(n * 86400000)
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`
}

export function mondayOf(date) {
  const n = dayNumber(date)
  if (n === null) return null
  const dow = new Date(n * 86400000).getUTCDay() // 0 Sunday ... 6 Saturday
  return keyFromDayNumber(n - ((dow + 6) % 7))
}

function daysToDue(task, today) {
  if (!task || !isValidDateKey(task.due)) return null
  return dayNumber(task.due) - dayNumber(today)
}

function priority(task) {
  return Object.prototype.hasOwnProperty.call(PRIORITY_RANK, task?.priority) ? task.priority : 'p2'
}

function isClosed(task) {
  return task.status === 'done' || task.status === 'paused'
}

function isActive(task) {
  return task.status !== 'done'
}

function sortOpen(a, b, today) {
  const pa = PRIORITY_RANK[priority(a)]
  const pb = PRIORITY_RANK[priority(b)]
  if (pa !== pb) return pa - pb
  const ao = daysToDue(a, today) < 0 ? 0 : 1
  const bo = daysToDue(b, today) < 0 ? 0 : 1
  if (ao !== bo) return ao - bo
  const due = String(a.due || '9999-12-31').localeCompare(String(b.due || '9999-12-31'))
  if (due !== 0) return due
  const s = (STATUS_RANK[a.status] ?? 9) - (STATUS_RANK[b.status] ?? 9)
  if (s !== 0) return s
  return String(a.id || '').localeCompare(String(b.id || ''))
}

function why(task, today, days) {
  const out = []
  if (days !== null && days < 0) out.push('overdue')
  else if (days === 0) out.push('due_today')
  if (priority(task) === 'p0') out.push('p0')
  else if (priority(task) === 'p1') out.push('p1')
  if (task.status === 'doing') out.push('doing')
  if (!task.nextAction) out.push('no_next_action')
  return out
}

function actionItem(task, today) {
  const days = daysToDue(task, today)
  return {
    id: task.id,
    title: task.title,
    priority: priority(task),
    status: task.status,
    due: task.due || null,
    nextAction: task.nextAction || null,
    outcome: task.outcome || null,
    daysToDue: days,
    overdue: days !== null && days < 0,
    dueToday: days === 0,
    why: why(task, today, days),
  }
}

function compactTask(task, today) {
  const days = daysToDue(task, today)
  const closed = isClosed(task)
  return {
    id: task.id, title: task.title, priority: priority(task), status: task.status,
    due: task.due || null, nextAction: task.nextAction || null,
    daysToDue: days, overdue: !closed && days !== null && days < 0, dueToday: !closed && days === 0,
  }
}

function dateOfInstant(value) {
  const ms = Date.parse(value || '')
  return Number.isFinite(ms) ? dateKey(ms) : null
}

function todayList(tasks, today, extra = {}) {
  const open = tasks.filter(isActive)
  const actionable = open.filter((task) => ACTIONABLE.has(task.status))
  const sorted = actionable.slice().sort((a, b) => sortOpen(a, b, today))
  const overdue = open.filter((task) => !isClosed(task) && daysToDue(task, today) < 0)
  const review = open.filter((task) => task.status === 'review')
  const dueToday = actionable.filter((task) => daysToDue(task, today) === 0)
  return {
    period: 'daily',
    date: today,
    generatedAt: extra.nowIso || '',
    topActions: sorted.slice(0, 3).map((task) => actionItem(task, today)),
    topActionCount: sorted.length,
    overdue: overdue.slice().sort((a, b) => sortOpen(a, b, today)).map((task) => compactTask(task, today)),
    review: review.map((task) => compactTask(task, today)),
    dueToday: dueToday.map((task) => compactTask(task, today)),
    counts: {
      total: tasks.length,
      active: open.length,
      actionable: actionable.length,
      doing: tasks.filter((task) => task.status === 'doing').length,
      overdue: overdue.length,
      dueToday: dueToday.length,
      review: review.length,
      openDecisions: Number(extra.openDecisions) || 0,
      unread: Number(extra.unread) || 0,
    },
  }
}

function weekList(tasks, today, start, end, extra = {}) {
  const inRange = (key) => typeof key === 'string' && key >= start && key <= end
  const active = tasks.filter((task) => !isClosed(task))
  const dueThisWeek = active.filter((task) => inRange(task.due))
  const completedThisWeek = tasks
    .filter((task) => task.status === 'done' && inRange(dateOfInstant(task.completedAt || task.updatedAt)))
    .sort((a, b) => String(b.completedAt || b.updatedAt || '').localeCompare(String(a.completedAt || a.updatedAt || '')))
  const createdThisWeek = tasks.filter((task) => inRange(dateOfInstant(task.createdAt)))
  const overdue = active.filter((task) => daysToDue(task, today) < 0)
  const actionable = active.filter((task) => ACTIONABLE.has(task.status)).slice().sort((a, b) => sortOpen(a, b, today))
  const review = active.filter((task) => task.status === 'review')
  const byStatus = { inbox: 0, next: 0, doing: 0, review: 0, paused: 0, done: 0 }
  for (const task of tasks) byStatus[task.status] = (byStatus[task.status] || 0) + 1
  return {
    period: 'weekly',
    today,
    weekStart: start,
    weekEnd: end,
    generatedAt: extra.nowIso || '',
    topActions: actionable.slice(0, 3).map((task) => actionItem(task, today)),
    topActionCount: actionable.length,
    dueThisWeek: dueThisWeek.slice().sort((a, b) => sortOpen(a, b, today)).map((task) => compactTask(task, today)),
    completedThisWeek: completedThisWeek.map((task) => ({
      ...compactTask(task, today),
      completedAt: task.completedAt || task.updatedAt || null,
    })),
    overdue: overdue.slice().sort((a, b) => sortOpen(a, b, today)).map((task) => compactTask(task, today)),
    review: review.map((task) => compactTask(task, today)),
    byStatus,
    counts: {
      total: tasks.length,
      active: active.length,
      dueThisWeek: dueThisWeek.length,
      completedThisWeek: completedThisWeek.length,
      createdThisWeek: createdThisWeek.length,
      doing: byStatus.doing || 0,
      overdue: overdue.length,
      review: review.length,
      openDecisions: Number(extra.openDecisions) || 0,
      unread: Number(extra.unread) || 0,
    },
  }
}

export function buildQuadrants(tasks, today) {
  const groups = {
    important_urgent: [],
    important_not_urgent: [],
    urgent_not_important: [],
    not_important_not_urgent: [],
  }
  for (const task of tasks) {
    if (isClosed(task)) continue
    const days = daysToDue(task, today)
    const important = priority(task) === 'p0' || priority(task) === 'p1'
    const urgent = days !== null && days <= 0
    const key = important
      ? (urgent ? 'important_urgent' : 'important_not_urgent')
      : (urgent ? 'urgent_not_important' : 'not_important_not_urgent')
    groups[key].push({
      ...compactTask(task, today), important, urgent,
      urgencyReason: days !== null && days < 0 ? 'overdue' : (days === 0 ? 'due_today' : null),
    })
  }
  for (const key of Object.keys(groups)) {
    groups[key].sort((a, b) => sortOpen(a, b, today))
  }
  return {
    generatedAt: '',
    today,
    rule: { important: 'p0_or_p1', urgent: 'overdue_or_due_today' },
    groups: [
      { key: 'important_urgent', tasks: groups.important_urgent },
      { key: 'important_not_urgent', tasks: groups.important_not_urgent },
      { key: 'urgent_not_important', tasks: groups.urgent_not_important },
      { key: 'not_important_not_urgent', tasks: groups.not_important_not_urgent },
    ],
  }
}

/**
 * Build the three read-only views from task records. `extras` only feeds
 * counts that live beside tasks (open decisions and unread notices).
 */
export function buildBriefs(tasks, nowArg, extras = {}) {
  const nowMs = toMs(nowArg)
  const today = dateKey(nowMs)
  const start = mondayOf(today)
  const end = keyFromDayNumber(dayNumber(start) + 6)
  const nowIso = iso(nowMs)
  const extra = { ...extras, nowIso }
  return {
    generatedAt: nowIso,
    daily: todayList(tasks, today, extra),
    weekly: weekList(tasks, today, start, end, extra),
    quadrants: { ...buildQuadrants(tasks, today), generatedAt: nowIso },
  }
}
