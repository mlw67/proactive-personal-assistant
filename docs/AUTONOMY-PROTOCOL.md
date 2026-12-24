# 主动推进协议与状态机

这是控制面、模型工具和用户界面共同遵守的协议。目标不是让模型「尽量自觉」，而是让超出授权、超出预算或没有回报的动作在账本层被拒绝或停下。

## 1. 授权单位是任务，不是全局

新建任务默认 `autonomy.enabled=false, state=off`。即便全局模式为 `active`，它也只会得到确定性提醒，不会自动消耗模型额度。

用户在任务详情里点「交给助理推进」时才调用 `setAutonomy(taskId, true, { maxRounds, renew? })`：

- 首次授权：`enabled=true`，`maxRounds` 取面板默认值（默认 5，可传 1–50），`roundsUsed=0`，`state=queued`；若任务已有 open decision，则直接 `waiting`。
- 暂停后再点继续（`paused`，且 `roundsUsed < maxRounds`，未要求 renew）：`state=queued`，不改目标/验收。
- 额度用完：必须 `renew=true` 才会把 `roundsUsed` 清零成新的一组授权；普通继续会得到 `RENEW_REQUIRED`。
- 停止：`enabled=false, state=off`，若有活动轮次则其 run 标记 `cancelled`，清空 `activeRun`。
- `review` 中的任务不能再次「开始」；用户先确认完成或打回重做。
- `done` 任务不能授权主动推进。
- 在 `inbox/next/doing/paused` 授权都可能；`paused` 任务会被恢复为 `doing`。首个真正开始的轮次也会把 `inbox/next` 推成 `doing`。

## 2. 自动推进的全局闸门

每个节拍按以下顺序判断是否可 `claim`：

1. `global.mode == 'active'`（不是 `paused`）；
2. 当前本地时间不在安静时段（启用时）；
3. 没有另一个任务的 `state=running` 且持有 activeRun；
4. 当天开始的、非 `failed` 的 runs 数量小于 `maxWakesPerDay`；
5. 距 `lastAutonomyWakeAt` 已满 `cooldownMinutes`；
6. 候选项：`enabled=true && state=queued && activeRun=null`，任务状态为 `inbox/next/doing`，且没有同任务 open decision；
7. 按任务列表顺序取第一个未达到 `roundsUsed >= maxRounds` 的候选；达到的会改成 `paused`。

任一闸门不满足时**不写事件、不叫模型**。这些是正常的安静跳过，不是错误。

`claim` 在一个串行事务里：

- 新建 run：`state=running`，`round = roundsUsed + 1`，`startedAt=now`，`leaseExpiresAt=now + leaseMinutes`；
- 任务：`roundsUsed=round`，`autonomy.state=running`，`activeRun={id,round,startedAt,expiresAt}`，必要时 `status=doing`，更新 `updatedAt`；
- 写 `global.lastAutonomyWakeAt=now`；
- 追加 `round_started` 事件；
- 返回 `{ task, run }` 给 Host 组装唤醒指令。

如果 `sessionController.prompt()` 失败：`failClaim()` 把 run 置 `failed`、`roundsUsed-1`、清空 activeRun、在仍启用且状态允许时回 `queued`，追加 `round_wake_failed`。失败的 run 不计每日预算。

## 3. 自动唤醒指令的形态

Host 以 `【主动推进 · 第 round/maxRounds 轮】<任务标题>` 开头，携带：

- `run_id`（必须原样回传）；
- 任务 ID、目标结果、下一步、验收标准、截止日、优先级；
- 当前默认工作区；
- 这是已授权自动轮次而非新用户消息的说明；
- 在授权内完成实际工作、先 `pa_snapshot(task_id)`、产物写在 workspace 的提示；
- 硬边界摘要与必须用 `pa_autonomy_checkpoint` 收尾的要求。

不携带历史对话、整个事件表、其他任务或其他用户信息。`readConsoleTranscript()` 过滤以该前缀开头的指令，工作台只展示助理给用户的回复。

## 4. 模型在活动轮次中的硬限制

由 `engine.updateTask` 在 `options.actor !== 'user' && task.autonomy.activeRun` 时执行：

- 任何 `status` 修改 → `USE_CHECKPOINT`；
- 任何 `title/outcome/acceptance/priority/due` 修改 → `SCOPE_LOCKED`；
- 仍可更新 `nextAction`、`notes`（供轮内细化），但真正结束必须靠 checkpoint。

