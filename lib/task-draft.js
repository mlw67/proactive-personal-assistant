/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
// One-shot natural-language task extraction. This module only builds the
// prompt and strictly parses the returned draft; it never writes the ledger.

import { dateKey, iso, isValidDateKey } from './time.js'

export const TASK_DRAFT_SYSTEM = [
  '你是「主动式Personal agent 助理」的任务提炼器。把用户的一段口语描述整理成一条结构化任务草稿。',
  '只做信息压缩、归类与清晰化。不要制定原文没有承诺的范围，不要编造截止日、优先级、标签或完成标准；没有说的字段给 null 或空数组。',
  '字段值使用与用户描述相同的语言。不要调用工具，不要写数据库，不要创建任务。',
  '只输出一个 JSON 对象，不要 Markdown 代码块或解释。JSON 字段必须严格如下：',
  '{',
  '  "title": "必填，动词开头的简洁任务标题（尽量 ≤ 30 个汉字），保留关键对象，去掉寒暄。",',
  '  "outcome": "完成后具体得到什么；没有说明则 null。",',
  '  "nextAction": "10–30 分钟内可以开始的一个具体动作；原文已有或可从目标直接概括，否则 null。",',
  '  "acceptance": ["预计 1–4 条可检查的完成标准；只能依据原文目标与约束，不确定就给空数组。"],',
  '  "priority": "p0 | p1 | p2 | p3 | null。只有用户明确表达紧迫/高优/低优时才填，否则 null。",',
  '  "due": "YYYY-MM-DD 或 null。只有明确日期或可由当前日期推算的相对时间（今天/明天/周五等）才填。",',
  '  "tags": ["0–4 个短标签，不带 #；原文没有明确主题就给空数组。"],',
  '  "notes": "原文中的约束、背景或补充说明；没有则 null。"',
  '}',
  '不要输出其它字段，不要额外创建日程、任务或自动推进授权。',
].join('\n')

export function buildTaskDraftPrompt(text, options = {}) {
  const nowMs = options.nowMs ?? Date.now()
  const nowIso = iso(nowMs)
  const today = options.today || dateKey(nowMs)
  const [y, m, d] = today.split('-').map(Number)
  const weekday = new Date(y, m - 1, d, 12, 0, 0, 0).getDay()
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const user = [
    `当前日期：${today}（${weekdays[weekday] || ''}，本机时区）`,
    '用户描述：',
    String(text || '').trim(),
    '',
    '请严格按约定字段输出任务草稿 JSON。',
  ].join('\n')
  return { system: TASK_DRAFT_SYSTEM, user }
}

function stringOrNull(value, max = 4000) {
  if (value === null || value === undefined) return null
  if (typeof value !== 'string' && typeof value !== 'number') return null
  const text = String(value).trim()
  if (!text) return null
  return text.length > max ? text.slice(0, max) : text
}

function normaliseTags(value) {
  const raw = Array.isArray(value) ? value : (typeof value === 'string' ? value.split(/[,，]/) : [])
  const tags = []
  for (const item of raw) {
    const tag = String(item ?? '').trim().replace(/^#+/, '').slice(0, 24)
    if (tag && !tags.includes(tag)) tags.push(tag)
    if (tags.length >= 6) break
  }
  return tags
}

function normaliseAcceptance(value) {
  let raw = []
  if (Array.isArray(value)) raw = value
  else if (typeof value === 'string') raw = value.split(/\r?\n/)
  const out = []
  for (const item of raw) {
    const text = String(item ?? '').trim().replace(/^[-*•\d.、\s]+/, '')
    if (text) out.push(text.slice(0, 300))
    if (out.length >= 6) break
  }
  return Array.from(new Set(out))
}

/** Parse a model draft. Returns null fields for anything the model omitted. */
export function parseTaskDraftOutput(raw) {
  let text = String(raw ?? '').trim()
  if (!text) return { ok: false, code: 'EMPTY_DRAFT', message: '模型没有返回任务草稿' }
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) return { ok: false, code: 'BAD_DRAFT_JSON', message: '模型没有返回 JSON 格式的任务草稿' }
  let parsed
  try {
    parsed = JSON.parse(text.slice(start, end + 1))
  } catch {
    return { ok: false, code: 'BAD_DRAFT_JSON', message: '模型返回的任务草稿不是合法 JSON' }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, code: 'BAD_DRAFT_JSON', message: '模型返回的任务草稿格式不对' }
  }
  const title = stringOrNull(parsed.title, 240)
  if (!title) return { ok: false, code: 'DRAFT_TITLE_MISSING', message: '模型没有给出任务标题，请换一种说法再试' }

  let priority = stringOrNull(parsed.priority, 16)
  if (priority) {
    priority = priority.toLowerCase()
    if (!['p0', 'p1', 'p2', 'p3'].includes(priority)) priority = null
  }
  const due = typeof parsed.due === 'string' && isValidDateKey(parsed.due.trim()) ? parsed.due.trim() : null
  const acceptance = normaliseAcceptance(parsed.acceptance)
  const draft = {
    title,
    outcome: stringOrNull(parsed.outcome, 4000),
    nextAction: stringOrNull(parsed.nextAction ?? parsed.next_action, 1000),
    acceptance: acceptance.length ? acceptance.join('\n') : null,
    priority,
    due,
    tags: normaliseTags(parsed.tags),
    notes: stringOrNull(parsed.notes, 4000),
  }
  const missing = []
  if (!draft.outcome) missing.push('outcome')
  if (!draft.nextAction) missing.push('nextAction')
  if (!draft.acceptance) missing.push('acceptance')
  if (!draft.priority) missing.push('priority')
  if (!draft.due) missing.push('due')
  if (draft.tags.length === 0) missing.push('tags')
  if (!draft.notes) missing.push('notes')
  return { ok: true, draft, missing }
}
