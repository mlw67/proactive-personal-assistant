# Changelog

## 1.3.3 — 2026-12-25

- 端到端验证版本：从 GitHub 非固定源安装 v1.3.0，在 DSH Plugins 详情页点「更新到 v1.3.1」后成功迁移到固定提交并重载；随后用 DSH 原生 `pluginManager.updateBundle` 从 v1.3.1 连续更新到 v1.3.2、v1.3.3。
- v1.3.2 的修复（更新完成后旧 Host 不再访问已关闭的 storage domain）在由 v1.3.2 发起的 v1.3.2→v1.3.3 更新中验证：日志无 `domain 'personal_agent' is closed` 报错，页面刷新后显示新版本与版本一致的 Host。
- 这是首个发布到 GitHub Releases 的 v1.3 系列版本；v1.3.0–v1.3.2 仅作为验证标签保留。**从 v1.0.4 或更早版本升级需要先手动安装一次 v1.3.3；之后可直接在详情页更新。**

## 1.3.2 — 2026-12-25

- 修复实时自更新完成后的旧实例收尾：`plugin_update_apply` 成功后不再在已释放的 storage domain 上调用 `publishMascot()`，避免日志出现 `DomainError: domain 'personal_agent' is closed`；新版本已加载并报告当前版本。
- 验证 v1.3.1（固定 Git 安装）再次通过原生 `pluginManager.updateBundle` 升级到 v1.3.2；与 v1.3.0 非固定安装的迁移路径一起完成端到端检查。

## 1.3.1 — 2026-12-25

- 插件页直接更新功能的验证版本：用 v1.3.0 从 GitHub 非固定安装升级到 v1.3.1，验证在 Personal Agent 的 DSH 插件详情页点击「更新到 v1.3.1」→ 确认 → 由插件管理器卸载旧版并安装固定提交的新版本。
- 不改变 v1.3.0 的更新机制；版本号用于让 DSH 的 SemVer 更新检查和 `health.hostVersion` 有明确目标。

## 1.3.0 — 2026-12-25

- **在 DSH 已安装插件详情页直接检查并更新 Personal Agent**：插件的详情页右上角新增「检查更新」和「更新到 vX」操作，有新版时显示确认对话框、版本来源与更新说明链接，更新完成后给出成功/重启提示。
- Host 新增 `plugin_update_check` / `plugin_update_apply`（owner-only）。检查通过本机 `git ls-remote` 读取公开仓库版本标签（60 秒缓存，不传任务数据、不需要令牌）；应用更新使用 DSH 自带的 `pluginManager`，由它处理移除、安装、HMR 重载与失败恢复。
- 对齐 DSH 原生更新协议：registry 与已固定提交的 Git 安装使用 `pluginManager.updateBundle`；旧的未固定 `github:owner/repo` 安装会自动迁移：移除后安装固定到新版本完整提交的 release，成功后以后更新走原生 `updateBundle`；安装失败会恢复旧版本。本地 `link:` 源码安装会明确提示不能一键更新。
- 新增 `lib/updater.js` 与 `tests/updater.test.mjs`（版本标签与注释标签解析、SemVer 比较、更新策略、迁移与恢复、错误处理）；`npm test` 现为 44 项。
- 隐私说明更新：只有打开本插件在 Plugins 页的详情或点击「检查更新」时访问 GitHub 读取标签，只有确认更新时才经 DSH 插件管理器下载新版本；其余本地工作与模型调用边界不变。

## 1.2.0 — 2026-12-25

- **重新设计原创桌面小精灵「栗团」为真正的像素风星耳兔**：蜜杏色绒毛、草莓色耳尖、粉色内耳、薄荷星发夹、奶油肚皮与圆绒尾。全部素材在 44×46 逻辑像素网格上逐像素绘制并最近邻放大，取代 v1.1.0 的平滑矢量造型；旧造型完全退役。
- 新增 `scripts/lituan_pixel.py`（只依赖 Pillow，开发时运行）：四态各 8 帧、硬边像素图标与带像素装饰的预览卡；`scripts/build_mascot_assets.py` 改为调用它，删除旧 Lituan 绘制代码。包检查新增像素风断言、图标与设置页内置图标同步校验。
- 设置页栗团主题卡改用新的像素兔图标与文案（「栗团（像素原创）」/ `Pixel art`）；`mascot.py --theme lituan` 与已有 `theme: "lituan"` 账本设置无需迁移即可显示新造型。
- 更新中英文 README、mascot 指南、架构与开发文档，补充像素动画逐帧说明和生成方式。

## 1.1.0 — 2026-12-24

