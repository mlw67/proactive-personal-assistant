/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
// Personal-agent control plane. Pure deterministic rules and durable ledger
// operations live here; model calls live in plugin.js. Every mutation is
// serialized so UI actions, timers and scoped tools cannot overwrite each other.

import {
  TASK_STATUSES, ACTIVE_TASK_STATUSES, PRIORITIES, CHECKPOINT_STATES,
  AUTO_NOTICE_KINDS, DEFAULT_SETTINGS, SETTING_LIMITS, MAX_TASK_ROUNDS, MASCOT_THEMES,
  MAX_TITLE_LENGTH, MAX_BODY_LENGTH,
} from './constants.js'
import {
  toMs, iso, dateKey, addDaysKey, dateKeyToMs, isValidDateKey, isQuietHour,
  sameLocalDay, localHour, parseReminderInstant, truncate, pad2,
} from './time.js'
import { buildBriefs } from './briefs.js'

const PRIORITY_ORDER = { p0: 0, p1: 1, p2: 2, p3: 3 }
const STATUS_ORDER = { doing: 0, review: 1, next: 2, inbox: 3, paused: 4, done: 5 }
const TEXT_FIELDS = ['outcome', 'nextAction', 'acceptance', 'notes']
const EDITABLE_FIELDS = ['title', ...TEXT_FIELDS, 'priority', 'due', 'tags', 'status']
const SCOPE_FIELDS = ['title', 'outcome', 'acceptance', 'priority', 'due']

function ok(extra = {}) { return { ok: true, ...extra } }
function fail(code, message, extra = {}) { return { ok: false, code, message, ...extra } }

function cleanText(value, max = MAX_BODY_LENGTH) {
  const text = String(value ?? '').trim()
  return text ? text.slice(0, max) : null
}

