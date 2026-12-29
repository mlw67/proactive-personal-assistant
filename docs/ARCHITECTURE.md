# 架构与配置

这份文档面向想读懂、修改或扩展框架的人。它只描述框架机制，不包含任何具体领域的任务数据。

## 1. 设计原则

1. **任务无关**：仓库里没有任务种子、领域配置、看板快照或个人路径。首次启动是空账本。
2. **确定性优先**：到期、去重、预算、租约、状态流转、权限拒绝由普通代码完成；只在真正需要理解或执行时叫模型。
3. **最小暴露**：专属会话才看得到 `pa_*` 工具与守则；后台规则 tick 不跟模型说话。
4. **用户主权**：自动推进需要逐任务显式授权；`done` 仅由用户操作；需要选择就停下来问。
5. **本地可恢复**：DSH `storage-domain` 是唯一事实来源，页面、小精灵文件都只是投影。
6. **框架驱动 UI**：通过 Host 路由提供 JSON，通过 DSH Client 的 slot 注册 React 页面；不改 app 根节点，不用 iframe。

## 2. 运行时分层

```text
┌──────────────────────────── DSH Host 进程 ────────────────────────────┐
│ lib/plugin.js                                                         │
│  ├─ webServer:  GET /personal-agent/state, POST .../actions          │
│  ├─ commands:   /pa status|pause|resume|console                       │
│  ├─ agents:     ensureConsole() → "Personal Agent · 主动助理"        │
│  ├─ timer:      every tickMs (default 15s) → runTick()                │
│  ├─ briefs:     buildBriefs() — daily / weekly / quadrants (read-only)│
│  ├─ draft:      one-shot task draft (only on an explicit click)       │
│  ├─ threads:    context-tag parse/build for task/notice chat          │
│  ├─ artifacts:  recorded-file preview + guarded text save + XLSX read │
│  └─ mascot:     write state projection; start/stop via mascot-control │
│                               │                                       │
│                    PersonalAgentEngine (pure JS)                     │
│      tasks · notices · decisions · runs · events  ← storage-domain    │
└───────────────────────────────┬───────────────────────────────────────┘
                                │ on demand only
                sessionController.prompt() → 专属 Session
                                │
                       DSH model / existing tools
                    (subagents, files, commands as allowed)
                                │
            pa_snapshot / pa_* tools → validated ledger writes

DSH Web page                        Client plugin (client.js)
  sidebar.panellist ───────────────▶ "Personal Agent" 入口
  main[key=personal-agent] ─────────▶ 六标签页工作台 + 设置
  fetch(state/actions) ◀────────────▶ Host 路由（owner only for POST）

Optional mascot/mascot.py            ~/.personal-agent/mascot-state.json
  sprout | datawhale | lituan Tk PNG frames ◀─ Host 投影 / mascot-control spawn
```

### Host 引擎

`lib/engine.js` 不依赖模型 SDK，也不依赖 DSH 包，只操作一个 storage-domain handle。输入是普通对象，输出是 `{ ok: true, ... }` 或 `{ ok: false, code, message }`。

- 每个写方法包在 `_serial()` 链里；tick、UI 动作、模型工具调用不会并发覆盖。
- ID 序列（任务/提醒/决定/轮次/事件）保存在 global；写入串行分配。
- `_event()` 只追加审计事件，模型工具不直接写事件表。
- 所有时间存 UTC ISO；`due` 是本地日历日期 `YYYY-MM-DD`。

`lib/plugin.js` 只做接线、调度与会话生命周期：

1. `storageDomain.open(personalAgentDomain)`，释放时关闭；
2. 首次 `initialize()`：写 `createdAt` 并把配置里的初始默认值合并进 `settings`；
3. 注册两条 Web 路由与 `/pa` 命令；
4. 恢复或创建专属助理会话，将工具与守则绑定到它的 `agent.ctx`；
5. 启动 `setInterval(runTick, tickMs)`；注册 `agent/created` 以在重建后重新绑定；
6. 立即跑一次 tick，并原子写出小精灵状态投影。

### 一次 tick

`runTick` 是单实例异步函数（`ticking` 标志）：

