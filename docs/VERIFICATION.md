# 验证记录

日期：2026-12-29。当前对象：`dsh-proactive-personal-assistant@1.4.0`。

## 1.4.0：适配 DSH 0.4.0-rc.1

- **现场确认**：当前运行 DSH 的 `Runtime/Cordis getVersion` 返回 `0.4.0-rc.1`。实际 desktop profile 的 `package.json` 仍是依赖 `github:mlw67/proactive-personal-assistant`、`node_modules/.../package.json` 已解析 v1.3.5；v1.3.5 的清单声明 `engines.dsh: ^0.3.0-rc.4`，被 DSH 0.4.0-rc.1 的版本检查拒绝。现场 `C:\Users\maoli\.dsh\storages\workspace.json` 已把 `workspace` 存储升为 version 3，`workspaces` 条目只有 `title/defaultEnvironmentId/sessionIds/...` 不再有 `path`；`environments` 单独存 `resources[0].path`。
- **DSH 升级指南核对**（读取安装包 `@deepseek-ai/dsh/docs/upgrade-guide/`）：`v0.4.0-alpha.1/workspace-environment/guide.zh.md` 要求插件读取 `ctx.workspaceRegistry.environments.mainDirectory(workspace.defaultEnvironmentId)`，这正是本插件 `resolveWorkspaceDir(ctx, config)` 原读取的 `workspace.path` 所对应的目录。查看 `v0.4.0-alpha.1`/`v0.4.0-alpha.2`/`v0.4.0-alpha.3`/`v0.3.0-rc.4` 指南目录：本插件没有使用 `agentCarrier` / `agentLoop.create` / timer service / tool-presentation / chat transcript width / Forge / workspace file RPC / subagent output / compaction / Cron scheduled models / auxiliary models；`sessionController`、`agents`、`systemPrompt`、`sessionQuery`、`pluginManager` 与 `webServer` 的用到的方法在 0.4.0-rc.1 `cordis_inspect` 中存在。安装目录未提供 `v0.4.0-rc.1/` 指南目录（最新为 `v0.4.0-alpha.3`）；未把缺少指南当作通过证明，改为真实隔离运行验证。
- **实现**：`lib/workspace-dir.js` 的 `firstWorkspaceDirectory(registry)` 从 `workspaceRegistry.list()` 取第一项能读到主目录的 Workspace，对 DSH 0.4 调用 `environments.mainDirectory(defaultEnvironmentId)`，仅在旧数据时才回退 `workspace.path`。`lib/plugin.js` 的默认 `workspaceDir` 改为调用它，显式 `workspaceDir` 仍优先。插件只读 registry，不改写 DSH 文件。`package.json` `engines.dsh`=`^0.4.0-rc.1`；peerDependencies `dsh-storage-domain` / `dsh-tools`=`^0.4.0-rc.1`、`@deepseek-ai/schemastery`=`~3.21.0`、`zod` 4.6.6，对应已安装 0.4.0-rc.1 内置版本。版本号 `package.json`、`PLUGIN_VERSION`、`client VERSION` 均为 `1.4.0`。
- **单元/包检查**：新增 `tests/workspace-dir.test.mjs`（3 项：0.4 无 path、跳过不可读环境、旧 path/缺失 registry 回退）；`npm test` **47/47 通过**；`npm run check` 通过，且校验 DSH 版本、peer 版本、新 helper 的 MPL 头、plugin 不再直接读取 `workspace.path`。真实 `GET /personal-agent/state`：Host 1.4.0 在 DSH 0.4.0-rc.1 隔离 profile 日志 `[personal-agent] ready`。
- **真实 DSH 0.4.0-rc.1 隔离验证（用户桌面数据未写入）**：在 `%TEMP%/pa-dsh04-test-20261229-114920/` 建独立 `DSH_HOME` 和 `PERSONAL_AGENT_HOME`，用 0.4.0-rc.1 官方 CLI `plugin --profile web add link:<repo>` 装载 v1.4.0；以 `dsh web --no-open --port 0` 启动。宿主日志 ready、`GET /personal-agent/state` 返回 `health.hostVersion: "1.4.0"`，`console.ready: true`，`health.lastError: null`。通过真实 actions 创建/编辑任务、发送带任务的 `ask_assistant`，随后 `messages` 读到带 context 的用户消息（seq 9）；空 profile `draft_task` 返回结构化 `LLM_CALL_FAILED`（无 API Key，未创建任务）；`plugin_update_check` 返回当前 1.4.0 高于最新已发布 1.3.5（`ahead`，本地 link 不提供 apply）。
- **DSH 0.4 新 Environment 专用的隔离复测**：停止该测试 Host，在它的独立 `workspace.json` 写入 version 3、单条 `workspaces`（无 `path`，仅 `defaultEnvironmentId`）及对应 `environments`（`resources: [{kind:'dir',path:'<repo>'}]`），清空隔离 `personal_agent.consoleSessionId` 后从 **另一个工作目录**（临时测试根）重启。日志 `workspace=` 精确等于 repo 根（不是测试 cwd 或 DSH 安装目录）；新 `console.sessionId` 为 `session-4677351e-1208-4d20-85c4-4c6de7a0ce4c`、`ready:true`，原任务仍在。确认默认工作区选择实际使用新 `environments.mainDirectory` 路径。
- **真实浏览器界面验证**：无头 Chrome 打开该隔离 DSH 0.4 Web：侧栏 Personal Agent 可进入；总览/简报/任务/提醒/待拍板/助理标签均渲染；页面显示既有测试任务的标题、状态、下一步，未出现 `pa-restart-banner` 或错误横幅，未出现插件加载失败；`[personal-agent] ready` 与新会话创建成功。未在本轮验证真实模型回复、完整桌面窗口交互与自动推进实际模型轮次；本轮目标是装载与 API 迁移，已有 DSH 0.3.x 回归测试保留并通过。
- **用户升级指引**：DSH 0.4 拒绝旧 v1.3.5，自动不会激活该插件，因此之前 v1.3.5 内的更新按钮不可用。请在 Plugins → 添加插件粘贴 GitHub URL 重新安装 **v1.4.0**（若旧版详情页仍能打开并识别 v1.4.0 更新，也可在那里点更新）；随后完全退出并重开 DSH。这样不会触碰 `personal_agent.json` 的本地账本。不要删除任何任务/账本文件，也不要手动修改 DSH 安装包。回退记录：变更 `C20261229-023`（13 项，create=2 + edit=11）；v1.4.0 为独立发布。

