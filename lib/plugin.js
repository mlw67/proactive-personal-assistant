/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
import { randomUUID } from 'node:crypto'
import { mkdir, rename, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Schema from '@deepseek-ai/schemastery'
import { PersonalAgentEngine } from './engine.js'
import { personalAgentDomain } from './schema.js'
import { buildConsoleTools, CONSOLE_GUIDE } from './tools.js'
import { DEFAULT_SETTINGS, PLUGIN_VERSION } from './constants.js'
import { iso } from './time.js'
import { createMascotController, resolveMascotHome } from './mascot-control.js'
import { buildTaskDraftPrompt, parseTaskDraftOutput } from './task-draft.js'
import { contextPrefix, splitContextPrefix } from './threads.js'
import { artifactName, previewArtifact, resolveArtifactPath, saveArtifactText } from './artifacts.js'
import { createUpdateService } from './updater.js'

export const name = 'personal-agent'
export const inject = [
  'tools', 'storageDomain', 'sessionController', 'agents', 'workspaceRegistry',
  'commands', 'systemPrompt', 'agentPresets', 'webServer',
]

export const Config = Schema.object({
  workspaceDir: Schema.string().default('').description('工作区绝对路径；留空时使用 DSH 当前工作区列表中的第一项'),
  tickMs: Schema.number().default(15000).description('后台节拍间隔（毫秒），只做本地规则判断'),
  mascotStatePath: Schema.string().default('').description('桌面小精灵状态文件；留空使用 ~/.personal-agent/mascot-state.json'),
  maxWakesPerDay: Schema.number().default(DEFAULT_SETTINGS.maxWakesPerDay).description('每日主动推进轮次上限（初始值，可在面板设置中修改）'),
  cooldownMinutes: Schema.number().default(DEFAULT_SETTINGS.cooldownMinutes).description('两次主动推进的最小间隔（分钟）'),
  quietHoursEnabled: Schema.boolean().default(DEFAULT_SETTINGS.quietHoursEnabled).description('是否启用安静时段'),
  quietStartHour: Schema.number().default(DEFAULT_SETTINGS.quietStartHour).description('安静时段开始小时（本地时间 0–23）'),
  quietEndHour: Schema.number().default(DEFAULT_SETTINGS.quietEndHour).description('安静时段结束小时（本地时间 0–23）'),
  defaultMaxRounds: Schema.number().default(DEFAULT_SETTINGS.defaultMaxRounds).description('新授权的默认轮次预算'),
  leaseMinutes: Schema.number().default(DEFAULT_SETTINGS.leaseMinutes).description('单轮主动推进的租约（分钟）'),
  dueSoonHours: Schema.number().default(DEFAULT_SETTINGS.dueSoonHours).description('“即将到期”提醒窗口（小时）'),
  staleDays: Schema.number().default(DEFAULT_SETTINGS.staleDays).description('进行中任务多少天没更新算停滞'),
  digestEnabled: Schema.boolean().default(DEFAULT_SETTINGS.digestEnabled).description('是否生成每日聚焦提醒'),
  digestHour: Schema.number().default(DEFAULT_SETTINGS.digestHour).description('每日聚焦生成时间（本地小时 0–23）'),
})

export const STATE_ROUTE = '/personal-agent/state'
export const ACTION_ROUTE = '/personal-agent/actions'
export const CONSOLE_TITLE = 'Personal Agent · 主动助理'
const WAKE_PREFIX = '【主动推进 · '
const STRING_SETTING_KEYS = Object.keys(DEFAULT_SETTINGS)
const HOST_FEATURES = ['briefs', 'taskDraft', 'mascotControl', 'contextThreads', 'artifactPreview', 'artifactSave', 'pdfPreview', 'pluginUpdate']
const MAX_ACTION_BODY = 4 * 1024 * 1024

function configuredDefaults(config) {
  const out = {}
  for (const key of STRING_SETTING_KEYS) {
    if (config[key] !== undefined && config[key] !== null) out[key] = config[key]
  }
  return out
}

function resolveWorkspaceDir(ctx, config) {
  const explicit = String(config.workspaceDir || '').trim()
  if (explicit) return path.resolve(explicit)
  try {
    const list = ctx.workspaceRegistry.list()
    const first = list.find((workspace) => workspace && typeof workspace.path === 'string' && workspace.path)
    if (first) return first.path
  } catch {}
  return process.cwd()
}

function resolveMascotPath(config) {
  const env = String(process.env.PERSONAL_AGENT_MASCOT_STATE || '').trim()
  if (env) return path.resolve(env)
  const homeDir = resolveMascotHome()
  const explicit = String(config.mascotStatePath || '').trim()
  if (explicit) return path.isAbsolute(explicit) ? explicit : path.join(homeDir, explicit)
  return path.join(homeDir, 'mascot-state.json')
}

function clientTimeZone() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' } catch { return 'UTC' }
}