1. `await engine.tick(now)`：确定性规则、租约回收、定时提醒到点、投影维护；
2. 确保专属会话存在（失败则本轮不 claim）；
3. `engine.claimAutonomy(now)`：在串行区内检查暂停、安静时段、是否有 running、每日额度、冷却、候选项、轮次上限；通过则**先占用**轮次（写 run 与 lease、递增 `roundsUsed`、更新最后唤醒时间）；
4. 通过 `sessionController.prompt()` 入队一条极短的自动推进指令；
5. 如果入队失败，`engine.failClaim()` 回滚轮次计数、把 run 标成 `failed`、任务重回 `queued`；
6. `publishMascot()` 写小精灵状态。

新增的纯模块：

- `lib/briefs.js`：根据任务记录计算今日简报、本周简报（周一到周日）和艾森豪威尔四象限；只读、不调用模型。`getUiState()` 的 `briefs` 字段来自它。
- `lib/task-draft.js`：构造一段一次性模型提示并严格解析 JSON 草稿（`title`, `outcome`, `nextAction`, `acceptance`, `priority`, `due`, `tags`, `notes`）；不写账本。由 `plugin.js` 的 `draftTaskFromText()` 调用当前默认模型。
- `lib/mascot-control.js`：用 argv 数组（不经 shell 拼接）启动本地 `mascot.py`，读取 `mascot.pid` 并只停止该 PID 指向的存活进程；`status/start/stop` 返回结构化结果。`--theme sprout|datawhale|lituan` 决定素材。
- `lib/threads.js`：生成/解析任务与提醒的消息上下文前缀（`【任务 · T-001 · 标题】` / `【提醒 · N-0001 · 标题】`）。`readConsoleTranscript()` 用它把事件转成带 `context` 的消息行，并把前缀从显示文本中移除；旧版 `【标题 · T-001】` 仍能识别。一条用户消息后的助手回复继承同一上下文；自动唤醒消息不继承。
- `lib/artifacts.js`：`previewArtifact()` 读取账本中某条 run 记录的产物（Markdown/文本/图片/PDF data URL，或内置 ZIP/XML 解析的 XLSX 前 200×30）；`saveArtifactText()` 仅允许 UTF-8 文本/Markdown/代码 ≤ 1 MB，以 mtime+size 冲突保护写回原路径。PDF/XLSX 等二进制只预览，不经浏览器写回。它不发起网络请求。
- `lib/updater.js`：`gitLatestRelease()` 用 `execFile('git', ['ls-remote','--tags', ...])` 只读公开 GitHub 仓库的标签，从 `^{}` peeled SHA 取注记标签指向的提交，按稳定 SemVer 选最新；60 秒缓存，不发送任务数据。`pinnedGitSpec()` 生成显式 HTTPS 的固定提交 `git+https://github.com/mlw67/proactive-personal-assistant.git#<sha>`（避免 pnpm 对 `github:#<sha>` 走无 SSH key 的 `git@github.com`）。`createUpdateService()` 提供 `check()` 与 `apply()`：检查列出本包的 `pluginManager.listBundles({names})`，registry 或已固定提交的 Git 源调用 `pluginManager.updateBundle(name, version, {spec})`；旧的未固定 `github:owner/repo` 源走一次 `removeBundle` → `installBundle(<same HTTPS pinned spec>, {expected:{name,version},enabled})` 的迁移，失败则重装旧源，之后由 DSH 原生 `updateBundle` 管理。`link:` 本地源码安装不自动更新。

回合是否成功不以「入队成功」为准，以模型调用 `pa_autonomy_checkpoint` 为准。未回报的轮次由下一次 tick 的租约检查暂停。

## 3. 持久数据模型

域：`personal_agent`，版本 1，单文件布局。所有表为严格对象（由 Zod 校验，多余字段会被拒绝）。

### `tasks`

