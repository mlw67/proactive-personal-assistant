# Changelog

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