## 1.3.5：DSH 已安装插件详情页直接更新 Personal Agent

### 设计与边界

- 已安装的官方插件来自 registry/官方来源，因此 DSH 插件页自己能给出更新。我们的第三方插件原来以未固定的 `github:owner/repo` 保存；DSH 的 `pluginManager.updateBundle` 只支持 registry 或固定到完整提交的 Git 安装，因此旧来源本身不会出现原生更新按钮。
- 新实现给插件注册 `plugins.detail.actions`，只在 `subject.pkg.name === 'dsh-proactive-personal-assistant'` 时渲染。详情页右上角自动检查一次 GitHub 标签并显示「已是最新 · vX」或「更新到 vX」、以及手动「检查更新」。点更新有确认框，列出当前/目标版本、说明与链接；应用由 DSH `pluginManager` 完成（不是自己下载覆盖文件）。
- Host 新增 owner-only `plugin_update_check` / `plugin_update_apply`。检查用 `git ls-remote --tags https://github.com/mlw67/proactive-personal-assistant.git`，处理 annotated tag 的 `^{}` peeled SHA、只取稳定 SemVer、60 秒缓存、不传任务数据、不需要 token。应用时重新检查并在 Host 决定 spec，不信任客户端传来的版本或 URL。
- 固定 Git 或 registry 来源用原生 `pluginManager.updateBundle`；旧未固定 GitHub 来源先 `removeBundle` → `installBundle` 固定提交的 release，失败恢复旧源。本地 `link:` 显示不能一键更新。所有状态与错误映射到中英 UI，离线只影响更新检查。

