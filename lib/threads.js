/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
// Context tags identify which task or notice a chat turn belongs to. The tag
// travels as a short prefix in the DSH session (so the model sees the context)
// and is parsed back into structured message.context for the workbench.

function clean(value, max) {
  return String(value ?? '').replace(/[【】\r\n\t]+/g, ' ').trim().slice(0, max)
}

export function contextPrefix(context) {
  if (!context || typeof context !== 'object') return ''
  const kind = context.kind === 'notice' ? '提醒' : ((context.kind === 'task' || context.taskId) ? '任务' : null)
  const id = clean(context.id ?? context.taskId ?? context.noticeId ?? context.task_id, 80)
  const label = clean(context.label ?? context.title ?? '', 80)
  if (!kind || !id) return label ? `【${label}】` : ''
  return `【${[kind, id, label].filter(Boolean).join(' · ')}】`
}

function legacy(inner) {
  const cut = inner.lastIndexOf(' · ')
  if (cut < 1) return null
  const id = inner.slice(cut + 3).trim()
  if (!/^[TN]-\d+$/i.test(id)) return null
  const label = inner.slice(0, cut).trim() || id
  return { kind: id[0].toUpperCase() === 'N' ? 'notice' : 'task', id: id.toUpperCase(), label }
}

/** Split a user message into its display text and optional thread context. */
export function splitContextPrefix(text) {
  const raw = String(text ?? '')
  if (!raw.startsWith('【')) return { context: null, text: raw.trim() }
  const close = raw.indexOf('】')
  if (close < 0) return { context: null, text: raw.trim() }
  const inner = raw.slice(1, close).trim()
  const rest = raw.slice(close + 1).trim()
  const modern = inner.match(/^(任务|提醒) · ([^ ·]+)(?: · ([\s\S]*))?$/)
  const context = modern
    ? { kind: modern[1] === '提醒' ? 'notice' : 'task', id: modern[2], label: (modern[3] || modern[2]).trim() }
    : legacy(inner)
  if (!context) return { context: null, text: raw.trim() }
  return { context, text: rest }
}
