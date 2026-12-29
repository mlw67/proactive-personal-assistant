# 开发、测试与集成验证

## 1. 本地测试（不需要安装依赖）

仓库运行时零构建；普通 Node（建议 22+）即可跑纯逻辑测试：

```bash
npm test
npm run check
```

- `tests/engine.test.mjs`：任务生命周期、输入校验、规则去重、自动归档、定时提醒、snooze/read、主动推进状态机、预算/冷却/安静时段、租约超时、入队失败回滚、重启恢复、待拍板、工具小快照。
- `tests/briefs.test.mjs`：今日/本周/四象限的排序、计数、周范围、不修改任务、不把已暂停/已完成放入四象限、空账本。
- `tests/task-draft.test.mjs`：自然语言提示词、代码块 JSON 解析、无效/缺失字段归一化、稳定错误码。
- `tests/mascot-control.test.mjs`：路径解析、Windows/非 Windows Python 候选、存活检查、主题校验，以及不真正启动 GUI 的状态测试。
- `tests/threads.test.mjs`：任务/提醒上下文前缀的生成与解析、标题含 ` · `、旧版任务前缀与普通聊天消息兼容。
- `tests/artifacts.test.mjs`：用真实 XLSX fixture 测试多工作表、日期/布尔/换行单元格解析；PDF 只读 data URL 预览；文本预览/保存/冲突保护、二进制不可直接编辑、缺失文件与路径解析。
- `tests/updater.test.mjs`：稳定 SemVer 比较与注记标签 `^{}` peeled 提交选择；GitHub 源识别；更新检查缓存、可用/本地链接/管理器缺失状态；原生 `updateBundle` 对 Git / registry 的调用、旧未固定源移除→固定提交安装及失败恢复；失败诊断、restart-required 与网络错误结构。
- `tests/workspace-dir.test.mjs`：DSH 0.4 的 Workspace 没有 `path` 时，从 `workspaceRegistry.environments.mainDirectory(defaultEnvironmentId)` 读取主目录；覆盖跳过不可读环境、旧 `workspace.path` 回退、缺失/抛错 registry。
- `tests/client.test.mjs`：用假的 React 与模块加载器执行浏览器入口，确认 id 与包名一致、注入 sidebar/main/plugin-detail 三个 slot、词典有 `zh`/`en`、静态与动态文案键在两种语言都存在；并用假 React 树检查 Markdown 的加粗、删除线、高亮、红绿强调、列表、表格、安全链接、拒绝危险协议与原始 HTML 不注入。它不声称已完成真实浏览器渲染。
- `scripts/check-package.mjs`：manifest、版本一致、许可证/源码头、导出、bundle patch、包文件覆盖、locale、详情图/图标尺寸与静态约束、`sprout`/`datawhale`/`lituan` 各 4×8 帧、Lituan 像素生成器 NEAREST 约束、设置页内嵌图标与文件字节一致、非标准库依赖、无原项目领域内容。

Node 内置的 `node:test` 不提供浏览器 DOM；渲染层的实际外观与交互需要在已安装的 DSH 桌面/Web 环境中验收（见第 3 节）。

## 2. 开发时的依赖与边界

运行时在 DSH 的 profile 环境里解析这些 peers（DSH 0.4.0-rc.1 自带）：

- `@deepseek-ai/dsh-storage-domain`
- `@deepseek-ai/dsh-tools`
- `@deepseek-ai/schemastery`
- `zod` 4.6.6

`engines.dsh` 声明 `^0.4.0-rc.1`，peerDependencies 声明 `dsh-storage-domain` / `dsh-tools` `^0.4.0-rc.1`、`schemastery` `~3.21.0`。从 0.3.x 升级时已按 DSH `v0.4.0-alpha.1/workspace-environment` 指南将 `Workspace.path` 改为默认环境主目录；`v0.3.0-rc.4`、`v0.4.0-alpha.2`、`v0.4.0-alpha.3` 的其他指南项（agent factory、timer、tool registry selector、workspace client environments、LLM type map）不涉及本插件实际使用的服务面；`ctx.agents.get`、`ctx.sessionController`、`ctx.systemPrompt.section`、`ctx.get('sessionQuery').readSurface`、`ctx.get('pluginManager')` 已按 0.4.0-rc.1 运行时契约实测。