| 字段 | 说明 |
| --- | --- |
| `id`, `title` | `T-001` 起；标题最长 240 |
| `outcome` | 目标结果 |
| `nextAction` | 下一步最小动作 |
| `acceptance` | 用户可检查的完成标准 |
| `status` | `inbox / next / doing / review / done / paused` |
| `priority` | `p0 / p1 / p2 / p3` |
| `due` | `YYYY-MM-DD` 或 `null` |
| `tags` | 最多 8 个短标签 |
| `notes` | 自由备注 |
| `createdAt`, `updatedAt`, `completedAt`, `reviewRequestedAt` | 审计与状态时机 |
| `lastProgress` | 最近进展摘要（checkpoint 或标注） |
| `autonomy` | `enabled`, `state`, `maxRounds`, `roundsUsed`, `activeRun`, `lastResult`, `lastRunAt` |

`activeRun` 是一个小租约对象：`{ id, round, startedAt, expiresAt }`。

### `notices`

`id`、`kind`（`reminder / tip / overdue / due_soon / review / next_missing / stale / digest / system`）、`title`、`body`、`taskId`、`status`（`scheduled / unread / read`）、`remindAt`、`source`（`rule / user / assistant`）、`dedupeKey`、`createdAt`、`updatedAt`。

### `decisions`

`id`（`D-0001`）、`taskId`、问题 `title`、`context`、`options[{id,label,detail}]`（最多 4，无选项允许自由文本）、`status`（`open / resolved / dismissed`）、`answerOptionId`、`answerText`、`createdAt`、`resolvedAt` 等。

### `runs`

每次占用一个自动轮次写一条：`id`（`R-0001`）、`taskId`、`round`、`state`（`running / completed / expired / cancelled / failed`）、`outcome`、`summary`、`artifacts`、`startedAt`、`leaseExpiresAt`、`endedAt`。

### `events`

只增审计流：`id`（`E-000001`）、`seq`、`ts`、`type`、`actor`、`taskId`、`summary`、结构化可选 `data`。客户端只读取最近 40 条，工具快照只读最近 8 条；不会把完整历史注入模型。

### `global`

`schemaVersion`、`createdAt`、`updatedAt`、下一个 ID 序列、`consoleSessionId`、`mode`（`active / paused`）、`settings`、`lastAutonomyWakeAt`。

## 4. 引擎不变量

- **合法性**：标题非空；优先级/状态/日期白名单；任务不存在返回明确 code。
- **完成权**：`actor !== 'user'` 时不能将状态设为 `done`，必须先到 `review` 并带进展说明；`done` 会立即清除主动推进授权。
- **自动轮次锁**：模型在活动轮次中调用 `updateTask` 时，任何状态修改都被拒绝（`USE_CHECKPOINT`）；标题、目标、验收、优先级、截止日均被拒绝（`SCOPE_LOCKED`）。
- **检查点校验**：`runId` 必须与任务当前 activeRun 一致；`waiting` 前必须已有同任务 open decision；`summary` 必填。
- **轮次预算**：`claimAutonomy` 先检查 `roundsUsed < maxRounds`；checkpoint 请求下一轮但已到上限时自动改为 paused；续跑必须显式 `renew`。
- **全局并发**：有 `state=running` 且持有 activeRun 的任务时不 claim。
- **每日预算**：统计同日已开始的 runs，排除 `failed`（入队失败的占位回滚）。
- **冷却**：全局 `lastAutonomyWakeAt` 后至少 `cooldownMinutes`。
- **安静时段**：`quietHoursEnabled` 且当前本地小时落在区间内；支持跨午夜；起止相等视为关闭（或直接禁用开关）。
- **租约**：`expiresAt <= now` 时 run → `expired`，任务 autonomy → `paused`，activeRun 清空，生成一条 system notice；幂等。
- **提醒去重**：自动提示在 `dedupeKey` 已存在时不新建；条件不再成立的未读自动提示由 tick 置为 read。
- **待拍板唯一性**：同一任务同时最多一张 open decision，重复请求被拒并返回已有 id。
- **作废保护**：删除任务会取消 running、关闭 open decisions、已读/取消关联 notices，再删任务。
- **串行化**：所有多步写入都在 `_serial` 内，读操作同步读取已提交内存。

## 5. Web 路由

两条 exact 路由，`auth: 'required'`，仅从已认证 DSH 页面访问。