- 新增原创桌面小精灵 **「栗团」/ Lituan**：杏棕色星栗小兽，奶油色脸和肚皮、青绿色叶芽短耳、额前四芒星、金色星尾。四态 × 8 帧（32 张）全部由本仓库脚本从形状绘制，不复用任何既有角色的轮廓、配色、名称、标志或图片。
- 动作只吸收高层次的通用表演语汇：弹跳的弹性、耳朵随情绪竖起/垂下、歪头思考、瞪圆眼惊讶、举爪闭眼笑和星屑；待机有呼吸与眨眼，点击/新消息会触发大幅弹跳的开心循环。
- 设置中的精灵形象现有三选一：小芽（原创）、Datawhale 专属小鲸、栗团（原创）。运行中切换会自动重启；`mascot.py --theme lituan` 与状态文件 `theme: "lituan"` 可直接启动。
- 新增 `docs/mascot-preview-lituan.png` 四态预览，更新中英文 README、mascot 指南、架构与开发文档；包检查覆盖三主题共 96 帧。

## 1.0.4 — 2026-12-24

- 任务「生成产物」新增 **PDF 只读预览**（浏览器内置查看器，单文件上限 20 MB）；Markdown、文本/代码、图片、XLSX、PDF 现在都可在 Personal Agent 内点开预览。PDF/XLSX 等二进制可让助理修改，文本/Markdown/代码可直接编辑保存。
- 折叠的任务行增加「N 个产物」角标，让已有材料一眼可见；产物区继续按最新轮次展示并去重。
- README 中英文安装指南更新：在 DSH **插件 → 添加插件**对话框直接粘贴 `https://github.com/mlw67/proactive-personal-assistant` 即可安装；补充第三方插件升级方式与「完全退出并重新打开 DSH」的重要说明，并保留本地文件夹安装作为开发者/离线选项。
- 新增 PDF 预览单元 fixture 与回归断言；`npm test` 现为 36 项。

## 1.0.3 — 2026-12-24

- 任务详情与每条提醒都加入带上下文的就地助理对话，消息可同时出现在「助理」标签；快捷问题与上下文标签让对话不丢失对象。
- 安全 Markdown 渲染：标题、分点/编号列表、引用、代码、表格、安全链接、加粗、斜体、删除线，并支持 `==高亮==`、`!!红色风险!!`、`++绿色建议++`；原始 HTML 不会执行。助理守则与格式提示同步更新。
- 任务「生成产物」区可点击预览：Markdown/文本/图片/带工作表切换的离线 XLSX 表格。文本/Markdown ≤1MB 可直接修改并写回原路径（mtime+size 冲突保护，`artifact_saved` 审计事件）；XLSX/二进制可让助理继续修改。
- 修复升级时 `未知操作: mascot_start` 的根因提示：DSH Host 仅在启动时加载新代码。新增 `health.hostVersion` 能力校验，界面比 Host 新时明确提示「完全退出并重新打开 DSH」，小精灵按钮不再抛出原始未知操作错误。
- 新增 `lib/threads.js`、`lib/artifacts.js` 与对应单元测试；`npm test` 现为 35 项；新增真实 XLSX fixture、冲突保护、Markdown 安全/嵌套重点测试。

## 1.0.2 — 2026-12-24

- 新增「简报与四象限」页：今日简报、本周简报、艾森豪威尔（重要 × 紧急）四象限，全部由本地账本确定性计算。
- 「新建任务」重新支持自然语言拆解：一次点击将一段描述整理成标题、目标结果、下一步、完成标准、优先级、截止日、标签与备注草稿；只填入草稿，不自动创建任务。
- 在 Personal Agent 工作台顶部可直接启动 / 关闭桌面小精灵，并在设置中切换「小芽」与 Datawhale 专属小鲸；运行中切换形象会自动重启。
- 新增原创 Datawhale 蓝色小鲸四态精灵素材（32 帧）与预览图，启动器支持 `--theme` 与按上次状态继承主题。
- 新增 `briefs` / `taskDraft` / 小精灵进程控制模块与测试；版本一致性与双主题素材纳入包检查。

## 1.0.1 — 2026-12-23

- License changed from MIT to **MPL-2.0** for this and future versions. `v1.0.0` copies already published under MIT retain their original terms.
- Added the MPL-2.0 source-form notice to repository code files, and updated package metadata, README, contribution guidance and license explanations.
- Added a regression check that every static UI locale key exists in both Chinese and English dictionaries.

## 1.0.0 — 2026-12-23

首个可独立发布的框架版本。

- 通用 Host 控制面：任务、提醒/提示、待拍板、授权轮次、审计事件；DSH storage-domain 单一账本。
- 确定性规则节拍：到期、逾期、缺失下一步、停滞、每日聚焦；去重、到点投递、过期自动归档。
- 有边界的主动推进：每任务显式授权、轮次上限、每日额度、冷却、安静时段、租约；模型不能直接 `done`。
- 七个仅在专属助理会话出现的 `pa_*` 工具；默认快照紧凑，不向其他会话注入提示词或工具。
- 可交互的左侧栏 Personal Agent 工作台（总览 / 任务 / 提醒 / 待拍板 / 助理 / 设置）中英双语。
- 可选原创桌面小精灵「小芽」：四态动画、悬停/点击、右键菜单、位置记忆、开机自启脚本，运行只需 Python + Tk。
- 零构建安装、零第三方素材、完整 README、架构/协议/开发文档与 CI。