`package.json` 声明 peers，不打包 DSH 本体，也不复制 React。普通 Node 从仓库根直接 `import('./lib/schema.js')` 找不到这些包是正常的：Host loader 会在 DSH 运行时解析。想本地跑 schema/工具构建检查，可以在仓库下建一次性的 `node_modules` 测试桩或让测试环境提供这些包；**不要把这些桩提交，也不要让它们覆盖用户 profile 中的真实依赖**。仓库的 `.gitignore` 忽略 `node_modules/`。

`lib/engine.js`、常量、时间模块和测试不依赖任何第三方包，可独立运行。

## 3. 装入 DSH 后应该验证什么

以下为人工/集成验收清单；结果应真实观察，不只看日志或进程存在。

### 装载

- [ ] 在 DSH 0.4.0-rc.1 的 **Plugins → Add plugin** 选择仓库根；插件管理器显示 `主动式Personal agent 助理` / `Proactive personal agent assistant`、正确描述、图标与详情图（中英分别检查）。
- [ ] 升级兼容：从 0.3.x 迁移后的 workspace registry（版本 3、只有 `defaultEnvironmentId` 和 `environments`，没有 `workspace.path`）下，日志 `[personal-agent] ready; workspace=...` 必须等于第一项工作区的默认环境主目录；若显式配置 `workspaceDir` 则以其为准。旧版 `v1.3.5` 的 `engines.dsh: ^0.3.0-rc.4` 在 0.4.0-rc.1 被拒后，安装 `v1.4.0` 可重新装载。
- [ ] 插件行启用；`personal-agent` 没有加载错误；存储域 `personal_agent` 打开。
- [ ] 左侧栏出现 **Personal Agent**；`sidebar.panellist` id 与 `main` key 都是 `personal-agent`。
- [ ] 新会话 `Personal Agent · 主动助理` 出现，初始为空；其他会话的工具列表不包含 `pa_*`。

### 空状态与创建

- [ ] 打开总览看到空白欢迎，不预置任何任务/领域/示例记录。
- [ ] 新建空标题被拦；合法任务 `T-001` 创建后出现在总览/任务。刷新/重启 DSH 后仍在。
- [ ] 关闭主动推进的任务不触发自动模型轮次；创建提醒/到点/已读/snooze 状态正确。
- [ ] 「新建任务」顶部有「一句话拆解成任务」：点击一次只填草稿、不自动创建；检查字段回填与缺项提示；模型不可用时出现错误且没有创建任务。
- [ ] 简报页的今日、本周、四象限三个视图可切换；数字与任务详情一致；暂停/已完成不进入四象限；简报不会改写任务或调用模型。
- [ ] 展开任务看到「生成产物」与「和助理说这件事」；发送后消息有任务上下文标签，刷新/切到提醒后仍在；不发送不会调用模型。
- [ ] 每条提醒的「和助理聊聊」可展开，发送后 `messages[].context.kind === 'notice'` 且与任务消息在同一专属会话；`GET state` 不显示原始上下文前缀。
- [ ] 任务详情依次打开文本/Markdown/图片/XLSX 产物：Markdown 应显示加粗、删除线、==高亮==、!!红色!!、++绿色++、列表和表格；图片可显示；XLSX 可切工作表看表格。缺失的产物给出明确错误而非崩溃。
- [ ] PDF 产物在预览模态内由浏览器内置查看器显示；折叠的任务行显示「N 个产物」角标；PDF/XLSX 可通过「发给助理」请求修改，文本/Markdown/代码可直接修改保存。
- [ ] 对文本/Markdown 产物直接修改并保存：原路径文件内容更新、`artifact_saved` 事件出现；伪造旧 mtime/size 保存被拒绝为 `ARTIFACT_CONFLICT`；`artifact_preview` 传入不在 run.artifacts 的 task/run/index 返回 `ARTIFACT_NOT_FOUND`。
- [ ] XLSX/二进制在「让助理修改这份产物」输入要求并发送：切到助理标签，消息含产物路径与任务上下文，不直接覆盖文件。
- [ ] 助理回复中有 Markdown 时按格式渲染（不需要第三方库），原始 `<img ...>` 不会变成 DOM。
- [ ] 升级检验：UI 版本与 Host 的 `health.hostVersion` 不一致时展示「完全退出并重新打开 DSH」提示；旧 Host 下点击启动小精灵不再显示原始 `UNKNOWN_ACTION` 文案。重启 DSH 后版本一致且提示消失。
- [ ] 打开 **插件（Plugins）→ 已安装 → 主动式 Personal agent 助理** 详情：右上出现「检查更新」/「更新到 vX」；有新版时确认框显示当前/目标版本与更新说明链接；确认后由 DSH 插件管理器更新，随后显示成功或需重启提示。更新后检查 profile 依赖固定到完整提交（或 registry/原生路径）、`listBundles` 显示新版本，`settings` 显示 Host 版本一致。
- [ ] 本地 `link:` 安装打开详情会显示不能一键更新；更新检查断网时只显示检查失败，任务/提醒/产物仍可用且没有数据被改动。