function normaliseTags(value) {
  const raw = Array.isArray(value) ? value : String(value ?? '').split(/[,，]/)
  const tags = []
  for (const item of raw) {
    const tag = String(item ?? '').trim().replace(/^#/, '').slice(0, 24)
    if (tag && !tags.includes(tag)) tags.push(tag)
    if (tags.length >= 8) break
  }
  return tags
}

function normaliseLines(value, maxItems = 20, maxLength = 1000) {
  const raw = Array.isArray(value) ? value : String(value ?? '').split(/\r?\n/)
  const out = []
  for (const item of raw) {
    const text = String(item ?? '').trim()
    if (!text) continue
    out.push(text.slice(0, maxLength))
    if (out.length >= maxItems) break
  }
  return out
}

function buildTaskArtifacts(runs) {
  const out = {}
  const seen = new Set()
  for (const run of runs) {
    const artifacts = Array.isArray(run.artifacts) ? run.artifacts : []
    for (let index = 0; index < artifacts.length; index += 1) {
      const raw = String(artifacts[index] || '').trim()
      if (!raw) continue
      const key = `${run.taskId}\u0000${raw}`
      if (seen.has(key)) continue
      seen.add(key)
      const name = raw.split(/[\\/]/).filter(Boolean).pop() || raw
      if (!out[run.taskId]) out[run.taskId] = []
      out[run.taskId].push({
        key: `${run.id}:${index}`, taskId: run.taskId, runId: run.id, index,
        path: raw, name, round: run.round, addedAt: run.endedAt || run.startedAt,
      })
    }
  }
  return out
}

function normaliseOptionLines(raw) {
  const lines = Array.isArray(raw) ? raw : String(raw ?? '').split(/\r?\n/)
  const out = []
  for (const line of lines) {
    let label = ''
    let detail = null
    if (line && typeof line === 'object') {
      label = String(line.label ?? '').trim()
      detail = cleanText(line.detail ?? line.cost, 500)
    } else {
      const text = String(line ?? '').trim()
      if (!text) continue
      const cut = text.search(/[|｜]/)
      label = (cut >= 0 ? text.slice(0, cut) : text).trim()
      detail = cut >= 0 ? cleanText(text.slice(cut + 1), 500) : null
    }
    if (!label) continue
    out.push({ id: String.fromCharCode(97 + out.length), label: label.slice(0, 180), detail })
    if (out.length >= 4) break
  }
  return out
}

function cleanerSettingsPatch(patch) {
  const out = {}
  if (!patch || typeof patch !== 'object') return { ok: false, patch: out }
  for (const [key, value] of Object.entries(patch)) {
    if (key === 'mascotTheme') {
      if (!MASCOT_THEMES.includes(value)) return { ok: false, patch: out, error: key }
      out[key] = value
      continue
    }
    if (typeof DEFAULT_SETTINGS[key] === 'boolean') {
      if (typeof value === 'boolean') out[key] = value
      continue
    }
    if (Object.prototype.hasOwnProperty.call(SETTING_LIMITS, key)) {
      const n = Number(value)
      if (!Number.isFinite(n)) return { ok: false, patch: out, error: key }
      const min = SETTING_LIMITS[key][0]
      const max = SETTING_LIMITS[key][1]
      out[key] = Math.max(min, Math.min(max, Math.round(n)))
    }
  }
  return { ok: true, patch: out }
}

export class PersonalAgentEngine {
  constructor(domain, options = {}) {
    this.domain = domain
    this.tasks = domain.table('tasks')
    this.notices = domain.table('notices')
    this.decisions = domain.table('decisions')
    this.runs = domain.table('runs')
    this.events = domain.table('events')
    this.settings = domain.global
    this._clock = options.clock || (() => Date.now())
    this._chain = Promise.resolve()
    this.workspaceDir = options.workspaceDir || null
  }

  _now(now) {
    return toMs(now, this._clock())
  }

  _serial(fn) {
    const run = this._chain.then(fn, fn)
    this._chain = run.then(() => undefined, () => undefined)
    return run
  }

  _global() { return this.settings.get() }

  async _nextId(prefix, field, width, nowMs) {
    const g = this._global()
    const n = g[field]
    await this.settings.set({ ...g, [field]: n + 1, updatedAt: iso(nowMs) })
    return `${prefix}-${String(n).padStart(width, '0')}`
  }

  async _event(type, actor, summary, { taskId = null, data, nowMs } = {}) {
    const now = nowMs ?? this._clock()
    const g = this._global()
    const seq = g.nextEventSeq
    const record = {
      id: `E-${String(seq).padStart(6, '0')}`,
      seq,
      ts: iso(now),
      type,
      actor,
      taskId: taskId ?? null,
      summary: truncate(summary, 500),
    }
    if (data !== undefined) record.data = data
    await this.events.put(record.id, record)
    const fresh = this._global()
    await this.settings.set({ ...fresh, nextEventSeq: seq + 1, updatedAt: iso(now) })
    return record
  }

  _entries(table) {
    return [...table.entries()].map(([, value]) => value)
  }

  listTasks() {
    return this._entries(this.tasks).slice().sort(compareTasks)
  }

  listNotices() {
    return this._entries(this.notices).sort((a, b) =>
      String(b.createdAt).localeCompare(String(a.createdAt)))
  }

  listDecisions() {
    return this._entries(this.decisions).sort((a, b) =>
      String(b.createdAt).localeCompare(String(a.createdAt)))
  }

  listRuns() {
    return this._entries(this.runs).sort((a, b) =>
      String(b.startedAt).localeCompare(String(a.startedAt)))
  }

  listEvents() {
    return this._entries(this.events).sort((a, b) => (b.seq || 0) - (a.seq || 0))
  }

  _taskView(task, nowMs) {
    const settings = this._global().settings
    const today = dateKey(nowMs)
    const inactive = task.status === 'done' || task.status === 'paused'
    const overdue = Boolean(task.due && task.due < today && !inactive)
    let dueSoon = false
    if (task.due && !overdue && !inactive) {
      const end = dateKeyToMs(task.due, true)
      dueSoon = end - nowMs <= settings.dueSoonHours * 3600000
    }
    return { ...task, overdue, dueSoon }
  }

  _counts(nowMs) {
    const tasks = this._entries(this.tasks)
    const today = dateKey(nowMs)
    const active = tasks.filter((t) => t.status !== 'done')
    const byStatus = Object.fromEntries(TASK_STATUSES.map((s) => [s, 0]))
    for (const t of tasks) byStatus[t.status] = (byStatus[t.status] || 0) + 1
    return {
      total: tasks.length,
      active: active.length,
      byStatus,
      overdue: active.filter((t) => t.status !== 'paused' && t.due && t.due < today).length,
      dueSoon: active.filter((t) => this._taskView(t, nowMs).dueSoon).length,
      unread: this._entries(this.notices).filter((n) => n.status === 'unread').length,
      scheduled: this._entries(this.notices).filter((n) => n.status === 'scheduled').length,
      openDecisions: this._entries(this.decisions).filter((d) => d.status === 'open').length,
      autonomyEnabled: tasks.filter((t) => t.autonomy.enabled).length,
      autonomyRunning: tasks.filter((t) => t.autonomy.state === 'running').length,
    }
  }

  _budget(nowMs) {
    const g = this._global()
    const s = g.settings
    const usedToday = this._wakesUsedToday(nowMs)
    const lastMs = g.lastAutonomyWakeAt ? Date.parse(g.lastAutonomyWakeAt) : NaN
    const cooldownUntilMs = Number.isFinite(lastMs) ? lastMs + s.cooldownMinutes * 60000 : 0
    const running = this._entries(this.tasks).some((t) => t.autonomy.state === 'running')
    const queued = this._entries(this.tasks).filter((t) =>
      t.autonomy.enabled && t.autonomy.state === 'queued' && !t.autonomy.activeRun).length
    return {
      maxWakesPerDay: s.maxWakesPerDay,
      wakesUsedToday: usedToday,
      wakesRemaining: Math.max(0, s.maxWakesPerDay - usedToday),
      cooldownUntil: cooldownUntilMs > nowMs ? iso(cooldownUntilMs) : null,
      quietHoursActive: isQuietHour(nowMs, s),
      running,
      queued,
      mode: g.mode,
    }
  }

  _wakesUsedToday(nowMs) {
    return this._entries(this.runs).filter((r) =>
      r.state !== 'failed' && Number.isFinite(Date.parse(r.startedAt))
      && sameLocalDay(Date.parse(r.startedAt), nowMs)).length
  }

  _pickFocus(tasks, nowMs) {
    const active = tasks.filter((t) => ACTIVE_TASK_STATUSES.includes(t.status))
    if (active.length === 0) return null
    const today = dateKey(nowMs)
    active.sort((a, b) => {
      const p = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
      if (p !== 0) return p
      const ao = a.due && a.due < today ? 0 : 1
      const bo = b.due && b.due < today ? 0 : 1
      if (ao !== bo) return ao - bo
      const d = String(a.due || '9999-12-31').localeCompare(String(b.due || '9999-12-31'))
      if (d !== 0) return d
      return STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
    })
    return active[0]
  }

  /** Initialise the global timestamps and settings from Cordis config once. */
  async initialize(defaults = {}, nowArg) {
    const nowMs = this._now(nowArg)
    const g = this._global()
    if (g.createdAt) return { ok: true, initialized: false }
    const patch = cleanerSettingsPatch(defaults).patch
    await this.settings.set({
      ...g,
      createdAt: iso(nowMs),
      updatedAt: iso(nowMs),
      settings: { ...g.settings, ...patch },
    })
    return { ok: true, initialized: true }
  }

  async attachConsole(sessionId, nowArg) {
    const nowMs = this._now(nowArg)
    const g = this._global()
    await this.settings.set({ ...g, consoleSessionId: sessionId, updatedAt: iso(nowMs) })
    return ok({ sessionId })
  }

  createTask(input = {}, options = {}) {
    return this._serial(async () => {
      const nowMs = this._now(options.now)
      const actor = options.actor || 'user'
      const title = cleanText(input.title, MAX_TITLE_LENGTH)
      if (!title) return fail('TITLE_REQUIRED', '请填写任务标题')
      const priority = input.priority === undefined || input.priority === null || input.priority === ''
        ? 'p2' : String(input.priority).toLowerCase()
      if (!PRIORITIES.includes(priority)) return fail('INVALID_PRIORITY', '优先级必须是 p0、p1、p2 或 p3')
      const status = input.status === undefined || input.status === null || input.status === ''
        ? 'next' : String(input.status)
      if (!TASK_STATUSES.includes(status) || status === 'done') {
        return fail('INVALID_STATUS', '新任务状态不能是 done')
      }
      let due = null
      if (input.due !== undefined && input.due !== null && String(input.due).trim() !== '') {
        due = String(input.due).trim()
        if (!isValidDateKey(due)) return fail('INVALID_DUE', '截止日期格式应为 YYYY-MM-DD')
      }
      const nowIso = iso(nowMs)
      const taskId = await this._nextId('T', 'nextTaskNumber', 3, nowMs)
      const task = {
        id: taskId,
        title,
        outcome: cleanText(input.outcome),
        nextAction: cleanText(input.nextAction, 1000),
        acceptance: cleanText(input.acceptance),
        status,
        priority,
        due,
        tags: normaliseTags(input.tags),
        notes: cleanText(input.notes),
        createdAt: nowIso,
        updatedAt: nowIso,
        completedAt: null,
        reviewRequestedAt: null,
        lastProgress: null,
        autonomy: {
          enabled: false,
          state: 'off',
          maxRounds: 1,
          roundsUsed: 0,
          activeRun: null,
          lastResult: null,
          lastRunAt: null,
        },
      }
      await this.tasks.put(taskId, task)
      await this._event('task_created', actor, `新建任务 ${taskId}「${title}」`, {
        taskId, data: { id: taskId, title, priority, status, due }, nowMs,
      })
      return ok({ taskId, task })
    })
  }

  updateTask(taskId, patch = {}, options = {}) {
    return this._serial(async () => {
      const nowMs = this._now(options.now)
      const actor = options.actor || 'user'
      const task = this.tasks.get(taskId)
      if (!task) return fail('TASK_NOT_FOUND', '没有这个任务')

      const has = (key) => Object.prototype.hasOwnProperty.call(patch, key)
      const wants = (key) => has(key) && patch[key] !== undefined
      if (actor !== 'user' && task.autonomy.activeRun) {
        if (wants('status')) return fail('USE_CHECKPOINT', '自动推进进行中：结束本轮必须调用 pa_autonomy_checkpoint，不能直接用 pa_task_update 改状态')
        const locked = SCOPE_FIELDS.filter((key) => wants(key))
        if (locked.length > 0) return fail('SCOPE_LOCKED', '自动推进轮次内不能修改任务的目标、验收、优先级、截止日或标题')
      }

      const next = { ...task, autonomy: { ...task.autonomy } }
      const changes = []
      if (wants('title')) {
        const value = cleanText(patch.title, MAX_TITLE_LENGTH)
        if (!value) return fail('TITLE_REQUIRED', '任务标题不能为空')
        if (value !== task.title) { next.title = value; changes.push('title') }
      }
      for (const key of TEXT_FIELDS) {
        if (!wants(key)) continue
        const value = cleanText(patch[key])
        if (value !== task[key]) { next[key] = value; changes.push(key) }
      }
      if (wants('priority')) {
        const value = String(patch.priority).toLowerCase()
        if (!PRIORITIES.includes(value)) return fail('INVALID_PRIORITY', '优先级必须是 p0、p1、p2 或 p3')
        if (value !== task.priority) { next.priority = value; changes.push('priority') }
      }
      if (wants('due')) {
        const raw = patch.due === null ? '' : String(patch.due).trim()
        const value = raw === '' ? null : raw
        if (value !== null && !isValidDateKey(value)) return fail('INVALID_DUE', '截止日期格式应为 YYYY-MM-DD')
        if (value !== task.due) { next.due = value; changes.push('due') }
      }
      if (wants('tags')) {
        const value = normaliseTags(patch.tags)
        if (JSON.stringify(value) !== JSON.stringify(task.tags)) { next.tags = value; changes.push('tags') }
      }
      if (wants('status')) {
        const value = String(patch.status)
        if (!TASK_STATUSES.includes(value)) return fail('INVALID_STATUS', '未知任务状态')
        if (actor !== 'user' && value === 'done') {
          return fail('DONE_REQUIRES_USER', '不能由助理标记 done；请先设为 review，等待用户在面板确认')
        }
        if (value !== task.status) { next.status = value; changes.push('status') }
      }
      const note = cleanText(options.note ?? patch.note)
      if (actor !== 'user' && next.status === 'review' && task.status !== 'review' && !note && !task.lastProgress) {
        return fail('SUMMARY_REQUIRED', '提交待确认前，请在 note/progress 中写明已完成的内容与证据')
      }
      if (!changes.length && note === null) return ok({ taskId, task, changed: false })
      if (note !== null) next.lastProgress = note

      const nowIso = iso(nowMs)
      const prevStatus = task.status
      const newStatus = next.status
      let cancelRun = false
      if (newStatus !== prevStatus) {
        if (newStatus === 'done') {
          next.completedAt = nowIso
          next.reviewRequestedAt = null
          next.autonomy = { ...next.autonomy, enabled: false, state: 'off', activeRun: null }
          if (task.autonomy.activeRun) cancelRun = true
        } else if (newStatus === 'review') {
          next.completedAt = null
          next.reviewRequestedAt = nowIso
          if (task.autonomy.activeRun) cancelRun = true
          next.autonomy.activeRun = null
          if (next.autonomy.enabled) next.autonomy.state = 'review'
        } else {
          if (prevStatus === 'done' || prevStatus === 'review') next.completedAt = null
          next.reviewRequestedAt = null
          if (task.autonomy.activeRun) cancelRun = true
          if (cancelRun) next.autonomy.activeRun = null
          if (next.autonomy.enabled) {
            if (newStatus === 'paused') next.autonomy.state = 'paused'
            else if (newStatus === 'doing' && (prevStatus === 'review' || prevStatus === 'paused')) {
              next.autonomy.state = next.autonomy.roundsUsed < next.autonomy.maxRounds ? 'queued' : 'paused'
            } else if (cancelRun) next.autonomy.state = 'paused'
          }
        }
      }
      next.updatedAt = nowIso
      await this.tasks.put(taskId, next)
      if (cancelRun && task.autonomy.activeRun) {
        const oldRun = this.runs.get(task.autonomy.activeRun.id)
        if (oldRun && oldRun.state === 'running') {
          await this.runs.put(oldRun.id, {
            ...oldRun, state: 'cancelled', endedAt: nowIso,
            summary: `用户修改任务状态（${prevStatus} → ${newStatus}），本轮已取消`,
          })
        }
      }
      const parts = changes.map((key) => ({ status: 'status', priority: '优先级', due: '截止日', nextAction: '下一步', outcome: '目标结果', acceptance: '验收标准', title: '标题', tags: '标签', notes: '备注' }[key] || key))
      const summary = `更新任务 ${taskId}「${next.title}」：${changes.length ? parts.join('、') : '进展备注'}${note ? ' — ' + truncate(note, 180) : ''}`
      await this._event('task_updated', actor, summary, {
        taskId,
        data: { id: taskId, title: next.title, changes, fromStatus: prevStatus, toStatus: newStatus, note: note || null },
        nowMs,
      })
      return ok({ taskId, task: next, changed: true })
    })
  }

  deleteTask(taskId, options = {}) {
    return this._serial(async () => {
      const nowMs = this._now(options.now)
      const task = this.tasks.get(taskId)
      if (!task) return fail('TASK_NOT_FOUND', '没有这个任务')
      const nowIso = iso(nowMs)
      if (task.autonomy.activeRun) {
        const run = this.runs.get(task.autonomy.activeRun.id)
        if (run && run.state === 'running') {
          await this.runs.put(run.id, { ...run, state: 'cancelled', endedAt: nowIso, summary: '任务已删除，本轮已取消' })
        }
      }
      for (const d of this._entries(this.decisions)) {
        if (d.taskId === taskId && d.status === 'open') {
          await this.decisions.put(d.id, { ...d, status: 'dismissed', updatedAt: nowIso, resolvedAt: nowIso })
        }
      }
      for (const n of this._entries(this.notices)) {
        if (n.taskId === taskId && (n.status === 'unread' || n.status === 'scheduled')) {
          await this.notices.put(n.id, { ...n, status: 'read', updatedAt: nowIso })
        }
      }
      await this.tasks.delete(taskId)
      await this._event('task_deleted', options.actor || 'user', `删除任务 ${taskId}「${task.title}」`, {
        taskId: null, data: { id: taskId, title: task.title }, nowMs,
      })
      return ok({ taskId })
    })
  }

  /** Turn per-task autonomy on/off. Enabling is explicit user authorisation. */
  setAutonomy(taskId, enabled, options = {}) {
    return this._serial(async () => {
      const nowMs = this._now(options.now)
      const nowIso = iso(nowMs)
      const task = this.tasks.get(taskId)
      if (!task) return fail('TASK_NOT_FOUND', '没有这个任务')
      const a = { ...task.autonomy }
      if (!enabled) {
        if (!a.enabled && a.state === 'off' && !a.activeRun) return ok({ taskId, task, changed: false })
        if (a.activeRun) {
          const run = this.runs.get(a.activeRun.id)
          if (run && run.state === 'running') {
            await this.runs.put(run.id, { ...run, state: 'cancelled', endedAt: nowIso, summary: '用户暂停了主动推进' })
          }
        }
        a.enabled = false; a.state = 'off'; a.activeRun = null
        const next = { ...task, autonomy: a, updatedAt: nowIso }
        await this.tasks.put(taskId, next)
        await this._event('autonomy_stopped', 'user', `停止主动推进 ${taskId}「${task.title}」`, {
          taskId, data: { id: taskId, title: task.title }, nowMs,
        })
        return ok({ taskId, task: next, changed: true })
      }
      if (task.status === 'done') return fail('TASK_DONE', '已完成的任务不能交给助理推进')
      if (task.status === 'review') return fail('TASK_IN_REVIEW', '任务正在等你确认，请先打回重做或确认完成')
      const g = this._global()
      const requested = options.maxRounds === undefined || options.maxRounds === null
        ? g.settings.defaultMaxRounds : Number(options.maxRounds)
      if (!Number.isFinite(requested) || requested < 1 || requested > MAX_TASK_ROUNDS) {
        return fail('INVALID_MAX_ROUNDS', `maxRounds 必须在 1–${MAX_TASK_ROUNDS} 之间`)
      }
      const maxRounds = Math.round(requested)
      const openDecision = this._entries(this.decisions).some((d) => d.taskId === taskId && d.status === 'open')

      if (a.enabled && ['queued', 'running', 'waiting', 'review'].includes(a.state)) {
        return ok({ taskId, task, changed: false, alreadyEnabled: true })
      }
      if (a.enabled && a.state === 'paused' && !options.renew && a.roundsUsed < a.maxRounds) {
        a.state = openDecision ? 'waiting' : 'queued'
        a.lastResult = null
      } else if (a.enabled && a.state === 'paused' && a.roundsUsed >= a.maxRounds && !options.renew) {
        return fail('RENEW_REQUIRED', '本轮授权额度已用完；请显式重新授权一组轮次')
      } else {
        a.enabled = true
        a.maxRounds = maxRounds
        a.roundsUsed = 0
        a.activeRun = null
        a.lastResult = null
        a.state = openDecision ? 'waiting' : 'queued'
      }
      const next = { ...task, autonomy: a, updatedAt: nowIso }
      if (next.status === 'paused') next.status = 'doing'
      await this.tasks.put(taskId, next)
      const resumed = a.enabled && task.autonomy.enabled
      await this._event(resumed ? 'autonomy_resumed' : 'autonomy_enabled', 'user',
        `${resumed ? '恢复' : '开启'}主动推进 ${taskId}「${task.title}」（最多 ${a.maxRounds} 轮）`, {
          taskId, data: { id: taskId, title: task.title, maxRounds: a.maxRounds }, nowMs,
        })
      return ok({ taskId, task: next, changed: true })
    })
  }

  _createNoticeInside(input, nowMs, source) {
    return (async () => {
      const noticeId = await this._nextId('N', 'nextNoticeNumber', 4, nowMs)
      const nowIso = iso(nowMs)
      const record = {
        id: noticeId,
        kind: input.kind,
        title: truncate(input.title, 300),
        body: truncate(input.body ?? '', 4000),
        taskId: input.taskId ?? null,
        status: input.status || 'unread',
        remindAt: input.remindAt ?? null,
        source,
        dedupeKey: input.dedupeKey ?? null,
        createdAt: nowIso,
        updatedAt: nowIso,
      }
      await this.notices.put(noticeId, record)
      return record
    })()
  }

  createNotice(input = {}, options = {}) {
    return this._serial(async () => {
      const nowMs = this._now(options.now)
      const actor = options.actor || 'user'
      const kind = input.kind === undefined || input.kind === null || input.kind === '' ? 'reminder' : String(input.kind)
      if (!['reminder', 'tip'].includes(kind)) return fail('INVALID_KIND', '只能创建 reminder 或 tip')
      const title = cleanText(input.title, 300)
      if (!title) return fail('TITLE_REQUIRED', '请填写提醒或提示的标题')
      const taskId = input.taskId ? String(input.taskId) : null
      if (taskId && !this.tasks.get(taskId)) return fail('TASK_NOT_FOUND', '关联的任务不存在')
      let remindAt = null
      let status = 'unread'
      if (input.remindAt !== undefined && input.remindAt !== null && input.remindAt !== '') {
        const parsed = parseReminderInstant(input.remindAt)
        if (!parsed.ok) return fail('INVALID_REMIND_AT', '提醒时间无法识别')
        remindAt = parsed.value
        if (Date.parse(remindAt) > nowMs) status = 'scheduled'
      }
      const record = await this._createNoticeInside({
        kind, title, body: input.body || '', taskId, status, remindAt,
      }, nowMs, actor === 'rule' ? 'rule' : actor === 'assistant' ? 'assistant' : 'user')
      await this._event('notice_created', actor, `新建${kind === 'tip' ? '提示' : '提醒'}「${title}」`, {
        taskId, data: { id: record.id, kind, title, remindAt }, nowMs,
      })
      return ok({ noticeId: record.id, notice: record })
    })
  }

  acknowledgeNotice(noticeId, options = {}) {
    return this._serial(async () => {
      const nowMs = this._now(options.now)
      const notice = this.notices.get(noticeId)
      if (!notice) return fail('NOTICE_NOT_FOUND', '没有这条提醒')
      if (notice.status === 'read') return ok({ noticeId, changed: false })
      const next = { ...notice, status: 'read', updatedAt: iso(nowMs) }
      await this.notices.put(noticeId, next)
      await this._event('notice_read', options.actor || 'user', `已读提醒「${notice.title}」`, {
        taskId: notice.taskId, data: { id: noticeId, kind: notice.kind, title: notice.title }, nowMs,
      })
      return ok({ noticeId, changed: true })
    })
  }

  acknowledgeAllNotices(options = {}) {
    return this._serial(async () => {
      const nowMs = this._now(options.now)
      const nowIso = iso(nowMs)
      let count = 0
      for (const notice of this._entries(this.notices)) {
        if (notice.status !== 'unread') continue
        await this.notices.put(notice.id, { ...notice, status: 'read', updatedAt: nowIso })
        count += 1
      }
      if (count > 0) {
        await this._event('notices_read_all', options.actor || 'user', `已读 ${count} 条提醒与提示`, { nowMs })
      }
      return ok({ count })
    })
  }

  snoozeNotice(noticeId, minutes = 60, options = {}) {
    return this._serial(async () => {
      const nowMs = this._now(options.now)
      const notice = this.notices.get(noticeId)
      if (!notice) return fail('NOTICE_NOT_FOUND', '没有这条提醒')
      if (notice.status === 'read') return fail('ALREADY_READ', '已读的提醒不能稍后提醒')
      const mins = Number(minutes)
      if (!Number.isFinite(mins) || mins < 1 || mins > 10080) return fail('INVALID_MINUTES', '稍后提醒时间必须在 1–10080 分钟之间')
      const remindAt = iso(nowMs + Math.round(mins) * 60000)
      const next = { ...notice, status: 'scheduled', remindAt, updatedAt: iso(nowMs) }
      await this.notices.put(noticeId, next)
      await this._event('notice_snoozed', options.actor || 'user', `稍后提醒「${notice.title}」`, {
        taskId: notice.taskId, data: { id: noticeId, title: notice.title, remindAt }, nowMs,
      })
      return ok({ noticeId, remindAt })
    })
  }

  requestDecision(input = {}, options = {}) {
    return this._serial(async () => {
      const nowMs = this._now(options.now)
      const nowIso = iso(nowMs)
      const taskId = input.taskId ? String(input.taskId) : null
      let task = null
      if (taskId) {
        task = this.tasks.get(taskId)
        if (!task) return fail('TASK_NOT_FOUND', '关联的任务不存在')
        if (task.status === 'done') return fail('TASK_DONE', '已完成的任务不能新建待拍板')
        const existing = this._entries(this.decisions).find((d) => d.taskId === taskId && d.status === 'open')
        if (existing) return fail('DECISION_ALREADY_OPEN', '这个任务已有一张待拍板，请先处理它', { decisionId: existing.id })
      }
      const title = cleanText(input.title ?? input.question, 300)
      if (!title) return fail('TITLE_REQUIRED', '请写出需要用户决定的问题')
      const optionsList = normaliseOptionLines(input.options)
      const id = await this._nextId('D', 'nextDecisionNumber', 4, nowMs)
      const record = {
        id, taskId, title,
        context: cleanText(input.context),
        options: optionsList,
        status: 'open',
        answerOptionId: null,
        answerText: null,
        source: options.actor === 'assistant' ? 'assistant' : 'user',
        createdAt: nowIso,
        updatedAt: nowIso,
        resolvedAt: null,
      }
      await this.decisions.put(id, record)
      if (task && task.autonomy.enabled && task.autonomy.state === 'queued' && !task.autonomy.activeRun) {
        await this.tasks.put(taskId, { ...task, autonomy: { ...task.autonomy, state: 'waiting' }, updatedAt: nowIso })
      }
      await this._event('decision_requested', options.actor || 'assistant', `待拍板：${title}`, {
        taskId, data: { id, title, taskTitle: task ? task.title : null, optionCount: optionsList.length }, nowMs,
      })
      return ok({ decisionId: id, decision: record })
    })
  }

  resolveDecision(decisionId, answer = {}, options = {}) {
    return this._serial(async () => {
      const nowMs = this._now(options.now)
      const nowIso = iso(nowMs)
      const decision = this.decisions.get(decisionId)
      if (!decision) return fail('DECISION_NOT_FOUND', '没有这张待拍板')
      if (decision.status !== 'open') return fail('DECISION_CLOSED', '这张待拍板已经处理过了')
      let answerOptionId = null
      let answerText = null
      if (decision.options.length > 0) {
        const raw = String(answer.optionId ?? answer.choice ?? '').trim()
        const opt = decision.options.find((o) => o.id === raw || o.label === raw)
        if (!opt) return fail('OPTION_REQUIRED', '请选择一个给定选项')
        answerOptionId = opt.id
        answerText = opt.label
      } else {
        answerText = cleanText(answer.text ?? answer.answer, 2000)
        if (!answerText) return fail('ANSWER_REQUIRED', '请填写你的答复')
      }
      const next = {
        ...decision, status: 'resolved', answerOptionId, answerText,
        updatedAt: nowIso, resolvedAt: nowIso,
      }
      await this.decisions.put(decisionId, next)
      let task = decision.taskId ? this.tasks.get(decision.taskId) : null
      if (task && task.autonomy.enabled && task.autonomy.state === 'waiting' && !task.autonomy.activeRun) {
        const state = task.autonomy.roundsUsed < task.autonomy.maxRounds ? 'queued' : 'paused'
        task = { ...task, autonomy: { ...task.autonomy, state }, updatedAt: nowIso }
        await this.tasks.put(task.id, task)
      }
      await this._event('decision_resolved', options.actor || 'user', `已拍板：${decision.title} → ${answerText}`, {
        taskId: decision.taskId,
        data: { id: decisionId, title: decision.title, answer: answerText, taskTitle: task ? task.title : null },
        nowMs,
      })
      return ok({ decisionId, decision: next, task })
    })
  }

  setMode(mode, options = {}) {
    return this._serial(async () => {
      if (!['active', 'paused'].includes(mode)) return fail('INVALID_MODE', 'mode 必须是 active 或 paused')
      const nowMs = this._now(options.now)
      const g = this._global()
      if (g.mode === mode) return ok({ mode, changed: false })
      await this.settings.set({ ...g, mode, updatedAt: iso(nowMs) })
      await this._event('mode_changed', options.actor || 'user', mode === 'active' ? '恢复主动推进' : '暂停主动推进', {
        data: { mode }, nowMs,
      })
      return ok({ mode, changed: true })
    })
  }

  updateSettings(patch = {}, options = {}) {
    return this._serial(async () => {
      const nowMs = this._now(options.now)
      const cleaned = cleanerSettingsPatch(patch)
      if (!cleaned.ok) return fail('INVALID_SETTING', `设置 ${cleaned.error} 不是有效值`)
      const g = this._global()
      const nextSettings = { ...g.settings, ...cleaned.patch }
      await this.settings.set({ ...g, settings: nextSettings, updatedAt: iso(nowMs) })
      await this._event('settings_updated', options.actor || 'user', '更新自动推进设置', {
        data: { keys: Object.keys(cleaned.patch) }, nowMs,
      })
      return ok({ settings: nextSettings })
    })
  }

  /** Audit a direct, user-confirmed artifact edit. The Host writes the file. */
  recordArtifactEdit(taskId, artifactPath, bytes) {
    return this._serial(async () => {
      const task = this.tasks.get(taskId)
      if (!task) return fail('TASK_NOT_FOUND', '没有这个任务')
      const nowMs = this._now()
      const name = String(artifactPath || '').split(/[\\/]/).filter(Boolean).pop() || '产物'
      await this._event('artifact_saved', 'user', `保存了产物修改：${name}`, {
        taskId, data: { path: artifactPath, name, bytes: Number(bytes) || 0 }, nowMs,
      })
      return ok({ recorded: true })
    })
  }

  /** Persist pending → unread, reconcile stale rule notices, generate new tips. */
  tick(nowArg) {
    return this._serial(async () => {
      const nowMs = this._now(nowArg)
      const nowIso = iso(nowMs)
      const today = dateKey(nowMs)
      const settings = this._global().settings
      let remindersFired = 0
      let autoRead = 0
      let leaseExpired = 0
      const created = []

      // 1) Lease expiry: a round that never reports back pauses instead of looping.
      for (const task of this._entries(this.tasks)) {
        const active = task.autonomy.activeRun
        if (task.autonomy.state !== 'running' || !active) continue
        if (Date.parse(active.expiresAt) > nowMs) continue
        const run = this.runs.get(active.id)
        if (run && run.state === 'running') {
          await this.runs.put(run.id, { ...run, state: 'expired', endedAt: nowIso, summary: '本轮租约超时，未收到回报' })
        }
        const next = {
          ...task,
          autonomy: {
            ...task.autonomy, state: 'paused', activeRun: null,
            lastResult: '上一轮在租约内没有回报，已自动暂停；请确认后再继续。',
          },
          updatedAt: nowIso,
        }
        await this.tasks.put(task.id, next)
        const notice = await this._createNoticeInside({
          kind: 'system', title: `「${task.title}」已自动暂停`,
          body: '本轮主动推进超时未回报，为控制消耗已自动暂停。确认情况后，可在任务卡片里重新授权继续。',
          taskId: task.id, dedupeKey: `lease_expired:${task.id}:${active.id}`,
        }, nowMs, 'rule')
        created.push(notice)
        await this._event('round_expired', 'rule', `第 ${active.round} 轮超时，任务 ${task.id} 已自动暂停`, {
          taskId: task.id, data: { id: task.id, title: task.title, round: active.round, runId: active.id }, nowMs,
        })
        leaseExpired += 1
      }

      // 2) Scheduled reminders and snoozes whose instant arrived.
      for (const notice of this._entries(this.notices)) {
        if (notice.status !== 'scheduled' || !notice.remindAt) continue
        const at = Date.parse(notice.remindAt)
        if (!Number.isFinite(at) || at > nowMs) continue
        await this.notices.put(notice.id, { ...notice, status: 'unread', updatedAt: nowIso })
        await this._event('notice_due', 'rule', `提醒到点：${notice.title}`, {
          taskId: notice.taskId, data: { id: notice.id, title: notice.title, kind: notice.kind }, nowMs,
        })
        remindersFired += 1
      }

      // 3) Auto-notices whose condition disappeared become read automatically.
      const tasksForCheck = new Map(this._entries(this.tasks).map((t) => [t.id, t]))
      const noticeList = this._entries(this.notices)
      for (const notice of noticeList) {
        if (notice.status !== 'unread' || notice.source !== 'rule' || !AUTO_NOTICE_KINDS.includes(notice.kind)) continue
        const task = notice.taskId ? tasksForCheck.get(notice.taskId) : null
        let stillApplies = false
        if (task) {
          const inactive = task.status === 'done' || task.status === 'paused'
          if (notice.kind === 'overdue') stillApplies = !inactive && Boolean(task.due && task.due < today)
          else if (notice.kind === 'due_soon') stillApplies = this._taskView(task, nowMs).dueSoon
          else if (notice.kind === 'review') stillApplies = task.status === 'review'
          else if (notice.kind === 'next_missing') stillApplies = ['next', 'doing'].includes(task.status) && !task.nextAction
          else if (notice.kind === 'stale') {
            stillApplies = task.status === 'doing'
              && nowMs - Date.parse(task.updatedAt) > settings.staleDays * 86400000
          }
        }
        if (!stillApplies) {
          await this.notices.put(notice.id, { ...notice, status: 'read', updatedAt: nowIso })
          autoRead += 1
        }
      }

      // 4) Deterministic triggers. They cost no model tokens.
      const seen = new Set(this._entries(this.notices).map((n) => n.dedupeKey).filter(Boolean))
      const ensure = async (kind, dedupeKey, title, body, taskId = null) => {
        if (seen.has(dedupeKey)) return
        seen.add(dedupeKey)
        const notice = await this._createNoticeInside({ kind, title, body, taskId, dedupeKey }, nowMs, 'rule')
        created.push(notice)
      }
      const taskList = this.listTasks()
      const activeTasks = taskList.filter((t) => t.status !== 'done' && t.status !== 'paused')
      for (const task of activeTasks) {
        const view = this._taskView(task, nowMs)
        if (view.overdue) {
          await ensure('overdue', `overdue:${task.id}:${today}`, `已逾期：${task.title}`,
            `截止日是 ${task.due}。${task.nextAction ? '下一步：' + task.nextAction : '它还没有下一步，先拆出一个 10 分钟内能开始的动作。'}`,
            task.id)
        } else if (view.dueSoon) {
          await ensure('due_soon', `due_soon:${task.id}:${today}`, `即将到期：${task.title}`,
            `截止日是 ${task.due}。${task.nextAction ? '可以先做：' + task.nextAction : '先写下一个最小下一步。'}`,
            task.id)
        }
        if (task.status === 'review') {
          await ensure('review', `review:${task.id}:${task.reviewRequestedAt || task.updatedAt}`,
            `等你确认：${task.title}`, task.lastProgress || '助理或你已经把它交到待确认。看一下结果，确认后点「确认完成」。', task.id)
        }
        if (['next', 'doing'].includes(task.status) && !task.nextAction) {
          await ensure('next_missing', `next_missing:${task.id}:${today}`,
            `给「${task.title}」一个下一步`,
            '它还没有具体下一步。试试写成 10–30 分钟内可以开始的动作，比如“写下开头的三条要点”。', task.id)
        }
        if (task.status === 'doing' && nowMs - Date.parse(task.updatedAt) > settings.staleDays * 86400000) {
          await ensure('stale', `stale:${task.id}:${today}`,
            `「${task.title}」停了一阵子了`,
            `已经超过 ${settings.staleDays} 天没有更新。还准备推进吗？可以写一句进展，或把它暂存起来。`, task.id)
        }
      }
      if (settings.digestEnabled && localHour(nowMs) >= settings.digestHour && activeTasks.length > 0) {
        const focus = this._pickFocus(taskList, nowMs)
        const overdueCount = activeTasks.filter((t) => t.status !== 'paused' && t.due && t.due < today).length
        const body = focus
          ? `今天有 ${activeTasks.length} 件事在视野里${overdueCount ? `，其中 ${overdueCount} 件已逾期` : ''}。先看 ${focus.id}「${focus.title}」${focus.nextAction ? '：' + focus.nextAction : '。还没写下一步。'}`
          : `今天有 ${activeTasks.length} 件事等你确认或处理。`
        await ensure('digest', `digest:${today}`, '今日聚焦', body)
      }
      return ok({ created: created.length, remindersFired, autoRead, leaseExpired })
    })
  }

  /** Atomically reserve the next bounded autonomy round. No model call here. */
  claimAutonomy(nowArg) {
    return this._serial(async () => {
      const nowMs = this._now(nowArg)
      const g = this._global()
      const s = g.settings
      if (g.mode !== 'active') return { ok: false, reason: 'mode_paused' }
      if (isQuietHour(nowMs, s)) return { ok: false, reason: 'quiet_hours' }
      if (this._entries(this.tasks).some((t) => t.autonomy.state === 'running' && t.autonomy.activeRun)) {
        return { ok: false, reason: 'round_running' }
      }
      const used = this._wakesUsedToday(nowMs)
      if (used >= s.maxWakesPerDay) return { ok: false, reason: 'daily_budget' }
      if (g.lastAutonomyWakeAt) {
        const last = Date.parse(g.lastAutonomyWakeAt)
        if (Number.isFinite(last) && nowMs - last < s.cooldownMinutes * 60000) {
          return { ok: false, reason: 'cooldown', retryAt: iso(last + s.cooldownMinutes * 60000) }
        }
      }
      const openTaskIds = new Set(this._entries(this.decisions).filter((d) => d.status === 'open').map((d) => d.taskId).filter(Boolean))
      const candidates = this.listTasks().filter((t) =>
        t.autonomy.enabled && t.autonomy.state === 'queued' && !t.autonomy.activeRun
        && ACTIVE_TASK_STATUSES.includes(t.status) && !openTaskIds.has(t.id))
      if (candidates.length === 0) return { ok: false, reason: 'no_queued' }
      const nowIso = iso(nowMs)
      let chosen = null
      for (const task of candidates) {
        if (task.autonomy.roundsUsed >= task.autonomy.maxRounds) {
          const paused = {
            ...task,
            autonomy: { ...task.autonomy, state: 'paused', lastResult: '本轮授权的轮次额度已用完。' },
            updatedAt: nowIso,
          }
          await this.tasks.put(task.id, paused)
          await this._event('autonomy_budget_exhausted', 'rule', `任务 ${task.id} 已达到轮次上限，自动暂停`, {
            taskId: task.id, data: { id: task.id, title: task.title, maxRounds: task.autonomy.maxRounds }, nowMs,
          })
          continue
        }
        chosen = task
        break
      }
      if (!chosen) return { ok: false, reason: 'round_limit' }
      const round = chosen.autonomy.roundsUsed + 1
      const runId = await this._nextId('R', 'nextRunNumber', 4, nowMs)
      const expiresAt = iso(nowMs + s.leaseMinutes * 60000)
      const run = {
        id: runId, taskId: chosen.id, round, state: 'running', outcome: null,
        summary: null, artifacts: [], startedAt: nowIso, leaseExpiresAt: expiresAt, endedAt: null,
      }
      const nextTask = {
        ...chosen,
        status: chosen.status === 'inbox' || chosen.status === 'next' ? 'doing' : chosen.status,
        autonomy: {
          ...chosen.autonomy,
          state: 'running', roundsUsed: round,
          activeRun: { id: runId, round, startedAt: nowIso, expiresAt },
        },
        updatedAt: nowIso,
      }
      await this.runs.put(runId, run)
      await this.tasks.put(chosen.id, nextTask)
      const fresh = this._global()
      await this.settings.set({ ...fresh, lastAutonomyWakeAt: nowIso, updatedAt: nowIso })
      await this._event('round_started', 'rule', `任务 ${chosen.id} 第 ${round}/${chosen.autonomy.maxRounds} 轮主动推进开始`, {
        taskId: chosen.id, data: { id: chosen.id, title: chosen.title, round, maxRounds: chosen.autonomy.maxRounds, runId }, nowMs,
      })
      return { ok: true, task: nextTask, run }
    })
  }

  /** Roll back a reservation when the Host could not enqueue the wake prompt. */
  failClaim(taskId, runId, options = {}) {
    return this._serial(async () => {
      const nowMs = this._now(options.now)
      const nowIso = iso(nowMs)
      const task = this.tasks.get(taskId)
      const run = this.runs.get(runId)
      if (!task || !run || !task.autonomy.activeRun || task.autonomy.activeRun.id !== runId) {
        return fail('RUN_NOT_ACTIVE', '没有可回滚的活动轮次')
      }
      await this.runs.put(runId, { ...run, state: 'failed', endedAt: nowIso, summary: truncate(options.reason || '唤醒失败', 500) })
      const next = {
        ...task,
        autonomy: {
          ...task.autonomy,
          roundsUsed: Math.max(0, task.autonomy.roundsUsed - 1),
          activeRun: null,
          state: task.autonomy.enabled && !['done', 'review', 'paused'].includes(task.status) ? 'queued' : 'paused',
        },
        updatedAt: nowIso,
      }
      await this.tasks.put(taskId, next)
      await this._event('round_wake_failed', 'system', `任务 ${taskId} 第 ${run.round} 轮唤醒失败，已回滚排队`, {
        taskId, data: { id: taskId, title: task.title, round: run.round, runId }, nowMs,
      })
      return ok({ taskId, runId })
    })
  }

  checkpoint(taskId, runId, input = {}, options = {}) {
    return this._serial(async () => {
      const nowMs = this._now(options.now)
      const nowIso = iso(nowMs)
      const task = this.tasks.get(taskId)
      if (!task) return fail('TASK_NOT_FOUND', '没有这个任务')
      const run = this.runs.get(runId)
      if (!run || run.taskId !== taskId) return fail('RUN_NOT_FOUND', '没有这一轮推进记录')
      if (!task.autonomy.activeRun || task.autonomy.activeRun.id !== runId || task.autonomy.state !== 'running') {
        return fail('RUN_NOT_ACTIVE', '这一轮已不在运行中（可能已超时、被暂停或已回报）')
      }
      const state = String(input.state || '')
      if (!CHECKPOINT_STATES.includes(state)) return fail('INVALID_STATE', 'state 必须是 queued、waiting、review 或 paused')
      const summary = cleanText(input.summary, 4000)
      if (!summary) return fail('SUMMARY_REQUIRED', '请写明本轮做了什么、结果和证据')
      const artifacts = normaliseLines(input.artifacts)
      const hasNext = Object.prototype.hasOwnProperty.call(input, 'nextAction') && input.nextAction !== undefined
      if (state === 'waiting') {
        const open = this._entries(this.decisions).find((d) => d.taskId === taskId && d.status === 'open')
        if (!open) return fail('DECISION_REQUIRED', 'state=waiting 前必须先调用 pa_ask 为这个任务建一张待拍板')
      }
      let effectiveState = state
      if (state === 'queued' && task.autonomy.roundsUsed >= task.autonomy.maxRounds) effectiveState = 'paused'
      const a = { ...task.autonomy, state: effectiveState, activeRun: null, lastResult: summary, lastRunAt: nowIso }
      const next = { ...task, autonomy: a, lastProgress: summary, updatedAt: nowIso }
      if (effectiveState === 'review') {
        next.status = 'review'
        next.reviewRequestedAt = nowIso
      }
      if (hasNext) next.nextAction = cleanText(input.nextAction, 1000)
      await this.tasks.put(taskId, next)
      await this.runs.put(runId, {
        ...run, state: 'completed', outcome: effectiveState, summary, artifacts, endedAt: nowIso,
      })
      await this._event('round_completed', 'assistant', `任务 ${taskId} 第 ${run.round} 轮回报：${effectiveState} — ${truncate(summary, 160)}`, {
        taskId, data: { id: taskId, title: next.title, round: run.round, outcome: effectiveState, summary }, nowMs,
      })
      return ok({ taskId, state: effectiveState, round: run.round, maxRounds: a.maxRounds, summary })
    })
  }

  /** Compact model-facing snapshot. Never returns the full event log. */
  toolSnapshot(options = {}) {
    const nowMs = this._now(options.now)
    const g = this._global()
    const allTasks = this.listTasks()
    const base = {
      ok: true,
      now: iso(nowMs),
      today: dateKey(nowMs),
      mode: g.mode,
      workspaceDir: this.workspaceDir,
      counts: this._counts(nowMs),
      budget: this._budget(nowMs),
      settings: g.settings,
    }
    const taskId = options.taskId ? String(options.taskId) : null
    if (taskId) {
      const task = this.tasks.get(taskId)
      if (!task) return { ok: false, error: 'TASK_NOT_FOUND', message: '没有这个任务' }
      return {
        ...base,
        task: this._taskView(task, nowMs),
        decisions: this.listDecisions().filter((d) => d.taskId === taskId).slice(0, 6),
        notices: this.listNotices().filter((n) => n.taskId === taskId && n.status !== 'read').slice(0, 10),
        runs: this.listRuns().filter((r) => r.taskId === taskId).slice(0, 5),
      }
    }
    const include = options.include || 'overview'
    const compactTask = (t) => ({
      id: t.id, title: t.title, status: t.status, priority: t.priority, due: t.due,
      nextAction: t.nextAction, outcome: t.outcome, acceptance: t.acceptance, tags: t.tags,
      overdue: t.due && t.due < dateKey(nowMs) && !['done', 'paused'].includes(t.status),
      autonomy: {
        enabled: t.autonomy.enabled, state: t.autonomy.state, roundsUsed: t.autonomy.roundsUsed,
        maxRounds: t.autonomy.maxRounds, lastResult: t.autonomy.lastResult,
      },
    })
    const out = {
      ...base,
      focus: this._pickFocus(allTasks, nowMs)?.id ?? null,
      openDecisions: this.listDecisions().filter((d) => d.status === 'open').map((d) => ({
        id: d.id, taskId: d.taskId, title: d.title, context: d.context, options: d.options,
      })),
      unreadNotices: this.listNotices().filter((n) => n.status === 'unread').slice(0, 10).map((n) => ({
        id: n.id, kind: n.kind, title: n.title, body: n.body, taskId: n.taskId,
      })),
      topTasks: allTasks.filter((t) => t.status !== 'done').slice(0, 8).map(compactTask),
      recentEvents: this.listEvents().slice(0, 8).map((e) => ({ ts: e.ts, type: e.type, taskId: e.taskId, summary: e.summary })),
    }
    if (['tasks', 'all'].includes(include)) out.tasks = allTasks.map(compactTask)
    if (['notices', 'all'].includes(include)) {
      out.notices = this.listNotices().filter((n) => n.status !== 'read').slice(0, 30)
    }
    if (['decisions', 'all'].includes(include)) out.decisions = this.listDecisions().slice(0, 30)
    if (include === 'all') out.runs = this.listRuns().slice(0, 20)
    return out
  }

  /** Full local projection for the sidebar UI; the client reduces it per tab. */
  getUiState(options = {}) {
    const nowMs = this._now(options.now)
    const g = this._global()
    const allTasks = this.listTasks()
    const counts = this._counts(nowMs)
    const focus = this._pickFocus(allTasks, nowMs)
    const sortedNotices = (() => {
      const rank = { unread: 0, scheduled: 1, read: 2 }
      return this._entries(this.notices).sort((a, b) => {
        const d = rank[a.status] - rank[b.status]
        if (d !== 0) return d
        if (a.status === 'scheduled') return String(a.remindAt || '').localeCompare(String(b.remindAt || ''))
        return String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt))
      })
    })()
    const decisions = this.listDecisions().sort((a, b) => {
      const ra = a.status === 'open' ? 0 : 1
      const rb = b.status === 'open' ? 0 : 1
      return ra - rb || String(b.createdAt).localeCompare(String(a.createdAt))
    })
    const allRuns = this.listRuns()
    return {
      schema: 'personal-agent/ui@1',
      generatedAt: iso(nowMs),
      mode: g.mode,
      settings: { ...g.settings },
      workspaceDir: this.workspaceDir,
      counts,
      budget: this._budget(nowMs),
      focus: focus ? this._taskView(focus, nowMs) : null,
      tasks: allTasks.map((t) => this._taskView(t, nowMs)),
      notices: sortedNotices.slice(0, 80),
      decisions: decisions.slice(0, 60),
      events: this.listEvents().slice(0, 40),
      runs: allRuns.slice(0, 20),
      taskArtifacts: buildTaskArtifacts(allRuns),
      briefs: buildBriefs(allTasks, nowMs, {
        openDecisions: counts.openDecisions,
        unread: counts.unread,
      }),
    }
  }

  /** Stable, payload-minimal state consumed by the local desktop mascot. */
  getMascotState(nowArg) {
    const nowMs = this._now(nowArg)
    const g = this._global()
    const tasks = this.listTasks()
    const focus = this._pickFocus(tasks, nowMs)
    const unread = this.listNotices().filter((n) => n.status === 'unread')
    const topNotice = unread[0] || null
    const openDecisions = this._entries(this.decisions).filter((d) => d.status === 'open')
    return {
      schema: 'personal-agent/mascot@1',
      updatedAt: iso(nowMs),
      online: true,
      theme: g.settings.mascotTheme || 'sprout',
      mode: g.mode,
      pending: unread.length + openDecisions.length,
      counts: {
        unread: unread.length,
        openDecisions: openDecisions.length,
        overdue: this._counts(nowMs).overdue,
        doing: tasks.filter((t) => t.status === 'doing').length,
      },
      headline: focus ? focus.title : null,
      nextAction: focus ? focus.nextAction : null,
      topNotice: topNotice ? { kind: topNotice.kind, title: topNotice.title, taskId: topNotice.taskId } : null,
      topDecision: openDecisions[0] ? { id: openDecisions[0].id, title: openDecisions[0].title } : null,
      topTaskTitle: focus ? focus.title : null,
      taskCount: tasks.length,
      openUrl: optionsUrlFromEnv() || null,
    }
  }
}

function compareTasks(a, b) {
  const s = (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9)
  if (s !== 0) return s
  const p = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  if (p !== 0) return p
  const d = String(a.due || '9999-12-31').localeCompare(String(b.due || '9999-12-31'))
  if (d !== 0) return d
  return String(b.updatedAt).localeCompare(String(a.updatedAt))
}

function optionsUrlFromEnv() {
  try { return process.env.DSH_WEB_URL || null } catch { return null }
}
