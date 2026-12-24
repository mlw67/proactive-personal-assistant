/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
import { z } from 'zod'
import { defineDomain, domainTable } from '@deepseek-ai/dsh-storage-domain'
import {
  TASK_STATUSES, PRIORITIES, AUTONOMY_STATES, NOTICE_KINDS,
  NOTICE_STATUSES, DECISION_STATUSES, RUN_STATES, EVENT_ACTORS,
  DEFAULT_SETTINGS, MASCOT_THEMES,
} from './constants.js'

const id = z.string()
const nullableText = z.string().nullable()

export const settingsSchema = z.object({
  maxWakesPerDay: z.number().int().min(1).max(50),
  cooldownMinutes: z.number().int().min(5).max(1440),
  quietHoursEnabled: z.boolean(),
  quietStartHour: z.number().int().min(0).max(23),
  quietEndHour: z.number().int().min(0).max(23),
  defaultMaxRounds: z.number().int().min(1).max(20),
  leaseMinutes: z.number().int().min(5).max(180),
  dueSoonHours: z.number().int().min(1).max(168),
  staleDays: z.number().int().min(1).max(30),
  digestEnabled: z.boolean(),
  digestHour: z.number().int().min(0).max(23),
  // Added in 1.0.2. Optional so ledgers created by older versions still pass
  // strict validation; reads fall back to 'sprout' until the user saves one.
  mascotTheme: z.enum(MASCOT_THEMES).optional(),
}).strict()

const autonomySchema = z.object({
  enabled: z.boolean(),
  state: z.enum(AUTONOMY_STATES),
  maxRounds: z.number().int().positive(),
  roundsUsed: z.number().int().nonnegative(),
  activeRun: z.object({
    id: z.string(),
    round: z.number().int().positive(),
    startedAt: z.string(),
    expiresAt: z.string(),
  }).strict().nullable(),
  lastResult: nullableText,
  lastRunAt: nullableText,
}).strict()

export const taskSchema = z.object({
  id,
  title: z.string(),
  outcome: nullableText,
  nextAction: nullableText,
  acceptance: nullableText,
  status: z.enum(TASK_STATUSES),
  priority: z.enum(PRIORITIES),
  due: nullableText,
  tags: z.array(z.string()),
  notes: nullableText,
  createdAt: z.string(),
  updatedAt: z.string(),
  completedAt: nullableText,
  reviewRequestedAt: nullableText,
  lastProgress: nullableText,
  autonomy: autonomySchema,
}).strict()

export const noticeSchema = z.object({
  id,
  kind: z.enum(NOTICE_KINDS),
  title: z.string(),
  body: z.string(),
  taskId: nullableText,
  status: z.enum(NOTICE_STATUSES),
  remindAt: nullableText,
  source: z.enum(['rule', 'user', 'assistant']),
  dedupeKey: nullableText,
  createdAt: z.string(),
  updatedAt: z.string(),
}).strict()

export const decisionSchema = z.object({
  id,
  taskId: nullableText,
  title: z.string(),
  context: nullableText,
  options: z.array(z.object({
    id: z.string(),
    label: z.string(),
    detail: nullableText,
  }).strict()),
  status: z.enum(DECISION_STATUSES),
  answerOptionId: nullableText,
  answerText: nullableText,
  source: z.enum(['assistant', 'user']),
  createdAt: z.string(),
  updatedAt: z.string(),
  resolvedAt: nullableText,
}).strict()

export const runSchema = z.object({
  id,
  taskId: id,
  round: z.number().int().positive(),
  state: z.enum(RUN_STATES),
  outcome: z.enum(['queued', 'waiting', 'review', 'paused']).nullable(),
  summary: nullableText,
  artifacts: z.array(z.string()),
  startedAt: z.string(),
  leaseExpiresAt: z.string(),
  endedAt: nullableText,
}).strict()

export const eventSchema = z.object({
  id,
  seq: z.number().int().positive(),
  ts: z.string(),
  type: z.string(),
  actor: z.enum(EVENT_ACTORS),
  taskId: nullableText,
  summary: z.string(),
  data: z.unknown().optional(),
}).strict()

export const initialGlobal = Object.freeze({
  schemaVersion: 1,
  createdAt: null,
  updatedAt: null,
  nextTaskNumber: 1,
  nextNoticeNumber: 1,
  nextDecisionNumber: 1,
  nextRunNumber: 1,
  nextEventSeq: 1,
  consoleSessionId: null,
  mode: 'active',
  settings: { ...DEFAULT_SETTINGS },
  lastAutonomyWakeAt: null,
})

export const globalSchema = z.object({
  schemaVersion: z.literal(1),
  createdAt: nullableText,
  updatedAt: nullableText,
  nextTaskNumber: z.number().int().positive(),
  nextNoticeNumber: z.number().int().positive(),
  nextDecisionNumber: z.number().int().positive(),
  nextRunNumber: z.number().int().positive(),
  nextEventSeq: z.number().int().positive(),
  consoleSessionId: nullableText,
  mode: z.enum(['active', 'paused']),
  settings: settingsSchema,
  lastAutonomyWakeAt: nullableText,
}).strict()

/** The single local, schema-validated ledger opened by Host ctx.storageDomain. */
export const personalAgentDomain = defineDomain({
  name: 'personal_agent',
  version: 1,
  layout: 'single',
  tables: {
    tasks: domainTable(taskSchema),
    notices: domainTable(noticeSchema),
    decisions: domainTable(decisionSchema),
    runs: domainTable(runSchema),
    events: domainTable(eventSchema),
  },
  global: {
    schema: globalSchema,
    initial: initialGlobal,
  },
})