### 有界主动推进

- [ ] 打开任务 →「交给助理推进」；如不在安静时段且额度可用，约一个节拍内 `state=running`，任务显示轮次；自动唤醒不应把原文指令显示在聊天面板。
- [ ] 一轮结束后必须看到 checkpoint 结果；`review` 任务只有你在界面点「确认完成」才 `done`。
- [ ] `waiting` 只有在面板/聊天里有待拍板；回答后下个允许的节拍继续。
- [ ] 把额定轮次用完再继续 → 需要重新授权；「停止主动推进」后不再出现新轮；重启后状态保持。
- [ ] 在设置中临时调低每日上限/设置当前时间落入安静时段验证不 claim；测试后恢复。
- [ ] 顶部「启动小精灵 / 关闭小精灵」可控制进程（状态与按钮同步）；设置里切换小芽 / Datawhale 专属小精灵，运行中保存会自动重启到新主题。

### 小精灵（Windows 完整检查）

- [ ] 运行 `mascot/start.cmd`：右下角出现小芽，无控制台窗口；无待处理时 `idle`。
- [ ] 新建未读提醒/待拍板：气泡出现，数量正确；鼠标进入变思考，离开恢复。
- [ ] 右键菜单三项可用；左键单击短暂开心并把 DSH 主窗口带到前台（含最小化恢复）。
- [ ] 拖动后位置保存；`mascot/stop.cmd` 或退出菜单能干净结束；`start.cmd` 单实例（再次启动不产生两个）。
- [ ] 从插件内启动 `datawhale` 主题时显示蓝色小鲸而不是小芽；手动 `start.cmd --theme datawhale` 同样有效；未指定时继承状态文件 `theme`。
- [ ] 设置中可选择原创像素精灵「栗团」；启动后显示蜜杏色像素长耳兔（草莓耳尖、薄荷星发夹、奶油肚皮、圆绒尾），检查硬边像素块而非模糊矢量；`idle/thinking/alert/happy` 的呼吸眨眼、单耳歪头、瞪眼感叹号、弹跳星屑正常；手动 `--theme lituan` 同样有效。
- [ ] 不连续运行时，约 3 分钟未更新状态会当作离线回到 `idle`；重启 DSH 或写回新状态后恢复。

### 无外部副作用

- [ ] 断网或阻止插件外连，DSH 本地工作台、规则提示、任务操作仍正常。
- [ ] 插件不发送任何遥测；仅允许的模型调用发生在用户发消息或 claim 成功后。
- [ ] 插件自身不读取其他项目、不访问原开发者的绝对路径。确认 `cordis.patch.yml` 无机器路径。