### 真实链路验证（隔离 DSH 0.3.0-rc.4 web profile + 无头 Chrome）

1. **v1.3.0 非固定 GitHub 安装 → v1.3.1**：用官方 CLI 在全新 `DSH_HOME` 安装 `github:mlw67/proactive-personal-assistant`（profile dependency 未固定，实际 v1.3.0）。打开 Plugins → 主动式 Personal agent 助理 详情，右上出现「检查更新 / 已是最新 · v1.3.0」；推 v1.3.1 tag 后点检查，按钮变为「更新到 v1.3.1」；确认框真实渲染当前 v1.3.0 → v1.3.1、说明与链接。点击「立即更新」后 profile 依赖变为固定提交 `github:mlw67/proactive-personal-assistant#6f4bd8188f755af47e9371c82f31d6fe7b828ae7`，安装版本 1.3.1，页面重载为 v1.3.1 并显示「已是最新 · v1.3.1」。这验证了旧未固定来源的自动迁移。
2. **关闭域修复**：v1.3.0→v1.3.1 后 DSH 日志出现旧 handler 的 `DomainError: domain 'personal_agent' is closed`（旧代码在 plugin 已被替换后继续 `publishMascot()`）。v1.3.2 在 `plugin_update_apply` 成功后跳过该动作。v1.3.1 用原生 `updateBundle` 升到 v1.3.2 成功（页面显示 v1.3.2；旧 v1.3.1 handler 仍记录旧错误，符合预期）。后续一次 v1.3.2→v1.3.3 的失败尝试经管理器自动回滚到 v1.3.2（依赖和文件均恢复）。
3. **HTTPS 修复**：上述 v1.3.2→v1.3.3 的失败根因由 plugin-manager 日志确认：`git -c core.longpaths=true fetch --depth 1 origin 497d6...` 返回 `git@github.com: Permission denied (publickey)`。旧 `pinnedGitSpec` 用 `github:...#<sha>`，pnpm 在提交未缓存时会走 SSH。v1.3.4 改为显式 `git+https://github.com/mlw67/proactive-personal-assistant.git#<sha>`；DSH 的 `pinnedGitOrigin` 视两者为同一仓库，因此仍满足原生 git 更新的 origin 校验。
4. **最终 v1.3.4 固定安装 → v1.3.5 原生更新**：在另一个全新隔离 profile 用 HTTPS 固定提交安装 v1.3.4（`git+https://github.com/mlw67/proactive-personal-assistant.git#1f73050...`；pnpm 记录为 `github:...#1f73050...`）。详情页初始「已是最新 · v1.3.4」。推 v1.3.5 tag 后点「检查更新」，出现「更新到 v1.3.5」与确认框；点「立即更新」后由 DSH 原生 `pluginManager.updateBundle` 带着显式 HTTPS 固定提交 spec 更新。最新 pnpm 日志显示从 registry/HTTPS 下载 1 个包成功（24.9s，无 SSH 失败），profile 依赖更新到 `github:...#2d9a471d069319d78e38f5ad042d443169cab33a`，安装版本 1.3.5。页面重载显示「已是最新 · v1.3.5」；同源 `GET personal-agent/state` 返回 `health.hostVersion === '1.3.5'` 与 `pluginUpdate` 功能；单独日志中 `domain 'personal_agent' is closed` 次数 **0**。所有状态变化与浏览器截图都来自真实 DSH pluginManager 和真实页面，不使用 mock。
5. **本地 `link:` 源码安装**：隔离 DSH web 加载当前 checkout 时，详情页出现更新控件且检查可用；源码链接不满足自更新条件（单元测试覆盖 `LOCAL_LINK`、不调用 mutator）。检查在新 tag 尚未发布时显示当前版本，不误报。

