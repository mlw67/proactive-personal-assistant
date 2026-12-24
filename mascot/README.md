# 小芽、Datawhale 小鲸 & 栗团 · 桌面小精灵

小芽、**Datawhale 专属小精灵（小鲸）** 与原创 **栗团** 是「主动式Personal agent 助理」的三个可选桌面伙伴，矢量风格角色由本仓库脚本生成，运行时不依赖 Pillow、第三方图片或在线服务。

本目录的代码与原创小芽、栗团素材按仓库根 [MPL-2.0](../LICENSE) 提供；Datawhale 名称、标识与角色形象的权利归 Datawhale 及其权利人所有，本仓库的 MPL-2.0 不构成对其权利的主张。Datawhale 小鲸是参考所提供 Datawhale 素材重新绘制的同人帧，公开再分发或商用前请确认遵循 Datawhale 的品牌规范。替换为自己的角色时，请保留原文件中的许可证声明或按 MPL 要求注明修改。

## 原创新角色：栗团（Lituan）

栗团是一只星栗小兽：杏棕色圆身、奶油色脸和肚皮、青绿色叶芽短耳、额前四芒星与金色星尾。它不是对任何既有角色的描摹或换色：没有闪电形尾巴、红色圆斑或长兔耳，也没有使用其他角色的名称、标志或任何图片素材。设计只从高层次的表演语汇得到启发 —— 弹跳的弹性、耳朵随情绪竖起或垂下、歪头思考、瞪圆眼惊讶、举爪闭眼笑和星屑。所有 32 帧由 `scripts/build_mascot_assets.py` 从形状重新绘制。

- `idle`：缓慢呼吸、眨眼，叶耳随摇摆轻动，星尾上的四芒星微微闪。
- `thinking`：身体歪一点、左右叶耳不等高，眼睛向上看，旁边冒出思考的小星屑。
- `alert`：叶耳竖直、眼睛睁大、身体前倾，尾巴竖起来，张圆嘴并冒出提醒星。
- `happy`：大幅弹跳、举手，闭眼笑、脸颊带粉，周围散落金色星屑。

## 启动

- **在插件内**：Personal Agent 顶部按钮直接启动 / 关闭，设置中选择「小芽」「Datawhale 专属小精灵」或「栗团」。
- **Windows 手动**：插件在 DSH 中启用并加载后，双击 `start.cmd`（可加 `--theme datawhale` 或 `--theme lituan`）。停止：`stop.cmd`，或右键小精灵 →「退出小精灵」。
- **macOS / Linux**：`sh start.sh`。需要系统 Python 3.9+ 与 Tk；Wayland 下窗口置顶/透明效果取决于桌面环境。
- 只有 Python 标准库 + Tkinter。如果启动脚本找不到 `pythonw`，会退回 `py -3` 或 `python` 显示控制台。

## 交互

| 状态 | 触发 |
| --- | --- |
| `idle` | 没有待处理项，或 DSH 状态超过 3 分钟未更新 |
| `alert` | 有未读提醒/提示或待拍板 |
| `thinking` | 鼠标移入小芽 |
| `happy` | 左键点击，或待处理数量增加 |

- 左键单击：切到开心状态，约 0.3 秒后把正在运行的 DeepSeek Harness 主窗口带到前台（Windows）。找不到窗口时尝试启动已安装的 DSH，再退回打开 Host 写入的本地 URL。
- 拖动：更换停靠位置，位置保存在 `~/.personal-agent/mascot-position.json`，不写入仓库。
- 右键：打开 DeepSeek Harness、立即刷新、退出小精灵。
- 新提醒出现时：短暂开心动作并响铃（是否发声取决于系统音量）。

小芽读取 Host 插件写入的 `~/.personal-agent/mascot-state.json`（`personal-agent/mascot@1`）。它只读本地投影，不直接操作账本。

## 开机自启（Windows，可选）

```powershell
powershell -ExecutionPolicy Bypass -File .\mascot\install-autostart.ps1
```

撤销：

```powershell
powershell -ExecutionPolicy Bypass -File .\mascot\install-autostart.ps1 -Remove
```

这个脚本只在当前用户的「启动」文件夹创建一个快捷方式，不需要管理员权限。

## 语言与自定义

默认中文。英文气泡/菜单：`start.cmd --lang en` 或 `python mascot.py --lang en`。主题由 Host 的状态文件 `theme` 字段继承，也可用 `--theme sprout|datawhale|lituan` 显式指定。

若要换成自己的形象，替换 `assets/<theme>/<state>/frame-00.png` 等 PNG 帧即可（当前 theme：`sprout`、`datawhale`、`lituan`）。运行时会按文件名排序循环播放四组状态：`idle`、`thinking`、`alert`、`happy`。`scripts/build_mascot_assets.py` 是开发时生成默认素材的脚本（需要 Pillow）；安装使用不需要它。