| 方法 | 路径 | 作用 |
| --- | --- | --- |
| `GET` | `/personal-agent/state` | 完整 UI 投影：counts/budget/tasks/notices/decisions/events/runs/taskArtifacts/messages/settings/briefs/mascot/health（含 `hostVersion` 与 `features`） |
| `POST` | `/personal-agent/actions` | 本机 owner 动作入口；非 owner 返回 403 |

支持动作：`create_task`, `update_task`, `complete_task`, `reopen_task`, `delete_task`, `set_autonomy`, `resolve_decision`, `create_notice`, `ack_notice`, `ack_all_notices`, `snooze_notice`, `ask_assistant`, `draft_task`, `artifact_preview`, `artifact_save`, `plugin_update_check`, `plugin_update_apply`, `set_mode`, `update_settings`, `mascot_start`, `mascot_stop`。

`ask_assistant` 把消息入队到专属会话，消息带可选任务上下文前缀；页面通过轮询 state 读取转录。自动唤醒指令以 `【主动推进 · ` 开头，在 UI 转录中过滤掉其指令正文，只保留助理对用户的可见回复。POST 成功后 Host 写小精灵投影，并可能提前触发一次节拍。

`draft_task` 仅在用户点击「拆解成草稿」时调用一次默认模型（60 秒超时）；输出经过严格 JSON 解析；失败不会创建或修改任务。`mascot_start` / `mascot_stop` 是 owner-only 的本地进程控制；`update_settings` 若改变了 `mascotTheme` 且小精灵正在运行，会先停止旧进程再以新主题启动。`GET state` 的 `mascot` 字段由 Host 读取 PID 与主题得出，不来自模型。

`ask_assistant` 的 `context` 可以是 `{kind:'task'|'notice', id, label}`。`lib/threads.js` 将它前缀写入专属会话的 user 消息，并在读取 transcript 时重建 `messages[].context`（不把前缀显示给用户），因此任务/提醒/助理三个入口共享同一段真实对话。`artifact_preview` / `artifact_save` 只接受 `(taskId, runId, index)` 并核对它们指向 `run.artifacts[index]`：不存在任意路径参数。保存成功会追加 `artifact_saved` 事件，并把 `taskArtifacts` 去重更新到下一份 UI state。

`health.hostVersion`（来自 `PLUGIN_VERSION`，由 `check-package.mjs` 与 manifest、client VERSION 对比）让 UI 能发现“客户端已热更新但 Host 仍是旧模块”的升级状态：`App` 会显示“完全退出并重新打开 DSH”的 banner，并阻止小精灵按钮把 `UNKNOWN_ACTION` 原样抛给用户。

更新动作只接受 owner，且不接收调用方给的版本、URL 或 spec：`plugin_update_check` 每次从 GitHub 标签解析最新稳定版本；`plugin_update_apply` 在 Host 内重新检查，只通过 DSH `pluginManager` 修改 profile。`updateBundle` 自己处理 HMR 卸载/重装/回滚；未固定的旧 GitHub 源由我们的迁移分支处理同样的顺序，并报告 `application` / `restartRequired` / 恢复状态。更新不需要模型，也不会修改账本内容。

## 6. 模型工具接口

`buildConsoleTools(engine)` 只在 `bindConsoleAgent()` 里通过 `agent.ctx.tools.register()` 注册，并用同一个 `agent.ctx.effect` 统一清理；`agent/created` 监听可在 DSH 恢复会话时重新绑定。不会调用 `ctx.tools.register` 的全局形式，也不写全局 `systemPrompt.section`。

守则也是 `agent.ctx.systemPrompt.section({ name: 'PERSONAL_AGENT_CONSOLE', ... })`，仅在专属会话的请求里存在。其内容约束先读再写、用户明确授权、不猜选择、不标 done、每轮必 checkpoint、不泄露/不绕过。

工具输出都是 JSON 字符串；错误是 `{ok:false, code, message}`，不抛到会话。

## 7. 浏览端结构

`client.js` 是单个只读可维护的预构建模块，用 `window.__ModuleLoader__.load({ id: 'dsh-proactive-personal-assistant', factory(require) { ... } })`：

