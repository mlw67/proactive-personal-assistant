/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
// Wall-clock helpers. Due dates are local calendar dates (YYYY-MM-DD); stored
// instants are UTC ISO strings. Keeping the two explicit avoids timezone drift.

export function toMs(value, fallback = Date.now()) {
  if (value === undefined || value === null || value === '') return fallback
  if (value instanceof Date) return value.getTime()
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback
  const parsed = Date.parse(String(value))
  return Number.isFinite(parsed) ? parsed : fallback
}

export function iso(ms) {
  return new Date(ms).toISOString()
}

export function pad2(value) {
  return String(value).padStart(2, '0')
}

export function dateKey(ms) {
  const d = new Date(ms)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function isValidDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(y, m - 1, d, 12, 0, 0, 0)
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d
}

export function dateKeyToMs(value, endOfDay = false) {
  const [y, m, d] = String(value).split('-').map(Number)
  return endOfDay
    ? new Date(y, m - 1, d, 23, 59, 59, 999).getTime()
    : new Date(y, m - 1, d, 0, 0, 0, 0).getTime()
}

export function addDaysKey(value, days) {
  const ms = dateKeyToMs(value) + days * 86400000
  return dateKey(ms)
}

export function localHour(ms) {
  return new Date(ms).getHours()
}

export function isQuietHour(ms, settings) {
  if (!settings || settings.quietHoursEnabled === false) return false
  const start = Number(settings.quietStartHour)
  const end = Number(settings.quietEndHour)
  if (!Number.isFinite(start) || !Number.isFinite(end) || start === end) return false
  const hour = localHour(ms)
  return start < end ? (hour >= start && hour < end) : (hour >= start || hour < end)
}

export function sameLocalDay(aMs, bMs) {
  return dateKey(aMs) === dateKey(bMs)
}

export function startOfLocalDay(ms) {
  const d = new Date(ms)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0).getTime()
}

/** Convert a local datetime string from the browser into a UTC ISO instant. */
export function parseReminderInstant(value) {
  if (value === null || value === undefined || value === '') return { ok: true, value: null }
  if (typeof value === 'number' && Number.isFinite(value)) return { ok: true, value: iso(value) }
  const text = String(value).trim()
  if (!text) return { ok: true, value: null }
  const parsed = Date.parse(text)
  if (!Number.isFinite(parsed)) return { ok: false, value: null }
  return { ok: true, value: iso(parsed) }
}

export function truncate(value, max = 500) {
  const text = String(value ?? '')
  return text.length > max ? text.slice(0, Math.max(0, max - 1)) + '…' : text
}