其他限制：

- `pa_task_update` 在非活动轮次对话中也不能设 `done` → `DONE_REQUIRES_USER`；需要设 `review` 时若无前序 `lastProgress`，必须带 `note`，否则 `SUMMARY_REQUIRED`。
- 自动轮次内的工作总结必须非空、最多 4000 字符；产物路径会规整为数组，最多 20 条。
- 工作台「生成产物」只展示这些已记录的 `run.artifacts`，并用 `(taskId, runId, index)` 重新核对；没有任意文件路径接口。文本/Markdown 可直接在面板中改并保存（≤1 MB，mtime+size 冲突保护，产生 `artifact_saved` 事件）；XLSX 只读预览或由助理在工作区修改；这些用户界面操作不会改变 checkpoint、轮次或状态机。
- `waiting` 前必须有同任务 open decision，否则 `DECISION_REQUIRED`。
- 若请求 `queued` 但 `roundsUsed >= maxRounds`，checkpoint 会把最终状态落为 `paused`。
- 所有 `activeRun` 校验都核对任务与 run 的关联及“当前活动轮次”身份；过期/取消/完成后再回报返回 `RUN_NOT_ACTIVE` 或 `RUN_NOT_FOUND`。

这些是**账本层硬限制**。文件读写的范围、命令、网络、子代理等仍由 DSH 的权限、沙箱、审批控制；激活自动化不代表绕过 DSH。

## 5. 状态与含义

任务自身的 `status` 与 `autonomy.state` 是两条相关但不同的轴：

| 任务 status | 含义 |
| --- | --- |
| `inbox` | 先记下，未承诺 |
| `next` | 已决定要做，尚未开始 |
| `doing` | 正在推进（人或助理） |
| `review` | 结果已交回，待用户确认 |
| `done` | 用户已确认完成；自动推进被关闭 |
| `paused` | 用户把整个任务暂存 |

| auth state | `enabled` | 含义 / 下一事件 |
| --- | --- | --- |
| `off` | false | 未授权或已停止 |
| `queued` | true | 等下一个满足全部闸门的节拍 → `running` |
| `running` | true | 当前有 activeRun → checkpoint 或租约过期；用户停止 → `off` |
| `waiting` | true | 已有待拍板，用户在面板/聊天明确回答 → `queued`（无剩余额度则 `paused`） |
| `review` | true | 任务 `status=review`；用户确认完成 → `off + done`；用户打回 → `doing` + `queued`（额度够时） |
| `paused` | true | 无法继续/额度用完/租约超时/用户暂停；用户续跑 → `queued`，或 `renew` 重授权，或停止 → `off` |

### 用户操作对状态的影响

- **确认完成**（`complete_task` / 人把 status 改 `done`）：取消活动 run，`autonomy.enabled=false,state=off,activeRun=null`，任务 `done`。
- **打回重做**（`reopen_task` / status→doing）：清 `completedAt`，若原来 `review` 且仍启用、剩余额度足够则 `autonomy.state=queued`，否则 `paused`；下一 tick 才可能开始新轮。
- **把任务改为 paused**：取消活动 run，autonomy 若启用则 `paused`。
- **改为 inbox/next**：若只是编辑状态且无活动 run，保留已有授权队列；若取消了活动 run，则置 `paused`，需再明确继续。
- **删除任务**：活动 run 取消；同任务 open decisions → `dismissed`；未读/已排程提醒 → `read`；任务记录删除。审计事件保留标题与 ID。
- **解决待拍板**：仅当任务仍启用、`autonomy.state=waiting`、无 activeRun 且不是 `done/paused` 时，转为 `queued` 或额度不足时 `paused`。否则只记决策结果，不改任务状态。
- **停止全部模式** `/pa pause` 或顶部暂停按钮：`mode=paused`，不取消正在跑的轮次（模型仍可 checkpoint）；不再 claim 新轮。恢复 `mode=active` 后符合条件的队列继续。

## 6. 正常与异常收尾

### 正常

`checkpoint(taskId, runId, { state, summary, nextAction?, artifacts? })`：