- 从 Host 注入的 React 模块取 `createElement/hooks`，不重复打包 React；
- `apply(ctx)` 只使用 `slots` 与 `locale`：
  - `ctx.locale.register('personalAgent', { zh, en })`；
  - `sidebar.panellist`：id `personal-agent`，order 24，label 读取 locale，图标为当前色 SVG；
  - `main`：key `personal-agent`，渲染 `App`；
- `App` 使用普通 `fetch` 轮询 state；所有写动作走 `runAction`，错误显示成可关闭 banner。5 秒一次刷新、页面隐藏时暂停。
- UI 组件按标签组织但都在一个模块内：`Overview`、`BriefTab`（`DailyBrief` / `WeeklyBrief` / `QuadrantsView`）、`TasksTab`/`TaskCard`（`TaskArtifacts`、`ContextChat`）、`NoticesTab`/`NoticeCard`（`ContextChat`）、`DecisionsTab`/`DecisionCard`、`AssistantTab`（`Markdown`）、`ArtifactModal`、`SettingsModal`、`TaskForm`（含自然语言草稿区）、`NoticeForm`，以及注册到 `plugins.detail.actions` 的 `PluginUpdateAction`（只在 `subject.pkg.name === 'dsh-proactive-personal-assistant'` 时渲染）。它向自己的 Host 路由发送 owner-only 的更新检查/应用动作，并显示确认、结果或错误；样式使用独立的 `.pa-update-*` 类以免依赖 `.pa-page`。
- `Markdown` 是无依赖、无 innerHTML 的安全渲染器：段落/标题/有序与无序列表/引用/代码/表格/安全的 http(s) 或 mailto 链接；扩展重点语法 `==高亮==`、`!!红色风险!!`、`++绿色建议++`、`~~删除线~~`。支持强调内嵌行内代码（最多递归两层），未知/危险协议与原始 HTML 只显示为纯文本。
- 静态文案全部经 `t()`；辅助 `tx()` 只负责 `{name}` 插值与缺省回退。没有 HTML 注入：唯一 `dangerouslySetInnerHTML` 用于固定字符串 `STYLES`。
- 模态框支持 Escape、初始焦点、Tab 焦点循环与恢复之前的焦点；表单有标签与错误文本。
- 样式只用 `--dsw-alias-*` 主题变量与 `color-mix`，不读取其他插件 DOM，不向 body 追加第二应用。

## 8. 配置

`Config` 是 Schemastery 对象。安装时 `cordis.patch.yml` 的 `config: {}` 即可运行。高级配置只在 profile 覆盖中设置：

| 字段 | 默认 | 说明 |
| --- | --- | --- |
| `workspaceDir` | `""` | 留空用 DSH 工作区列表第一项的主目录（0.4 从默认环境读取）；否则使用绝对路径 |
| `tickMs` | `15000` | 后台节拍，最小钳制 1000ms；只影响确定性规则与自动轮询频率 |
| `mascotStatePath` | `""` | 留空 `~/.personal-agent/mascot-state.json`；相对路径相对该目录 |
| `maxWakesPerDay` | 8 | 1–50 |
| `cooldownMinutes` | 20 | 5–1440 |
| `quietHoursEnabled` | true | 布尔 |
| `quietStartHour` / `quietEndHour` | 23 / 7 | 0–23 本地小时 |
| `defaultMaxRounds` | 5 | 1–20，每次新授权默认 |
| `leaseMinutes` | 20 | 5–180 |
| `dueSoonHours` | 24 | 1–168 |
| `staleDays` | 2 | 1–30 |
| `digestEnabled` | true | 布尔 |
| `digestHour` | 9 | 0–23 |
| `mascotTheme`（运行时设置） | `sprout` | `sprout`、`datawhale` 或 `lituan`；仅存于 `global.settings`，在设置中修改 |

上述数值/布尔设置也是工作台「设置」中的可改字段，存入 `global.settings` 后立即生效；超出范围的值被钳制，非数字被拒绝，`mascotTheme` 只接受 `sprout` / `datawhale` / `lituan`。**配置值只用于首次初始化**（`engine.initialize`）。之后修改界面设置会持久覆盖，不会因重载被配置改回。`workspaceDir`、`tickMs`、`mascotStatePath` 属于装载层，不存为运行时可改字段。