### 本地自动检查（v1.3.5）

- `npm test`：**44/44 通过**（新增 8 项 updater 测试：SemVer 与 peeled tag、来源识别、缓存与状态、原生 `updateBundle` git/registry、未固定源迁移与恢复、失败诊断/restart-required、检查错误）。
- `npm run check`：通过（版本一致、许可证/源码头、7 工具、96 帧、像素生成、插件更新 slot/action 断言）。
- `npm pack --dry-run`：141 个文件，约 **1.16 MiB**（解压约 **1.59 MiB**），无缓存目录。
- 测试结束后停止隔离 DSH/Chrome，清理 `.tmp` 测试 profile、日志与截图；未改动用户真实 desktop profile 或真实账本。验证用的 v1.3.0–v1.3.4 仅为标签；用户应从 v1.3.5 开始。

## 1.2.0：把「栗团」重新设计为原创像素风星耳兔

- 用户反馈旧版平滑矢量栗团「没有美学」且希望是像素风、近似活泼长耳/电气小宠的宠物精灵。v1.2.0 完全退役旧平滑造型（`scripts/build_mascot_assets.py` 删除旧 `draw_lituan` 及全部旧常量）；新角色是原创像素星耳兔：蜜杏色绒毛（#FFC98F）、草莓色耳尖（#EE7786）、粉内耳、薄荷星发夹（#63D6C2）、奶油肚皮与绒尾、深梅色轮廓（#35243C）。借鉴的是长耳、腮红、弹跳与电气星屑等通用表演语汇，没有复用其他角色的图片、名称、标志或专属配色。
- 新增 `scripts/lituan_pixel.py`（MPL-2.0，仅开发时使用 Pillow）：在 44×46 逻辑像素网格上以 PIL 低分辨率离散像素绘制，`NEAREST` 4× 输出 176×184；`icon.png` 以 3× 最近邻输出 132×138，保留硬朗像素块而非矢量放大。旧 Lituan 32 帧和 `icon.png` 全部被新像素帧替换。
- 动作逐帧重做：`idle` 呼吸起伏、耳尖轻摆、第 5–6 帧闭眼；`thinking` 右耳外倾、目光朝上、嘴边短线与漂浮薄荷/金色星点；`alert` 双耳竖直、瞪圆眼、O 形嘴（粉舌）、像素感叹号；`happy` 八帧 4 逻辑像素弹跳、举爪、闭眼张嘴笑、星屑。预览卡 `docs/mascot-preview-lituan.png` 改为淡奶油卡片 + 像素点装饰 + 半透明椭圆投影。
- 设置页主题卡图标改为新像素兔：`client.js` 内嵌与 `mascot/assets/lituan/icon.png` 一致的 data URL 并用 `image-rendering: pixelated` 展示；`npm run check` 断言内嵌 base64 与文件一致、像素模块含 NEAREST、旧 `draw_lituan` 不回归。
- 真实桌面验证：用 `createMascotController(...).start('lituan','zh')` + 临时 home 启动窗口，窗口标题「栗团 · 主动式Personal agent 助理」，Pillow 抓屏确认像素兔、长耳草莓尖、薄荷星夹、薄荷/金粒子、像素感叹号与气泡、透明窗口显示清晰；capture 两张不同帧确认动画；随后 `stop` 返回 stopped，测试目录清理。
- 隔离 DSH 0.3.0-rc.4 `web` profile + 无头 Chrome 实测 v1.2.0：`health.hostVersion === '1.2.0'`；设置中三张主题卡显示新的「栗团（像素原创） / Pixel art」图标，`img.naturalWidth=132`、`naturalHeight=138`、computed `imageRendering='pixelated'`；新说明文案正确显示；无旧 Host 警告。
- 本地检查：`npm test` **36/36 通过**；`npm run check` 通过（3 themes / 96 mascot frames，新增像素/图标断言）；`npm pack --dry-run` 140 文件，约 1.14 MiB（解压约 1.55 MiB），无缓存。其他用户数据未改写。