## 4. 验证边界与限制

- 真实浏览器的视觉/交互、DSH 插件管理器的渲染和模型生成效果**不能由纯 Node 测试证明**；需要在目标 DSH 版本中实际走一遍上面的清单。
- DSH 为预发布快速迭代期。升级 DSH 后首先确认：`storageDomain`、`sessionController.prompt/resolveAgent/create/rename`、`agentPresets`、`webServer.register({kind:'exact'})`、Client `slots.inject/register` 与 locale 注册 API 是否仍兼容。字段或服务重命名时，只需改 `lib/plugin.js` 接线与 `client.js` 注册，不必动引擎。
- `package.json` 的 `engines.dsh` 是声明，不替代真实回归。新版本尚未验证前请不要宣称支持。

## 5. 重新生成小精灵素材（仅开发）

Paid/第三方素材为零；帧由原始几何绘制：

```bash
python -m pip install pillow   # 仅重新生成素材时需要
python scripts/build_mascot_assets.py
```

这会覆盖 `mascot/assets/<theme>/{idle,thinking,alert,happy}/frame-*.png`、各主题 `icon.png`、`docs/mascot-preview.png`、`docs/mascot-preview-datawhale.png` 与 `docs/mascot-preview-lituan.png`（当前 theme：`sprout`、`datawhale`、`lituan`）。其中 `lituan` 由 `scripts/lituan_pixel.py` 使用 44×46 逻辑网格、最近邻放大到 176×184（图标为最近邻 3× 的 132×138），重新生成后需同步 `client.js` 中 `LITUAN_ICON_DATA`（`npm run check` 会校验）。运行时 `mascot/mascot.py` 不导入 Pillow；不要把它改成依赖第三方图片库。替换角色时保持：

- 每个主题目录下每状态 8 张 PNG，文件名 `frame-00.png`…`frame-07.png`；
- 透明背景，约 176×184，主体底部对齐；
- 保持原 `mascot-state.json` schema 不变（Host 会写入 `theme`），即可直接用现有 `mascot.py`；`lituan` 是原创像素星耳兔，而 Datawhale 名称与角色归其权利人，替换/分发前先看许可说明。

## 6. 发版清单

1. 更新 `package.json` / `client.js` 的 `VERSION` 与 `CHANGELOG.md`。
2. `npm test && npm run check` 全绿。
3. `npm pack --dry-run` 检查实际列表包含 `client.js`、`lib`、`docs`、`mascot`、`locale`、`icon.svg`、patch、README 与 LICENSE；不含测试桩、`.tmp`、个人状态。
4. 在干净 profile 上实际安装验证清单；保留证据（不含个人内容）。
5. 打 tag 并发布 GitHub Release；不要提交 `~/.personal-agent/`、`node_modules/`、日志、位置/状态文件。

## 7. 常见扩展做法

- **新规则**：在 `engine.tick` 的规则区用 `ensure(kind, dedupeKey, title, body, taskId)`；加 `NOTICE_KINDS`、`AUTO_NOTICE_KINDS`（若条件消失需自动归档）与 `noticeSchema`。规则必须纯读/写本地状态，不调用模型。
- **新工具**：加在 `lib/tools.js`，保持工具短描述、参数尽量扁平、输出小 JSON；调整 README 工具表；在 `tests/client.test.mjs`/`check-package.mjs` 中保持数量断言同步。
- **新 UI 标签**：在 `client.js` `tabs` 加项并实现组件；中英 `ZH`/`EN` 同时加键。不要修改 DSH 根 DOM、不要依赖其他插件 DOM。
- **新外部能力**：优先通过 DSH 已有工具或 Skill 在权限下执行；控制面不存密钥、不绕审批。需要长期状态时新增 schema 字段/表并写迁移说明，不改已发布表的 strict 形状 silently。
