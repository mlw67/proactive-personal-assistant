/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
import { defineTool } from '@deepseek-ai/dsh-tools'

const STRING_OUTPUT = {
  schema: { type: 'string' },
  render: (_args, value) => [{ type: 'text', text: String(value) }],
}

function json(value) {
  return JSON.stringify(value)
}

/**
 * Only these seven tools are attached to the dedicated assistant session.
 * Other DSH sessions never see pa_* schemas, which keeps their context small.
 */
export function buildConsoleTools(engine) {
  return [
    defineTool({
      name: 'pa_snapshot',
      host: 'independent',
      description: 'Read the Personal Agent ledger. Call first. Default returns compact counts, focus, unread notices, open decisions and top tasks. Pass task_id before working on a task, or include="tasks" to list all tasks. Read-only.',
      parameters: {
        task_id: { type: 'string', description: 'Task id such as T-001. Returns this task plus its decisions, notices and recent runs.' },
        include: { type: 'string', enum: ['overview', 'tasks', 'notices', 'decisions', 'all'], description: 'Extra sections for an overview snapshot. Default overview.' },
      },
      output: STRING_OUTPUT,
      async execute(args = {}) {
        try {
          return json(engine.toolSnapshot({ taskId: args.task_id, include: args.include }))
        } catch (error) {
          return json({ ok: false, code: 'SNAPSHOT_FAILED', message: String(error?.message || error) })
        }
      },
    }),
    defineTool({
      name: 'pa_task_create',
      host: 'independent',
      description: 'Create a task in the user\'s local ledger. Use only for a task the user asked to create. autonomy=true only when the user explicitly authorised the assistant to advance it. Default status is next.',
      parameters: {
        title: { type: 'string', required: true, description: 'Short imperative task title' },
        outcome: { type: 'string', description: 'What finished looks like' },
        next_action: { type: 'string', description: 'Smallest concrete next action' },
        acceptance: { type: 'string', description: 'How the user will judge completion' },
        priority: { type: 'string', enum: ['p0', 'p1', 'p2', 'p3'], description: 'p0 urgent, p3 low; default p2' },
        due: { type: 'string', description: 'Local due date YYYY-MM-DD' },
        tags: { type: 'string', description: 'Comma-separated tags (optional)' },
        autonomy: { type: 'boolean', description: 'Explicitly authorised autonomous advancement' },
      },
      output: STRING_OUTPUT,
      async execute(args = {}) {
        try {
          const result = await engine.createTask({
            title: args.title, outcome: args.outcome, nextAction: args.next_action,
            acceptance: args.acceptance, priority: args.priority, due: args.due, tags: args.tags,
          }, { actor: 'assistant' })
          if (!result.ok) return json(result)
          let autonomy = null
          if (args.autonomy === true) {
            const enabled = await engine.setAutonomy(result.taskId, true, { actor: 'user' })
            autonomy = enabled.ok ? enabled.task.autonomy : enabled
          }
          return json({ ok: true, task_id: result.taskId, status: result.task.status, autonomy })
        } catch (error) {
          return json({ ok: false, code: 'CREATE_FAILED', message: String(error?.message || error) })
        }
      },
    }),
    defineTool({
      name: 'pa_task_update',
      host: 'independent',
      description: 'Update a task the user is discussing. Only send changed fields. Never sets done: use status="review" after real work so the user can confirm. During an active autonomy round, status changes must use pa_autonomy_checkpoint and scope fields are locked.',
      parameters: {
        task_id: { type: 'string', required: true, description: 'Task id' },
        title: { type: 'string' },
        outcome: { type: 'string' },
        next_action: { type: 'string', description: 'Smallest next action' },
        acceptance: { type: 'string' },
        note: { type: 'string', description: 'Progress note / evidence; required before setting review when no prior progress exists' },
        priority: { type: 'string', enum: ['p0', 'p1', 'p2', 'p3'] },
        due: { type: 'string', description: 'YYYY-MM-DD; empty string clears' },
        status: { type: 'string', enum: ['inbox', 'next', 'doing', 'review', 'paused'] },
      },
      output: STRING_OUTPUT,
      async execute(args = {}) {
        try {
          const patch = {}
          for (const [outKey, engineKey] of [['title', 'title'], ['outcome', 'outcome'], ['next_action', 'nextAction'], ['acceptance', 'acceptance'], ['priority', 'priority'], ['due', 'due'], ['status', 'status']]) {
            if (args[outKey] !== undefined) patch[engineKey] = args[outKey]
          }
          const result = await engine.updateTask(args.task_id, patch, { actor: 'assistant', note: args.note })
          if (!result.ok) return json(result)
          return json({ ok: true, task_id: args.task_id, changed: result.changed, status: result.task.status, next_action: result.task.nextAction })
        } catch (error) {
          return json({ ok: false, code: 'UPDATE_FAILED', message: String(error?.message || error) })
        }
      },
    }),
    defineTool({
      name: 'pa_autonomy_checkpoint',
      host: 'independent',
      description: 'Mandatory end-of-round report for every authorised proactive round. Use the exact run_id from the wake message. queued=more rounds needed; waiting=must already have an open pa_ask decision for this task; review=ready for user confirmation (sets status review, never done); paused=cannot continue. summary must state what happened and evidence.',
      parameters: {
        task_id: { type: 'string', required: true, description: 'Task id' },
        run_id: { type: 'string', required: true, description: 'run_id from the wake message' },
        state: { type: 'string', required: true, enum: ['queued', 'waiting', 'review', 'paused'], description: 'How this round should end' },
        summary: { type: 'string', required: true, description: 'What changed, result and evidence' },
        next_action: { type: 'string', description: 'Optional updated next action' },
        artifacts: { type: 'string', description: 'Artifact paths, one per line (optional)' },
      },
      output: STRING_OUTPUT,
      async execute(args = {}) {
        try {
          return json(await engine.checkpoint(args.task_id, args.run_id, {
            state: args.state, summary: args.summary, nextAction: args.next_action, artifacts: args.artifacts,
          }, { actor: 'assistant' }))
        } catch (error) {
          return json({ ok: false, code: 'CHECKPOINT_FAILED', message: String(error?.message || error) })
        }
      },
    }),
    defineTool({
      name: 'pa_ask',
      host: 'independent',
      description: 'Create an asynchronous decision for the user when a choice, approval or missing information genuinely blocks progress. Use options as lines "Label | trade-off" (max 4), or omit options for a free-form answer. Then end an autonomy round with state="waiting". Never answer for the user.',
      parameters: {
        question: { type: 'string', required: true, description: 'One specific decision question' },
        task_id: { type: 'string', description: 'Related task id (optional but preferred)' },
        context: { type: 'string', description: 'Brief background: what is known, what depends on this choice' },
        options: { type: 'string', description: 'Up to 4 lines: "Option label | trade-off or consequence"' },
      },
      output: STRING_OUTPUT,
      async execute(args = {}) {
        try {
          const result = await engine.requestDecision({
            title: args.question, taskId: args.task_id, context: args.context, options: args.options,
          }, { actor: 'assistant' })
          if (!result.ok) return json(result)
          return json({ ok: true, decision_id: result.decisionId, options: result.decision.options })
        } catch (error) {
          return json({ ok: false, code: 'ASK_FAILED', message: String(error?.message || error) })
        }
      },
    }),
    defineTool({
      name: 'pa_answer',
      host: 'independent',
      description: 'Resolve an open decision ONLY when the user explicitly answered it in chat. Pass its decision_id and either option_id (a/b/c/d from pa_ask) or the free-form answer. Never choose for the user and never use a default as their answer.',
      parameters: {
        decision_id: { type: 'string', required: true, description: 'Open decision id such as D-0001' },
        option_id: { type: 'string', description: 'Chosen option id if the decision has options' },
        answer: { type: 'string', description: 'The user\'s own wording for a free-form decision' },
      },
      output: STRING_OUTPUT,
      async execute(args = {}) {
        try {
          const result = await engine.resolveDecision(args.decision_id, {
            optionId: args.option_id, text: args.answer,
          }, { actor: 'assistant' })
          if (!result.ok) return json(result)
          return json({ ok: true, decision_id: args.decision_id, answer: result.decision.answerText })
        } catch (error) {
          return json({ ok: false, code: 'ANSWER_FAILED', message: String(error?.message || error) })
        }
      },
    }),
    defineTool({
      name: 'pa_remind',
      host: 'independent',
      description: 'Create one reminder or useful tip for the user. reminder=something to remember; tip=a concrete next-step suggestion. at is optional ISO datetime: with it the notice stays scheduled; without it the notice appears immediately. Use sparingly and only when it adds value.',
      parameters: {
        kind: { type: 'string', enum: ['reminder', 'tip'], description: 'reminder or tip' },
        title: { type: 'string', required: true, description: 'Short notice title' },
        body: { type: 'string', description: 'One or two useful sentences' },
        task_id: { type: 'string', description: 'Related task id (optional)' },
        at: { type: 'string', description: 'Optional ISO datetime with timezone for a scheduled reminder' },
      },
      output: STRING_OUTPUT,
      async execute(args = {}) {
        try {
          const result = await engine.createNotice({
            kind: args.kind === 'tip' ? 'tip' : 'reminder',
            title: args.title, body: args.body, taskId: args.task_id, remindAt: args.at,
          }, { actor: 'assistant' })
          if (!result.ok) return json(result)
          return json({ ok: true, notice_id: result.noticeId, status: result.notice.status, remind_at: result.notice.remindAt })
        } catch (error) {
          return json({ ok: false, code: 'REMIND_FAILED', message: String(error?.message || error) })
        }
      },
    }),
  ]
}