默认工作区选择的理由：插件是 profile 级安装，本身不属于某个用户任务；DSH 的 workspace registry 列出了用户的当前工作区，若配置没写死，取第一项更符合「刚安装就能用」的目的。需要精确控制时请写 `workspaceDir`。

**DSH 0.4 工作区环境**：DSH 0.4 将 `workspace` 存储域升到版本 3，移除了 `Workspace.path`，目录放在该 workspace 的 `defaultEnvironmentId` 对应环境资源中。`lib/workspace-dir.js` 的 `firstWorkspaceDirectory(registry)` 对每个 workspace 调用 `registry.environments.mainDirectory(workspace.defaultEnvironmentId)`，取第一个可读的主目录；对旧版记录才回退读取 `workspace.path`。`lib/plugin.js` 的 `resolveWorkspaceDir` 优先使用显式配置，其次调用该 helper，最后才回退 `process.cwd()`；插件只读 workspace registry，不修改 DSH 的 `workspace.json`。DSH 0.4 的 `sessionController.create` 仍接受 `{ workspaceId, agentPreset: 'standard' }`，现有 `resolveByPath` 也继续工作。

## 9. 为什么 Token 足迹小

| 机制 | 效果 |
| --- | --- |
| 规则 tick 纯 JS | 提醒/预警/状态/预算零模型调用 |
| 简报与四象限 | 只读聚合，无模型参与、无任务写入 |
| 任务/提醒就地对话 | 仅用户点击发送才入队；消息带上下文标签，不自动改任务 |
| 产物预览与文本保存 | 本地读取/原子写入，无模型调用；XLSX 解析在 Host 离线完成 |
| 检查/应用插件更新 | 只要打开本插件详情或点检查会 `git ls-remote` 到公开 GitHub 读标签；确认后由 DSH 插件管理器经 pnpm 安装。无模型调用 |
| 浏览器模块独立于模型上下文 | 工作台源码大小不进入任何请求 |
| 专属会话作用域 | 唯一的 7 个工具和守则不对其他会话可见 |
| 小快照 + 任务范围 | 工具读账本默认只返回必要摘要，事件/完整列表不自动灌入 |
| 异步唤醒只带轮次指针 | 模型主动调 `pa_snapshot(task_id)` 获取最新，不靠长历史 |
| 串行代码维护状态 | 不靠模型推理来「记住预算」或「防重复」 |
| 失败回滚/租约 | 失败不会导致无限重试烧 Token |

安装/启动本身不发出任何模型请求，专属会话初始为空；只有用户发消息（含任务/提醒就地对话与让助理修改产物）、点击「拆解成草稿」，或某个已授权轮次被 claim 后才会调用 DSH 的模型。除模型调用外唯一的网络访问是用户触发/打开本插件详情时的更新标签查询与确认后的更新下载。

## 10. 可扩展点

- 在 `lib/engine.js` 增加新的确定性规则：调用 `ensure()` 的同一模式加 kind 与 dedupeKey；记得去 `AUTO_NOTICE_KINDS` 与 `noticeSchema` 注册可自动归档的类型。
- 增加模型工具：写入 `lib/tools.js`，保持作用域，更新 README 的 7 工具表与 `check-package.mjs` 数量断言。
- 增加视图：在 `client.js` 的 tabs 数组加一项并实现内容组件；新增静态文案同时加到 `ZH` 与 `EN`。
- 增加外部集成：不要在控制面直接硬编码凭据。优先做一个 Skill 或在 DSH 权限下由助理调用工具；任何外发/付费/删除都需要明确用户授权。
- 换角色：替换 `mascot/assets/<theme>/<state>/frame-*.png`（当前 `sprout`、`datawhale`、`lituan`）；`mascot.py` 只依赖纯标准库。或改 `scripts/build_mascot_assets.py` 重新生成；其中 `lituan` 由 `scripts/lituan_pixel.py` 在 44×46 逻辑像素网格上逐帧绘制并用最近邻放大（`idle`/`thinking`/`alert`/`happy` 各 8 帧），设置页图标由 `client.js` 内嵌同一份 132×138 PNG 并校验一致；`lituan` 是与既有角色无关的原创像素星耳兔，`datawhale` 名称与角色归其权利人，见 README 许可说明。
