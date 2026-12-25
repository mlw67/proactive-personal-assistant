/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
// Shared vocabulary for the Host engine and its tests. The browser client keeps
// its own tiny copy because it is delivered as a prebuilt browser module.

export const TASK_STATUSES = ['inbox', 'next', 'doing', 'review', 'done', 'paused']
export const ACTIVE_TASK_STATUSES = ['inbox', 'next', 'doing']
export const PRIORITIES = ['p0', 'p1', 'p2', 'p3']
export const PRIORITY_LABELS = { p0: 'P0', p1: 'P1', p2: 'P2', p3: 'P3' }

export const AUTONOMY_STATES = ['off', 'queued', 'running', 'waiting', 'review', 'paused']
export const CHECKPOINT_STATES = ['queued', 'waiting', 'review', 'paused']

export const NOTICE_KINDS = [
  'reminder', 'tip', 'overdue', 'due_soon', 'review',
  'next_missing', 'stale', 'digest', 'system',
]
export const AUTO_NOTICE_KINDS = ['overdue', 'due_soon', 'review', 'next_missing', 'stale']
export const NOTICE_STATUSES = ['scheduled', 'unread', 'read']

export const DECISION_STATUSES = ['open', 'resolved', 'dismissed']
export const RUN_STATES = ['running', 'completed', 'expired', 'cancelled', 'failed']
export const EVENT_ACTORS = ['rule', 'assistant', 'user', 'system']

export const DEFAULT_SETTINGS = Object.freeze({
  maxWakesPerDay: 8,
  cooldownMinutes: 20,
  quietHoursEnabled: true,
  quietStartHour: 23,
  quietEndHour: 7,
  defaultMaxRounds: 5,
  leaseMinutes: 20,
  dueSoonHours: 24,
  staleDays: 2,
  digestEnabled: true,
  digestHour: 9,
  mascotTheme: 'sprout',
})

/** Limits used by both the settings API and the initial Cordis config. */
export const SETTING_LIMITS = Object.freeze({
  maxWakesPerDay: [1, 50],
  cooldownMinutes: [5, 1440],
  quietStartHour: [0, 23],
  quietEndHour: [0, 23],
  defaultMaxRounds: [1, 20],
  leaseMinutes: [5, 180],
  dueSoonHours: [1, 168],
  staleDays: [1, 30],
  digestHour: [0, 23],
})

export const MAX_TASK_ROUNDS = 50
export const MAX_TITLE_LENGTH = 240
export const MAX_BODY_LENGTH = 4000
export const MASCOT_THEMES = ['sprout', 'datawhale', 'lituan']
export const PLUGIN_VERSION = '1.3.3'