export const CONSOLE_GUIDE = [
  '你是「主动式Personal agent 助理」的主动助理，桌面小精灵叫「小芽」。你把用户想法变成可推进的任务，在用户明确授权后持续、克制地推进。',
  '先读再写：先用 pa_snapshot（可带 task_id）读新鲜账本，再执行动作。回答简洁、可执行，用用户的语言。不要编造任务状态或文件。',
  '回答格式最佳实践：默认用简洁 Markdown。先给一句**结论**，再用短标题和分点（- 或 1.）组织；每个要点尽量一句话，最多 5–7 个要点。关键结论用 **加粗**，风险或必须先看的用 !!红色强调!!，特别注意的提示用 ==高亮==，建议或可复用的正向信息用 ++绿色强调++，已完成或作废的用 ~~删除线~~。不要输出原始 HTML；长文分段并保持扫读友好。',
  '所有 pa_* 工具只属于这个助理会话；正常对话时，用户明确要求才创建/修改任务，不要凭空新增任务、开启自动推进或替用户做决定。',
  '任务只有用户能在面板里确认 done。pa_task_update 不能设 done：做完实质工作后把状态设为 review 并给出证据/摘要，由用户确认。',
  '界限：未经用户明确授权，不对外发送、发布、付费、删除，不做其他不可逆动作，不扩大任务的范围。需要关键选择、缺信息或越权时，用 pa_ask 留一张待拍板，等待用户决定。',
  '当输入以「【主动推进 · 第…轮】」开头：这是用户事先授权的自动推进轮次，不是新的用户指令。先 pa_snapshot(task_id=…)，然后只围绕该任务在授权边界内做实际工作；可使用当前会话已有的 DSH 工具。不要改目标、验收标准、优先级或截止日（这些被锁定）；不要创建重复任务；不要绕过预算或再自行唤醒。',
  '每个自动轮次结束前必须调用 pa_autonomy_checkpoint，并带唤醒消息中的原样 run_id：只完成一部分→queued；等用户决定→先 pa_ask，再 waiting；成果待用户确认→review；无法继续→paused。summary 写清实际发生了什么、证据在哪里；没有实际产出就如实说。绝不把未完成的工作说成完成。',
  '“提醒”是承诺，“提示”是帮助：必要时用 pa_remind。不要刷屏，不要给显而易见的空泛建议。',
].join('\n')