## 1.1.0：原创星栗小兽「栗团」

- 设计参考只取高层次的表演语汇：耳朵随情绪竖起/垂下、夸张的弹跳与弹性的节奏、歪头思考、瞪圆眼惊讶、举爪笑与星屑庆祝。角色本身重新设定为星栗小兽：杏棕色圆身、奶油色脸和肚皮、青绿短叶芽耳、额前四芒星、金色星尾；**没有**闪电尾、红色圆斑或长兔耳，没有使用其他作品图片、轮廓、名称、标志或配色。全部 32 帧由 `scripts/build_mascot_assets.py` 从圆形、叶形和星形重新绘制，不引用外部图像。
- 新增 `mascot/assets/lituan/{idle,thinking,alert,happy}/frame-00..07.png` 与 `icon.png`、`docs/mascot-preview-lituan.png`；三种主题共 96 帧。`mascot.py` 的 `--theme lituan`、状态文件 `theme: "lituan"`、`MASCOT_THEMES` schema 与设置页三选一均已接入。
- 真实桌面 + Python Tk 实测：通过 Host `createMascotController(...).start('lituan','zh')` 启动成功，窗口标题「栗团 · 主动式Personal agent 助理」，截图确认橙棕色小兽、叶耳、星尾、alert 睁圆眼与 280×252 透明窗口/气泡正常。随后用 controller stop 干净结束。
- 隔离 DSH 0.3.0-rc.4 `web` profile + 无头 Chrome 实测 v1.1.0：设置中出现三张主题卡（小芽 / Datawhale / 栗团）；点击栗团后的 `aria-pressed=true`、保存后 `GET state.settings.mascotTheme === 'lituan'`；经 Host `mascot_start` 返回 running=true、theme=lituan，状态查询一致，再 `mascot_stop` 清理。`health.hostVersion === '1.1.0'`。
- 动画节奏：`idle` 轻柔上下呼吸、叶耳轻摆、第 5/6 帧眨眼；`thinking` 身体微歪、眼睛上看、两耳不等高并冒出星屑；`alert` 双耳升高、身体前倾、瞪圆眼、张口、尾巴竖起；`happy` 八帧内从站立到 -4/-8 像素弹跳、抬爪闭眼笑、张开小口并散落金色星点。
- 本地检查：`npm test` **36/36 通过**；`npm run check` 通过（3 themes / 96 mascot frames）；未更改既有 Datawhale / 小芽帧（git 仅新增 lituan 与 preview；旧资产未变）。

## 1.0.4：插件内 PDF 预览与安装指南

- 现场核查：用户机器当前仍安装 `1.0.2`（`node_modules/.../package.json`），所以只加载了该版本的界面，看不到 v1.0.3 已在 Personal Agent 内实现的「生成产物」预览。用户随后重启了 DSH，但没有更新安装副本，仍停留在 1.0.2；README 已改为在 **插件 → 添加插件** 直接粘贴 GitHub 地址安装，并说明第三方插件需先移除旧版再重新添加、然后**完全退出并重开 DSH**。
- 真实 Personal Agent 账本只读核查：现有 9 个不重复产物路径涵盖 Markdown（可直接预览/编辑）、文本、XLSX 与 PDF；1 个旧产物已移动（预览会显示 `ARTIFACT_MISSING`）。v1.0.4 为 PDF 增加浏览器内置查看器预览（data URL iframe，单文件上限 20 MB），至此真实账本中所有存在且类型受支持的材料都能在 Personal Agent 内打开。
- 新版界面的任务折叠行显示「N 个产物」角标；产物模态内仍有「让助理修改这份产物」入口。PDF/XLSX 等二进制只读，文本/Markdown/代码可直接编辑保存；不支持的格式有明确提示。
- 全新隔离 DSH 0.3.0-rc.4 `web` profile 实测 v1.0.4：Host `health.hostVersion === 1.0.4`；任务角标「2 个产物」正常；PDF artifact 的 iframe 以 `data:application/pdf;base64,...` 加载，无头 Chrome 真实截图显示内置 PDF 查看器页、缩略图与文本；Markdown artifact 可正常渲染并出现「修改」按钮。
- 本地检查：`npm test` **36/36 通过**（新增 PDF preview 测试：类型、只读、data URL 前缀与 `%PDF-` 校验）；`npm run check` 通过。真实模型回答与真实 PDF 内容改写仍未在无 API Key 的隔离 profile 中验证。