1. 在串行区验证任务/run/活动轮次/state/摘要，以及 `waiting` 的待拍板先决条件；
2. 把当前 run 置 `completed`，写 `outcome`、`summary`、`artifacts`、`endedAt`；
3. 任务清空 `activeRun`，更新 `lastResult`、`lastProgress`、`lastRunAt`、`updatedAt`；
4. 应用任务状态：`review → status=review + reviewRequestedAt=now`；其他状态保持任务当前 doing/inbox/next；
5. 若最终 state 为 `queued` 但轮次额度已用完，实际落 `paused`；
6. 写 `round_completed` 事件，返回实际最终 state、round、maxRounds、summary。

### 租约超时

下一次 `engine.tick(now)`：

- `autonomy.state === 'running' && activeRun && expiresAt <= now`；
- run → `expired`（summary 说明未回报）；
- 任务 → `autonomy.state=paused`，`activeRun=null`，`lastResult` 写「上一轮在租约内没有回报，已自动暂停」；
- 新建一条 `kind='system'` 的未读 notice（dedupe 含 run id，保证一次过期只出现一次）；
- `round_expired` 事件。

以后同一轮迟到的 checkpoint 会被 `RUN_NOT_ACTIVE` 拒绝，旧结果不会覆盖新状态。

### 唤醒失败

见第 2 节 `failClaim`。如果连续失败，因为 `lastAutonomyWakeAt` 在 prompt 前已写入，下一次 claim 仍会受冷却限制，不会同一节拍疯狂重试。

### 卡住的任务

同一任务可以每次只做一部分并 checkpoint `queued`，直到轮次上限；每次开始前仍要经过每日额度、冷却、全局串行检查。用户可随时停止或重新授权。系统没有模型自触发链：模型工具不能写预算、不能直接再次唤醒自己，只能请求下一次节拍按规则选它；`pa_ask` 只能创建给用户的待拍板，不能创建自动唤醒票据。

## 7. 与提醒/提示/待拍板的交互

- 在 `waiting` 状态下，任务的待拍板由 `pa_ask` 创建。`pa_ask` 遇到同任务已 open 的决策会拒绝并返回已有 id。
- 助理在用户直接交流时也可以创建待拍板；若任务已启用且 `queued` 且无活动 run，会转 `waiting`，避免在有未决问题时开始新一轮。
- `resolveDecision` 保留历史：`status=resolved`、所选项 id 和文字、`answerText`、`resolvedAt`。有选项时必须匹配给定 id/label；无选项时必须非空文本。
- 租约超时的 system notice 和其它规则提示共用同一数据模型，来源为 `rule`；人工/助理创建的是 `reminder` 或 `tip`。
- 每日聚焦只在 `digestEnabled` 且当前小时 ≥ `digestHour`、存在非 done/paused 任务时生成；同一天只一次（`digest:YYYY-MM-DD`）。它只是提示，不改变任务状态。

## 8. 对话中的工具使用守则（完整语义）

`CONSOLE_GUIDE` 要求：

1. 先读后写：任何修改前调用 `pa_snapshot`（最好带 task_id）。
2. 只执行用户明确要求：不擅自建任务、改账本、开启自动推进或替用户回答。
3. 不虚报：回答不自造状态或文件；未完成不说完成。
4. `review` 是完成前的最后一步；`done` 只能用户确认。
5. 涉及对外发送、发布、付费、删除、不可逆或扩范围：先问用户，用 `pa_ask` 留待拍板；未经明确授权不做。
6. 自动轮次：按第 3 节提示执行，不修改锁定字段、不重复建任务、不绕过预算；每个轮次结束必须 checkpoint，说清实际做了什么、结果与证据。
7. 提醒要克制，建议要具体。不要输出空泛的「加油」或显而易见的话。

守则是给模型的行为约束；真正的完整性仍依赖第 4 节的代码拒绝、DSH 的权限和你对授权的管理。

## 9. 最小演练流程（不含领域内容）

1. 创建一个任务，填标题、下一步、验收标准，保持主动推进关闭。
2. 在任务里点「交给助理推进」，授权 1 轮。
3. 等节拍开始，或等 `/pa` 状态中出现 running；如果处于安静时段/额度用尽，面板会显示暂停或等待下一轮。
4. 助理工作后应到 `待你确认`，并填写 lastProgress；如果它需要选择，会到 `待你拍板` 并暂停。
5. 尝试「打回重做」：队列重新开始（需额度与冷却允许）。尝试「确认完成」：授权关闭，任务不再自动唤醒。
6. 在设置里把每日上限临时降为 1，验证第二日额度/次日才可继续；把所有设置恢复。