function textFromBlocks(blocks) {
  if (typeof blocks === 'string') return blocks.trim()
  if (!Array.isArray(blocks)) return ''
  const parts = []
  for (const block of blocks) {
    if (block && block.type === 'text' && typeof block.text === 'string') parts.push(block.text)
  }
  return parts.join('\n').trim()
}

function sendJson(res, status, value) {
  if (res.writableEnded) return
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  res.end(JSON.stringify(value))
}

function readActionBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    let tooLarge = false
    req.on('data', (chunk) => {
      if (tooLarge) return
      size += chunk.length
      if (size > MAX_ACTION_BODY) { tooLarge = true; reject(new Error('请求体过大')); return }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (tooLarge) return
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim()
        const parsed = raw ? JSON.parse(raw) : {}
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('bad json')
        resolve(parsed)
      } catch { reject(new Error('JSON 格式错误')) }
    })
    req.on('error', reject)
  })
}

async function writeAtomic(file, text) {
  const tmp = `${file}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp`
  await writeFile(tmp, text, 'utf8')
  try {
    await rename(tmp, file)
  } catch {
    // Windows rename can lose to an open reader; fall back to a direct write.
    await writeFile(file, text, 'utf8')
    try { await unlink(tmp) } catch {}
  }
}

function buildWakeMessage(claim, workspaceDir) {
  const task = claim.task
  const run = claim.run
  const a = task.autonomy
  const limit = (value, max = 1400) => value ? String(value).slice(0, max) : '（未设置）'
  return [
    `${WAKE_PREFIX}第 ${run.round}/${a.maxRounds} 轮】${task.id}「${task.title}」`,
    `run_id：${run.id}（回报时必须原样带上）`,
    `目标结果：${limit(task.outcome)}`,
    `下一步：${limit(task.nextAction, 800)}`,
    `验收标准：${limit(task.acceptance)}`,
    `截止日：${task.due || '未设置'} ｜ 优先级：${task.priority.toUpperCase()}`,
    `工作区：${workspaceDir}`,
    '',
    '这是用户事先授权的自动推进轮次，不是一条新的用户消息。',
    '先调用 pa_snapshot(task_id="' + task.id + '") 读最新状态。在授权边界内完成本轮最有价值的实际工作；可使用当前会话中可用的 DSH 工具，产物写在工作区。',
    '不要改目标结果、验收标准、优先级、截止日或标题（已锁定）；不要标 done；不要对外发送、发布、付费、删除，除非用户已在这些方面明确授权。',
    '需要用户选择或补充信息时先调用 pa_ask(task_id="' + task.id + '")；结束前必须调用 pa_autonomy_checkpoint，并带原样 run_id：',
    '  • 还需下一轮 → state="queued"； • 等用户拍板 → state="waiting"； • 成果待用户确认 → state="review"； • 无法继续 → state="paused"。',
    'summary 必须说明实际做了什么、结果与证据；没有产出就如实说。回报后用简短中文 Markdown 分点告诉用户结果：关键结论 **加粗**，风险用 !!红色强调!!；不要长篇大论。本轮结束后停下，不要自行再开一轮。',
  ].join('\n')
}