## 1.0.3：任务/提醒就地对话、Markdown、产物预览与旧 Host 诊断

- 本地检查：`npm test` **35/35 通过**；`npm run check` 通过（version、PLUGIN_VERSION、client VERSION 一致，许可证/源码头、双主题 64 帧、7 工具、领域无关性）。新增测试覆盖：Markdown 渲染（含强调内嵌行内代码、危险协议/原始 HTML 不注入）、上下文前缀往返与旧格式兼容、真实 XLSX fixture（多工作表、日期/布尔/换行）、文本保存冲突保护、`taskArtifacts` 去重与 `artifact_saved` 事件。
- v1.0.2 启动小精灵报 `未知操作: mascot_start` 的诊断：desktop profile 的 `node_modules` 已是 v1.0.2（`lib/plugin.js` 含 `mascot_start`），但 DSH 主进程从 **2026-12-23 15:50** 起一直未退出，早于 10:24 的插件更新——Host 仍是升级前加载的旧模块。v1.0.3 新增 `health.hostVersion`；用无 `hostVersion` 的隔离 state 模拟旧 Host，验证页面出现「完全退出并重新打开 DSH」banner，点击小精灵按钮只显示该提示，不再抛出原始 `UNKNOWN_ACTION`。实际桌面应用需在升级后完全退出再重新打开才能载入新 Host。
- 在全新隔离 DSH 0.3.0-rc.4 `web` profile 中安装当前工作区 bundle 并启动；`GET /personal-agent/state` 返回 `health.hostVersion === '1.0.3'` 与 `features`，`taskArtifacts` 含 4 个测试产物（Markdown、文本、XLSX、PNG）。为测试从零构造临时账本与临时文件，未写入用户的真实 `~/.personal-agent` 账本或原任务产物。
- 真实 Host action 验证：`artifact_preview` 对 Markdown/文本/图片/XLSX 返回正确类型与内容（XLSX 工作表为「计划与重点」「风险」并解析出日期、布尔、换行）；不存在的 `(taskId, runId, index)` 返回 `ARTIFACT_NOT_FOUND`；`artifact_save` 写回原路径、返回新 size/mtime 并生成 `artifact_saved` 事件，用旧 mtime/size 再保存返回 `ARTIFACT_CONFLICT`。
- 真实无头 Chrome UI 验证：任务详情显示「生成产物」4 项与内嵌对话；报告 Markdown 预览渲染出 strong/mark/红色/绿色/del/表格；直接修改报告并点保存后磁盘内容更新且出现「已保存」；XLSX 模态可切两个工作表并显示多行单元格，文本模态可进入修改，图片可加载（176×184）；任务对话发送后消息带任务 context 并在同卡片线程中出现；提醒 N-0001 的「和助理聊聊」展开后，发送的消息在 `state.messages` 中带 `{kind:'notice', id:'N-0001'}` 并于下一次轮询显示在提醒线程；两个 context 共用同一 console session。
- 没有可用的模型 API Key：所以**没有**验证真实模型对任务/提醒问题的回复、真实助理生成的 Markdown、以及助理收到修改产物要求后实际改写 XLSX。用浏览器临时拦截 state 响应注入一条假助手 Markdown 回复，验证了 Assistant 标签的真实 DOM 渲染与上下文标签；测试结束后已恢复原始 fetch。Markdown 解析、渲染标签、XSS 防护与文本/XLSX 预览逻辑由单测和真实产物实测覆盖。真实模型路径需在已配置 DSH 默认模型的 profile 中验证。

