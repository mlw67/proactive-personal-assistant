# 验证记录

日期：2026-12-23。当前对象：`dsh-proactive-personal-assistant@1.0.1`（下文的 DSH 与 UI 实测在 1.0.0 上完成；1.0.1 的变更只涉及许可证、版本号、代码文件头与测试/文档，并已重跑全部本地检查）。

## 1.0.1：MPL-2.0 协议变更后的回归

- 从 GitHub 公开仓库重新 `git clone` 1.0.0，直接执行 `npm test` 与 `npm run check`：**15/15 通过，包检查通过**；公开 GitHub Actions 的 `v1.0.0` 提交检查也为 `success`。
- 将 `package.json` 与 `client.js` 的版本升至 `1.0.1`，许可证字段改为 SPDX `MPL-2.0`，`LICENSE` 替换为 Mozilla 官方完整 MPL-2.0 文本，并在代码文件头、README、贡献指南和包检查中加入 MPL 声明与回归检查。
- 再次执行 `node --check`（Host/Client 源码）、`python -m py_compile`、`npm test`（15/15）与 `npm run check`：全部通过。
- 此版本不改变运行时任务/提醒/自动推进/UI 逻辑；未发现需要修复的功能缺陷。CI 已调整为仅在 `main` 分支 push 与 pull request 时触发，避免打 tag 时重复跑同一提交。

## 自动化检查

- `npm test`：**15/15** 通过（普通 Node，不依赖安装任何包）。
- `npm run check`：通过。检查包清单/导出、bundle patch、本地化元数据、详情图、原创图标、4×8 小精灵帧、脚本不依赖 Pillow、无原领域任务内容。
- `npm pack --dry-run`：67 个文件，打包大小约 **602 KB**，解压约 **867 KB**。
- `python -m py_compile mascot/mascot.py scripts/build_mascot_assets.py`：通过。

## DSH 0.3.0-rc.4 隔离装载

使用独立的 `DSH_HOME` 和临时 `web` profile，没有修改用户正在使用的 Desktop profile 或原有项目。

1. 通过官方 CLI 的 `dsh plugin --profile web add link:<repository>` 安装本地 bundle；profile 的 `dsh.profile.bundles` 自动包含本包。
2. 以 `dsh web --no-open --port 0` 启动；Host 日志打印 `[personal-agent] ready` 并建立专属会话。
3. 真实 `GET /personal-agent/state` 返回 `personal-agent/ui@1`，初始任务数 0、会话 ready。
4. 通过真实 HTTP action 路由完成：创建/编辑/完成/重开任务、创建提示与定时提醒、snooze/ack、模式暂停/恢复、开启/停止授权、修改设置。检查了返回的最终状态与持久投影。
5. 用独立无头 Chrome 打开隔离 DSH Web：
   - 侧栏 **Personal Agent** 可进入插件页面；
   - 总览、任务、提醒、待拍板、助理、设置六个视图均可渲染；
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