export async function apply(ctx, rawConfig) {
  const config = rawConfig || {}
  const workspaceDir = resolveWorkspaceDir(ctx, config)
  const mascotPath = resolveMascotPath(config)
  const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  const mascotControl = createMascotController({
    homeDir: resolveMascotHome(),
    statePath: mascotPath,
    scriptPath: path.join(packageRoot, 'mascot', 'mascot.py'),
  })
  const updateService = createUpdateService({
    managerProvider: () => ctx.get('pluginManager'),
    currentVersion: PLUGIN_VERSION,
  })
  const tickMs = Math.max(1000, Math.round(Number(config.tickMs) || 15000))
  const startedAt = Date.now()
  let lastError = null

  let domain
  try {
    domain = await ctx.storageDomain.open(personalAgentDomain)
  } catch (error) {
    console.error('[personal-agent] failed to open storage domain:', error)
    throw error
  }
  ctx.effect(() => () => { void domain.close().catch(() => {}) })

  const engine = new PersonalAgentEngine(domain, { workspaceDir, clock: () => Date.now() })
  await engine.initialize(configuredDefaults(config), startedAt)

  let consoleSessionId = engine._global().consoleSessionId || null
  let consolePromise = null
  const consoleBindings = new Map()
  const pendingTimers = new Set()

  const logError = (label, error) => {
    lastError = `${label}: ${String(error && error.stack ? error.stack : error)}`
    console.error(`[personal-agent] ${lastError}`)
  }

  function bindConsoleAgent(agent) {
    if (!agent || !consoleSessionId || agent.id !== consoleSessionId) return
    const existing = consoleBindings.get(consoleSessionId)
    if (existing && existing.agent === agent) return
    if (existing) {
      try { existing.dispose?.() } catch {}
    }
    let sectionOrder = 900
    try {
      const order = ctx.systemPrompt.getSectionOrder('TOOL_GOAL')
      if (Number.isFinite(order)) sectionOrder = order
    } catch {}
    const tools = buildConsoleTools(engine)
    const dispose = agent.ctx.effect(() => {
      const offSection = agent.ctx.systemPrompt.section({
        name: 'PERSONAL_AGENT_CONSOLE',
        order: sectionOrder,
        text: () => CONSOLE_GUIDE,
        retirement: '主动式Personal agent 助理的控制台守则已不可用。',
      })
      const offTools = tools.map((tool) => agent.ctx.tools.register(tool))
      return () => {
        for (const off of [...offTools].reverse()) {
          try { off?.() } catch {}
        }
        try { offSection?.() } catch {}
      }
    }, 'personal-agent:console')
    consoleBindings.set(consoleSessionId, { agent, dispose })
  }

  ctx.on('agent/created', (payload) => {
    const agent = payload && payload.agent
    if (agent && consoleSessionId && agent.id === consoleSessionId) bindConsoleAgent(agent)
  })

  async function ensureConsole() {
    if (consolePromise) return consolePromise
    consolePromise = (async () => {
      if (consoleSessionId) {
        try {
          const res = await ctx.sessionController.resolveAgent(consoleSessionId)
          if (res && res.agent) {
            try {
              const current = ctx.agentPresets.presetForSession(res.agent.session)
              if (current !== 'standard') await ctx.agentPresets.select(res.agent, 'standard')
            } catch (error) { logError('console preset', error) }
            const live = ctx.agents.get(consoleSessionId) || res.agent
            bindConsoleAgent(live)
            return consoleSessionId
          }
        } catch (error) { logError('resolve console', error) }
        consoleSessionId = null
      }
      try {
        let workspaceId = null
        try {
          const ws = await ctx.workspaceRegistry.resolveByPath(workspaceDir)
          workspaceId = ws && ws.id ? ws.id : null
        } catch {}
        const created = workspaceId
          ? await ctx.sessionController.create({ workspaceId, agentPreset: 'standard' })
          : await ctx.sessionController.create({ cwd: workspaceDir, agentPreset: 'standard' })
        consoleSessionId = created.sessionId
        await engine.attachConsole(consoleSessionId, Date.now())
        try { await ctx.sessionController.rename({ sessionId: consoleSessionId, title: CONSOLE_TITLE }) } catch (error) { logError('rename console', error) }
        let live = ctx.agents.get(consoleSessionId) || null
        if (!live) {
          try { live = (await ctx.sessionController.resolveAgent(consoleSessionId))?.agent || null } catch {}
        }
        if (live) bindConsoleAgent(live)
        return consoleSessionId
      } catch (error) {
        logError('create console', error)
        return null
      }
    })().finally(() => { consolePromise = null })
    return consolePromise
  }

  async function promptConsole(text) {
    if (!consoleSessionId) return { ok: false, code: 'NO_CONSOLE', message: '助理会话还没有建立' }
    try {
      await ctx.sessionController.prompt({
        requestId: randomUUID(), sessionId: consoleSessionId, mode: 'queue',
        content: [{ type: 'text', text }], clientTimeZone: clientTimeZone(),
      }, new AbortController().signal)
      return { ok: true, accepted: true }
    } catch (error) {
      return { ok: false, code: 'PROMPT_FAILED', message: String(error && error.message ? error.message : error) }
    }
  }

  async function readConsoleTranscript() {
    const sid = consoleSessionId
    const query = ctx.get('sessionQuery')
    if (!sid || !query || typeof query.readSurface !== 'function') return []
    try {
      const snapshot = await query.readSurface(sid)
      const rows = []
      let currentContext = null
      for (const ev of (snapshot && snapshot.events) || []) {
        if (ev.type === 'user/message') {
          const message = ev.data || {}
          if (message.source && message.source.kind !== 'user') continue
          const text = textFromBlocks(message.content)
          if (!text) continue
          if (text.startsWith(WAKE_PREFIX)) { currentContext = null; continue }
          const parsed = splitContextPrefix(text)
          currentContext = parsed.context
          const shown = parsed.text || text
          rows.push({ role: 'user', text: shown.slice(0, 3000), context: currentContext, seq: ev.seq, time: ev.time ?? ev.ts ?? null })
        } else if (ev.type === 'assistant/message') {
          const message = (ev.data && ev.data.message) || {}
          const text = textFromBlocks(message.content)
          if (text) rows.push({ role: 'assistant', text: text.slice(0, 6000), context: currentContext, seq: ev.seq, time: ev.time ?? ev.ts ?? null })
        }
      }
      return rows.slice(-24)
    } catch (error) {
      lastError = `read transcript: ${String(error && error.message ? error.message : error)}`
      return []
    }
  }

  async function statePayload() {
    const nowMs = Date.now()
    const state = engine.getUiState({ now: nowMs })
    const messages = await readConsoleTranscript()
    const mascotStatus = await mascotControl.status()
    return {
      ...state,
      messages,
      console: {
        title: CONSOLE_TITLE,
        sessionId: consoleSessionId || null,
        ready: Boolean(consoleSessionId),
      },
      mascotPath,
      mascot: {
        running: mascotStatus.running,
        pid: mascotStatus.pid,
        theme: engine._global().settings.mascotTheme || 'sprout',
        platform: process.platform,
      },
      health: {
        tickMs, startedAt: iso(startedAt), lastError,
        hostVersion: PLUGIN_VERSION, features: HOST_FEATURES,
      },
    }
  }

  async function askConsole(text, context) {
    const trimmed = String(text || '').trim()
    if (!trimmed) return { ok: false, code: 'EMPTY_MESSAGE', message: '写点什么再发给助理吧' }
    if (trimmed.length > 8000) return { ok: false, code: 'MESSAGE_TOO_LONG', message: '一次最多 8000 字' }
    if (!consoleSessionId) await ensureConsole()
    if (!consoleSessionId) return { ok: false, code: 'NO_CONSOLE', message: '助理会话还没有建立，请确认插件已启用' }
    const full = contextPrefix(context) + trimmed
    const sent = await promptConsole(full)
    if (!sent.ok) return sent
    return { ok: true, accepted: true, session_id: consoleSessionId, message: full }
  }

  // One isolated, on-demand model call turns a free-form description into a
  // form draft. It does not create a task, enable autonomy, or touch the ledger.
  async function draftTaskFromText(rawText) {
    const text = String(rawText || '').trim()
    if (!text) return { ok: false, code: 'EMPTY_DESCRIPTION', message: '先描述一下你想推进的事情' }
    if (text.length > 4000) return { ok: false, code: 'DESCRIPTION_TOO_LONG', message: '任务描述一次最多 4000 字' }
    const llm = ctx.get('llm')
    if (!llm || typeof llm.stream !== 'function') {
      return { ok: false, code: 'LLM_UNAVAILABLE', message: '当前 Host 没有可用的模型服务' }
    }
    const defaults = ctx.get('agentDefaultModel')
    const selection = defaults && typeof defaults.currentSelection === 'function' ? defaults.currentSelection() : null
    if (!selection || !selection.provider || !selection.model) {
      return { ok: false, code: 'NO_DEFAULT_MODEL', message: '还没有可用的默认模型，请先在 DSH 里选择模型' }
    }
    const prompt = buildTaskDraftPrompt(text, { nowMs: Date.now() })
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 60000)
    let reasoningEffort = selection.reasoningEffort
    try {
      if (typeof llm.resolveModelInfo === 'function') {
        try {
          const info = await llm.resolveModelInfo(selection.provider, selection.model, controller.signal)
          const first = info && info.reasoning && Array.isArray(info.reasoning.efforts) ? info.reasoning.efforts[0] : null
          if (first && first.id) reasoningEffort = first.id
        } catch {}
      }
      let output = ''
      const options = {
        provider: selection.provider, model: selection.model,
        messages: [{ role: 'user', content: [{ type: 'text', text: prompt.user }] }],
        system: prompt.system, maxTokens: 1200, signal: controller.signal,
      }
      if (reasoningEffort) options.reasoningEffort = reasoningEffort
      for await (const chunk of llm.stream(options)) {
        if (!chunk) continue
        if (chunk.type === 'text-delta') output += chunk.text || ''
        else if (chunk.type === 'finish') {
          const reason = chunk.reason || {}
          if (reason.kind === 'error' || reason.kind === 'aborted') {
            const failure = reason.failure || {}
            const error = new Error(failure.message || `模型调用${reason.kind}`)
            error.code = failure.code || reason.kind
            throw error
          }
        }
      }
      if (!output.trim()) return { ok: false, code: 'EMPTY_DRAFT', message: '模型没有返回任务草稿，请再试一次' }
      return parseTaskDraftOutput(output)
    } catch (error) {
      if (error && (error.name === 'AbortError' || controller.signal.aborted)) {
        return { ok: false, code: 'DRAFT_TIMEOUT', message: '拆解超时了，请稍后再试' }
      }
      const detail = String(error && error.message ? error.message : error)
      lastError = `draft_task: ${detail}`
      console.error('[personal-agent] draft_task model call failed:', detail)
      return { ok: false, code: 'LLM_CALL_FAILED', message: '助理模型暂时不可用：' + detail }
    } finally {
      clearTimeout(timer)
    }
  }

  function recordedArtifact(body) {
    const taskId = String(body.taskId || '')
    const runId = String(body.runId || '')
    const index = Number(body.index)
    const run = engine.runs.get(runId)
    if (!run || run.taskId !== taskId) return { ok: false, code: 'ARTIFACT_NOT_FOUND', message: '这条产物记录已经找不到' }
    if (!Number.isInteger(index) || index < 0) return { ok: false, code: 'ARTIFACT_NOT_FOUND', message: '产物索引无效' }
    const raw = String((run.artifacts || [])[index] || '').trim()
    if (!raw) return { ok: false, code: 'ARTIFACT_NOT_FOUND', message: '这一轮没有记录这个产物' }
    const filePath = resolveArtifactPath(raw, workspaceDir)
    if (!filePath) return { ok: false, code: 'ARTIFACT_NOT_FOUND', message: '产物路径为空' }
    return { ok: true, taskId, runId, index, run, raw, filePath, name: artifactName(raw) }
  }

  async function previewArtifactAction(body) {
    const ref = recordedArtifact(body)
    if (!ref.ok) return ref
    const preview = await previewArtifact(ref.filePath)
    if (!preview.ok) return preview
    const { ok: _ok, ...data } = preview
    return {
      ok: true,
      artifact: {
        ...data, name: ref.name, path: ref.filePath, rawPath: ref.raw,
        taskId: ref.taskId, runId: ref.runId, index: ref.index, round: ref.run.round,
        addedAt: ref.run.endedAt || ref.run.startedAt,
      },
    }
  }

  async function saveArtifactAction(body) {
    const ref = recordedArtifact(body)
    if (!ref.ok) return ref
    const saved = await saveArtifactText(ref.filePath, body.content, {
      expectedMtimeMs: body.expectedMtimeMs, expectedSize: body.expectedSize,
    })
    if (saved.ok) await engine.recordArtifactEdit(ref.taskId, ref.raw, Buffer.byteLength(String(body.content || ''), 'utf8'))
    return saved
  }

  async function handleAction(req, res, peer) {
    if (req.method !== 'POST') { sendJson(res, 405, { ok: false, code: 'METHOD_NOT_ALLOWED', message: 'POST only' }); return }
    if (!peer || !peer.principal || peer.principal.kind !== 'owner') {
      sendJson(res, 403, { ok: false, code: 'OWNER_REQUIRED', message: '只有本机 owner 可以操作 Personal Agent' }); return
    }
    let body
    try { body = await readActionBody(req) } catch (error) {
      sendJson(res, 400, { ok: false, code: 'BAD_REQUEST', message: String(error.message || error) }); return
    }
    try {
      const action = String(body.action || '')
      let result
      if (action === 'create_task') {
        result = await engine.createTask(body.draft || {}, { actor: 'user' })
        if (result.ok && body.draft && body.draft.autonomy === true) {
          const auto = await engine.setAutonomy(result.taskId, true, {})
          result = { ...result, autonomy: auto.ok ? auto.task.autonomy : auto }
        }
      } else if (action === 'update_task') {
        result = await engine.updateTask(String(body.taskId || ''), body.patch || {}, { actor: 'user' })
      } else if (action === 'complete_task') {
        result = await engine.updateTask(String(body.taskId || ''), { status: 'done' }, { actor: 'user' })
      } else if (action === 'reopen_task') {
        result = await engine.updateTask(String(body.taskId || ''), { status: 'doing' }, { actor: 'user' })
      } else if (action === 'delete_task') {
        result = await engine.deleteTask(String(body.taskId || ''), { actor: 'user' })
      } else if (action === 'set_autonomy') {
        result = await engine.setAutonomy(String(body.taskId || ''), Boolean(body.enabled), {
          maxRounds: body.maxRounds, renew: Boolean(body.renew),
        })
      } else if (action === 'resolve_decision') {
        result = await engine.resolveDecision(String(body.decisionId || ''), {
          optionId: body.optionId, choice: body.choice, text: body.text, answer: body.answer,
        }, { actor: 'user' })
      } else if (action === 'create_notice') {
        result = await engine.createNotice({
          kind: body.kind, title: body.title, body: body.body, taskId: body.taskId, remindAt: body.remindAt,
        }, { actor: 'user' })
      } else if (action === 'ack_notice') {
        result = await engine.acknowledgeNotice(String(body.noticeId || ''), { actor: 'user' })
      } else if (action === 'ack_all_notices') {
        result = await engine.acknowledgeAllNotices({ actor: 'user' })
      } else if (action === 'snooze_notice') {
        result = await engine.snoozeNotice(String(body.noticeId || ''), body.minutes ?? 60, { actor: 'user' })
      } else if (action === 'ask_assistant') {
        result = await askConsole(String(body.text || ''), body.context || null)
      } else if (action === 'draft_task') {
        result = await draftTaskFromText(String(body.text || ''))
      } else if (action === 'artifact_preview') {
        result = await previewArtifactAction(body)
      } else if (action === 'artifact_save') {
        result = await saveArtifactAction(body)
      } else if (action === 'plugin_update_check') {
        result = await updateService.check({ force: body.force === true })
      } else if (action === 'plugin_update_apply') {
        result = await updateService.apply()
      } else if (action === 'set_mode') {
        result = await engine.setMode(String(body.mode || ''), { actor: 'user' })
      } else if (action === 'update_settings') {
        const previousTheme = engine._global().settings.mascotTheme || 'sprout'
        result = await engine.updateSettings(body.patch || {}, { actor: 'user' })
        if (result.ok && result.settings.mascotTheme !== previousTheme) {
          const running = await mascotControl.status()
          if (running.running) {
            await mascotControl.stop()
            result = {
              ...result,
              mascotRestart: await mascotControl.start(result.settings.mascotTheme, body.lang === 'en' ? 'en' : 'zh'),
            }
          }
        }
      } else if (action === 'mascot_start') {
        const theme = body.theme === 'datawhale' || body.theme === 'sprout'
          ? body.theme : (engine._global().settings.mascotTheme || 'sprout')
        result = await mascotControl.start(theme, body.lang === 'en' ? 'en' : 'zh')
      } else if (action === 'mascot_stop') {
        result = await mascotControl.stop()
      } else {
        result = { ok: false, code: 'UNKNOWN_ACTION', message: `未知操作: ${action}` }
      }
      // Updating may have just replaced and disposed this very plugin. The
      // old Host instance's storage domain is closed at this point, so do no
      // post-action work and just return the Plugin Manager result.
      const replacedByUpdate = action === 'plugin_update_apply' && result && result.updated === true
      if (result && result.ok && !replacedByUpdate && action !== 'plugin_update_check') {
        await publishMascot()
        if (['set_autonomy', 'resolve_decision', 'set_mode', 'update_settings', 'create_task'].includes(action)) {
          const timer = setTimeout(() => { pendingTimers.delete(timer); void runTick() }, 80)
          pendingTimers.add(timer)
        }
      }
      sendJson(res, 200, result)
    } catch (error) {
      logError(`action ${String(body.action || '')}`, error)
      sendJson(res, 500, { ok: false, code: 'INTERNAL', message: String(error && error.message ? error.message : error) })
    }
  }

  try {
    ctx.effect(() => ctx.webServer.register({
      kind: 'exact', path: STATE_ROUTE, auth: 'required',
      resource: async () => new Response(JSON.stringify(await statePayload()), {
        status: 200,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
      }),
    }), 'personal-agent: state route')
  } catch (error) { logError('register state route', error) }

  try {
    ctx.effect(() => ctx.webServer.register({
      kind: 'exact', path: ACTION_ROUTE, auth: 'required', handler: handleAction,
    }), 'personal-agent: action route')
  } catch (error) { logError('register action route', error) }

  // The mascot reads a tiny file in the user's home. It is a projection only;
  // the storage domain remains the single source of truth.
  let lastMascotState = null
  let mascotWrite = Promise.resolve()
  function publishMascot() {
    mascotWrite = mascotWrite.then(async () => {
      try {
        const snapshot = engine.getMascotState()
        lastMascotState = snapshot
        await mkdir(path.dirname(mascotPath), { recursive: true })
        await writeAtomic(mascotPath, JSON.stringify(snapshot, null, 2) + '\n')
      } catch (error) { logError('publish mascot state', error) }
    }).catch(() => {})
    return mascotWrite
  }

  try {
    ctx.commands.register({
      name: 'pa',
      description: '主动式Personal agent 助理：查看状态、暂停或恢复主动推进、查看助理会话',
      input: { hint: '[status | pause | resume | console]' },
      async handler({ rawInput }) {
        const args = String(rawInput || '').trim().split(/\s+/).filter(Boolean)
        const sub = args[0] || 'status'
        if (sub === 'status' || sub === 'board') {
          const state = engine.getUiState()
          const b = state.budget
          return {
            kind: 'success',
            text: [
              `主动式Personal agent 助理 ｜ 主动推进：${state.mode === 'active' ? '运行中' : '已暂停'}`,
              `任务 ${state.counts.total} ｜ 进行中 ${state.counts.byStatus.doing} ｜ 待确认 ${state.counts.byStatus.review} ｜ 逾期 ${state.counts.overdue}`,
              `未读提醒 ${state.counts.unread} ｜ 待拍板 ${state.counts.openDecisions} ｜ 今日主动轮次 ${b.wakesUsedToday}/${b.maxWakesPerDay}`,
              `助理会话：${CONSOLE_TITLE}（${consoleSessionId || '未建立'}）`,
            ].join('\n'),
          }
        }
        if (sub === 'pause' || sub === 'resume') {
          const result = await engine.setMode(sub === 'pause' ? 'paused' : 'active', { actor: 'user' })
          void publishMascot()
          if (result.ok && sub === 'resume') {
            const timer = setTimeout(() => { pendingTimers.delete(timer); void runTick() }, 80)
            pendingTimers.add(timer)
          }
          return { kind: result.ok ? 'success' : 'error', text: result.ok ? (sub === 'pause' ? '已暂停新的主动推进；已有提醒仍会按计划出现。' : '已恢复主动推进。') : result.message }
        }
        if (sub === 'console') {
          return { kind: 'success', text: `助理会话：${CONSOLE_TITLE}\nsessionId: ${consoleSessionId || '未建立'}` }
        }
        return { kind: 'error', text: '用法: /pa [status | pause | resume | console]' }
      },
    })
  } catch (error) { logError('register /pa command', error) }

  ctx.effect(() => () => {
    for (const binding of consoleBindings.values()) {
      try { binding.dispose?.() } catch {}
    }
    consoleBindings.clear()
  })

  let ticking = false
  async function runTick(nowArg) {
    if (ticking) return
    ticking = true
    try {
      const nowMs = Number.isFinite(nowArg) ? nowArg : Date.now()
      await engine.tick(nowMs)
      if (!consoleSessionId) await ensureConsole()
      if (consoleSessionId) {
        const claim = await engine.claimAutonomy(nowMs)
        if (claim.ok) {
          const sent = await promptConsole(buildWakeMessage(claim, workspaceDir))
          if (!sent.ok) {
            await engine.failClaim(claim.task.id, claim.run.id, { reason: 'wake prompt failed: ' + (sent.message || sent.code) })
          }
        }
      }
      await publishMascot()
    } catch (error) {
      logError('tick', error)
    } finally {
      ticking = false
    }
  }

  ctx.effect(() => {
    const timer = setInterval(() => { void runTick() }, tickMs)
    return () => {
      clearInterval(timer)
      for (const pending of pendingTimers) clearTimeout(pending)
      pendingTimers.clear()
    }
  })

  await ensureConsole()
  await publishMascot()
  void runTick()
  console.log(`[personal-agent] ready; workspace=${workspaceDir}; tickMs=${tickMs}; console=${consoleSessionId || 'unavailable'}`)
}