## 1.0.2：简报、自然语言拆解、小精灵主题与直接启停

- 本地自动检查：`npm test` **27/27 通过**；`npm run check` 通过（验证版本一致、许可证/源码头、两种主题共 64 帧、7 个工具及领域无关性）；Host/Client 与两个 Python 脚本语法检查通过。含一条旧账本兼容回归：1.0.1 的 `global.settings` 没有 `mascotTheme` 时仍可打开，读取回退 `sprout`，之后可正常保存新主题。
- 在全新的隔离 DSH 0.3.0-rc.4 `web` profile 中重新安装当前工作区 bundle；Host 日志 ready，`GET /personal-agent/state` 含 `briefs.daily / weekly / quadrants` 和 `mascot` 状态。
- 通过真实 Host action 创建 6 条带不同优先级/期限/状态的测试任务并完成/送审两条；核对了今日前置任务、逾期、本周完成/到期/新建与四象限分组。今日/本周/四象限有数据后在无头 Chrome 的真实 DSH 页面逐项打开检查，布局与计数正常；未发现功能缺陷。
- 小精灵：通过 Host API/界面顶部按钮启动与停止 `datawhale` 主题进程；读取独立测试 home 下的 `mascot.log` 确认 `Datawhale whale started`；在运行中把设置从小芽切到 Datawhale 再切回，均自动停止旧进程并启动新进程（PID 变化，日志确认两个主题）；实际桌面截图确认蓝鲸窗口、气泡与透明背景正常。未触碰用户真实的 `~/.personal-agent` 任务状态。
- 自然语言拆解：真实 `draft_task` action 在无 API Key 的隔离 profile 中返回结构化 `LLM_CALL_FAILED` 且没有创建任务，验证了错误路径与路由；前端在浏览器中临时拦截该 action 返回假草稿后，成功回填标题、目标结果、下一步、完成标准、优先级、截止日、标签与备注，并显示草稿提示（此为前端联调 mock，不是实际模型输出）；`lib/task-draft.js` 的提示词、解析、归一化、缺失字段与错误码由单元测试覆盖。真实模型成功返回需在已配置默认模型的 profile 中验证。
- 小精灵进程控制模块有独立单测覆盖路径解析、候选解释器、非法主题拒绝和状态检查；`mascot.py` 仍只用标准库与 Tk。Datawhale 形象按所提供参考重新绘制，归属说明见 README。

## 1.0.1：MPL-2.0 协议变更后的回归

- 从 GitHub 公开仓库重新 `git clone` 1.0.0，直接执行 `npm test` 与 `npm run check`：**15/15 通过，包检查通过**；公开 GitHub Actions 的 `v1.0.0` 提交检查也为 `success`。
- 将 `package.json` 与 `client.js` 的版本升至 `1.0.1`，许可证字段改为 SPDX `MPL-2.0`，`LICENSE` 替换为 Mozilla 官方完整 MPL-2.0 文本，并在代码文件头、README、贡献指南和包检查中加入 MPL 声明与回归检查。
- 再次执行 `node --check`（Host/Client 源码）、`python -m py_compile`、`npm test`（15/15）与 `npm run check`：全部通过。
- 此版本不改变运行时任务/提醒/自动推进/UI 逻辑；未发现需要修复的功能缺陷。CI 已调整为仅在 `main` 分支 push 与 pull request 时触发，避免打 tag 时重复跑同一提交。

## 自动化检查（v1.2.0）

- `npm test`：**36/36** 通过（普通 Node，不依赖安装任何包）。
- `npm run check`：通过。检查版本一致（`pkg.version`、`PLUGIN_VERSION`、`client VERSION`）、包清单/导出、bundle patch、许可证/源码头、本地化元数据、详情图、原创图标、三主题共 96 帧小精灵素材、像素生成器 NEAREST 约束与设置页图标同步、脚本不依赖 Pillow、无原领域任务内容。
- `npm pack --dry-run`：140 个文件，打包大小约 **1.14 MiB**，解压约 **1.55 MiB**；无 `node_modules`、`__pycache__` 或 `.tmp`。
- `python -m py_compile mascot/mascot.py scripts/build_mascot_assets.py`：通过。

## DSH 0.3.0-rc.4 隔离装载

使用独立的 `DSH_HOME` 和临时 `web` profile，没有修改用户正在使用的 Desktop profile 或原有项目。

1. 通过官方 CLI 的 `dsh plugin --profile web add link:<repository>` 安装本地 bundle；profile 的 `dsh.profile.bundles` 自动包含本包。
2. 以 `dsh web --no-open --port 0` 启动；Host 日志打印 `[personal-agent] ready` 并建立专属会话。
3. 真实 `GET /personal-agent/state` 返回 `personal-agent/ui@1`，初始任务数 0、会话 ready。
4. 通过真实 HTTP action 路由完成：创建/编辑/完成/重开任务、创建提示与定时提醒、snooze/ack、模式暂停/恢复、开启/停止授权、修改设置。检查了返回的最终状态与持久投影。
5. 用独立无头 Chrome 打开隔离 DSH Web：
   - 侧栏 **Personal Agent** 可进入插件页面；
- 总览、任务、提醒、待拍板、助理、设置等视图均可渲染（v1.0.2 又新增了「简报」标签，见顶部）。
   - 通过界面成功**新建任务**，字段写入并回到列表；
   - 通过界面成功**新建提醒**、点「知道了」；通过界面修改并**保存设置**；
   - 浅色与深色主题均检查；1418×902 与 390×844 宽度下无横向页面溢出；
   - 插件管理器显示标题 **主动式Personal agent 助理**、中文介绍、原创图标；详情页显示说明与 `docs/preview.svg`。
6. Host 的 `ask_assistant` action 返回 accepted，轮询 state 能看到带任务上下文的用户消息。隔离 profile 没有账号/API Key，因此没有继续验证真实模型回复。

## 桌面小精灵（Windows + Python 3.14 / Tk 8.6）

- 用纯标准库在真实桌面启动 `mascot.py`，逐帧加载 PNG；通过屏幕截图确认 alert / thinking / idle 状态、气泡与透明窗口正常。
- 使用独立 `PERSONAL_AGENT_HOME` 通过 `mascot/start.cmd --lang en` 启动，再启动第二次：只有一个 `pythonw` 进程。
- 修复了 Windows 下 `os.kill(pid, 0)` 不可靠导致的单实例与停止问题；随后 `mascot/stop.cmd` 能干净结束进程（之前的单实例异常已复测为非问题）。
- `mascot.py --stop` 通过。

## 未在此环境验证

- **真实模型回复 / 真实自动推进轮次**：隔离 profile 未绑账号与 API Key，不调用真实模型；自动推进状态机、预算、租约与 checkpoints 已由单元测试覆盖，聊天与自动唤醒入队路径在真实 Host 上分别演练到入队/状态层。
- **用户当前 Desktop profile 的安装**：有意未动，避免打断当前工作；安装时按 README 的 Plugins → Add plugin 选择本仓库根目录。
- **英文界面实际渲染**：`EN` 词典与 `locale/en.json` 已通过结构检查，但本轮浏览器截图是中文界面。
- **macOS/Linux 的 Tk 透明/聚焦表现**：未在对应系统运行。

## 清理

隔离测试的 DSH web、无头 Chrome、临时 profile、Chrome 数据、测试小精灵 home、工作区 `.tmp` 中本次创建的辅助脚本与状态文件均已删除；仓库内仅用于本地测试的 `node_modules` 占位也已删除。用户的原有插件、桌面小精灵、头像和 Desktop profile 未修改。`~/.personal-agent` 测试状态目录已清理。
