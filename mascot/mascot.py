# -*- coding: utf-8 -*-

# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
"""小芽 / Datawhale 小鲸 / 栗团 — optional desktop companions for 主动式Personal agent 助理.

Runtime requirements: Python 3.9+ and Tkinter (bundled with the standard
Windows Python installer). All artwork is original and shipped as PNG frame
sequences. The mascot reads one small local projection written by the Host
plugin; it never calls a model itself and never opens a network connection.
"""
from __future__ import annotations

import argparse
import json
import os
import signal
import sys
import time
import webbrowser
from datetime import datetime, timezone
from pathlib import Path

import tkinter as tk
import tkinter.font as tkfont

try:
    import ctypes
    from ctypes import wintypes
    try:
        ctypes.windll.shcore.SetProcessDpiAwareness(1)
    except Exception:
        pass
except Exception:
    ctypes = None
    wintypes = None


APP_DIR = Path(__file__).resolve().parent
ASSETS_DIR = APP_DIR / "assets"
THEMES = {
    "sprout": {"zh": "小芽", "en": "Little Sprout"},
    "datawhale": {"zh": "Datawhale 小精灵", "en": "Datawhale whale"},
    "lituan": {"zh": "栗团", "en": "Lituan"},
}
STATE_NAMES = ("idle", "thinking", "alert", "happy")
FRAME_MS = {"idle": 180, "thinking": 145, "alert": 135, "happy": 105}
W, H = 280, 252
SPRITE_BOTTOM = 247
TRANSPARENT = "#ff00fe"
STALE_AFTER_SECONDS = 180


def default_home() -> Path:
    override = os.environ.get("PERSONAL_AGENT_HOME")
    return Path(override).expanduser() if override else Path.home() / ".personal-agent"


MASCOT_HOME = default_home()
STATE_PATH = Path(os.environ.get("PERSONAL_AGENT_MASCOT_STATE", str(MASCOT_HOME / "mascot-state.json"))).expanduser()
POS_PATH = MASCOT_HOME / "mascot-position.json"
PID_PATH = MASCOT_HOME / "mascot.pid"
LOG_PATH = MASCOT_HOME / "mascot.log"

TEXT = {
    "zh": {
        "title": "{name} · 主动式Personal agent 助理",
        "bubble": "有 {n} 件事等你～",
        "open": "打开 DeepSeek Harness",
        "refresh": "立即刷新",
        "quit": "退出小精灵",
        "missing": "未找到 DeepSeek Harness 主窗口。请先启动 DSH，或从右键菜单重试。",
    },
    "en": {
        "title": "{name} · Proactive personal agent assistant",
        "bubble": "{n} thing{plural} need you~",
        "open": "Open DeepSeek Harness",
        "refresh": "Refresh now",
        "quit": "Quit mascot",
        "missing": "Could not find the DeepSeek Harness window. Start DSH first, or retry from the menu.",
    },
}


def read_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return None


def pid_alive(pid: int) -> bool:
    if sys.platform.startswith("win") and ctypes is not None and wintypes is not None:
        handle = None
        try:
            kernel32 = ctypes.windll.kernel32
            kernel32.OpenProcess.restype = ctypes.c_void_p
            handle = kernel32.OpenProcess(0x1000, False, int(pid))  # PROCESS_QUERY_LIMITED_INFORMATION
            if not handle:
                return False
            exit_code = wintypes.DWORD()
            if not kernel32.GetExitCodeProcess(handle, ctypes.byref(exit_code)):
                return False
            return exit_code.value == 259  # STILL_ACTIVE
        except Exception:
            return False
        finally:
            if handle:
                try:
                    ctypes.windll.kernel32.CloseHandle(handle)
                except Exception:
                    pass
    try:
        os.kill(pid, 0)
        return True
    except Exception:
        return False


def age_seconds(iso_value) -> float:
    if not isinstance(iso_value, str) or not iso_value:
        return 10**9
    try:
        text = iso_value.replace("Z", "+00:00")
        parsed = datetime.fromisoformat(text)
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)
        return (datetime.now(timezone.utc) - parsed.astimezone(timezone.utc)).total_seconds()
    except Exception:
        return 10**9


def rounded_rect(canvas: tk.Canvas, x1, y1, x2, y2, r, **kw):
    pts = [
        x1 + r, y1, x2 - r, y1, x2, y1, x2, y1 + r,
        x2, y2 - r, x2, y2, x2 - r, y2, x1 + r, y2,
        x1, y2, x1, y2 - r, x1, y1 + r, x1, y1,
    ]
    return canvas.create_polygon(pts, smooth=True, splinesteps=24, **kw)


class SpriteApp:
    def __init__(self, state_path: Path, lang: str = "zh", theme: str = "sprout"):
        self.lang = lang if lang in TEXT else "zh"
        self.theme = theme if theme in THEMES else "sprout"
        self.theme_name = THEMES[self.theme][self.lang]
        self.theme_assets = ASSETS_DIR / self.theme
        self.strings = dict(TEXT[self.lang])
        self.strings["title"] = self.strings["title"].format(name=self.theme_name)
        self.state_path = state_path
        self.snapshot = None
        self.pending = 0
        self.online = False
        self._had_snapshot = False
        self._last_key = None
        self._hover = False
        self._override = None
        self._override_until = 0.0
        self._anim_state = None
        self._anim_index = 0
        self._frame_due = 0.0
        self._sprite_item = None
        self._press = None
        self._drag = None
        self._moved = False
        self._closing = False

        MASCOT_HOME.mkdir(parents=True, exist_ok=True)
        self.root = tk.Tk()
        self.root.title(self.strings["title"])
        self.root.overrideredirect(True)
        self.is_windows = sys.platform.startswith("win")
        self.canvas_bg = TRANSPARENT if self.is_windows else "#EDF8F4"
        self.root.configure(bg=self.canvas_bg)
        if self.is_windows:
            try:
                self.root.wm_attributes("-transparentcolor", TRANSPARENT)
            except Exception:
                pass
        try:
            self.root.wm_attributes("-topmost", True)
        except Exception:
            pass
        try:
            if not self.is_windows:
                self.root.wm_attributes("-alpha", 0.98)
        except Exception:
            pass

        self.canvas = tk.Canvas(self.root, width=W, height=H, bg=self.canvas_bg, highlightthickness=0, bd=0, cursor="hand2")
        self.canvas.pack()
        self.font_family = self._pick_font()
        self.animations = self._load_animations()

        try:
            icon = tk.PhotoImage(file=str(self.theme_assets / "icon.png"))
            self._icon = icon
            self.root.iconphoto(True, icon)
        except Exception:
            pass

        self._set_initial_position()
        self.menu = tk.Menu(self.root, tearoff=0)
        self.menu.add_command(label=self.strings["open"], command=self._menu_open)
        self.menu.add_command(label=self.strings["refresh"], command=self.force_refresh)
        self.menu.add_separator()
        self.menu.add_command(label=self.strings["quit"], command=self.quit)

        self.canvas.bind("<ButtonPress-1>", self.on_press)
        self.canvas.bind("<B1-Motion>", self.on_drag)
        self.canvas.bind("<ButtonRelease-1>", self.on_release)
        self.canvas.bind("<Button-3>", self.on_context)
        self.canvas.bind("<Enter>", self.on_enter)
        self.canvas.bind("<Leave>", self.on_leave)
        self.root.protocol("WM_DELETE_WINDOW", self.quit)

        self.paint()
        self.root.after(60, self.tick)
        self.root.after(30, self.animate)

    def _pick_font(self) -> str:
        candidates = ["Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", "WenQuanYi Micro Hei", "Segoe UI", "Arial"]
        try:
            available = set(tkfont.families())
            for name in candidates:
                if name in available:
                    return name
        except Exception:
            pass
        return candidates[0]

    def _load_animations(self):
        out = {}
        for state in STATE_NAMES:
            frames = []
            folder = self.theme_assets / state
            for path in sorted(folder.glob("frame-*.png")):
                try:
                    frames.append(tk.PhotoImage(file=str(path)))
                except Exception as exc:
                    self.log(f"cannot load {path.name}: {exc!r}")
            if frames:
                out[state] = frames
        if "idle" not in out:
            self.log("no idle frames found in assets; using a simple fallback drawing")
            return {}
        for state in STATE_NAMES:
            out.setdefault(state, out["idle"])
        return out

    def _set_initial_position(self):
        sw = self.root.winfo_screenwidth()
        sh = self.root.winfo_screenheight()
        x = y = None
        saved = read_json(POS_PATH)
        if isinstance(saved, dict):
            try:
                x, y = int(saved.get("x")), int(saved.get("y"))
            except Exception:
                x = y = None
        if x is None or y is None or x < -W + 60 or y < 0 or x > sw - 90 or y > sh - 90:
            x = sw - W - 26
            y = sh - H - 92
        self.x, self.y = x, y
        self.root.geometry("%dx%d+%d+%d" % (W, H, x, y))

    def save_position(self):
        try:
            POS_PATH.parent.mkdir(parents=True, exist_ok=True)
            POS_PATH.write_text(json.dumps({"x": int(self.x), "y": int(self.y)}), encoding="utf-8")
        except Exception:
            pass

    def log(self, text):
        try:
            if LOG_PATH.exists() and LOG_PATH.stat().st_size > 200_000:
                LOG_PATH.write_text("", encoding="utf-8")
            with LOG_PATH.open("a", encoding="utf-8") as handle:
                handle.write(time.strftime("%Y-%m-%d %H:%M:%S ") + str(text) + "\n")
        except Exception:
            pass

    # ----- state machine -----
    def _base_state(self):
        return "alert" if self.online and self.pending > 0 else "idle"

    def _state(self):
        if self._override and time.time() < self._override_until:
            return self._override
        if self._hover:
            return "thinking"
        return self._base_state()

    def _set_override(self, state, seconds):
        self._override = state
        self._override_until = time.time() + seconds

    def tick(self):
        if self._closing:
            return
        try:
            changed = False
            try:
                stat = self.state_path.stat()
                key = (stat.st_mtime_ns, stat.st_size)
            except FileNotFoundError:
                key = None
            if key != self._last_key:
                data = read_json(self.state_path) if key is not None else None
                if isinstance(data, dict) and data.get("schema") == "personal-agent/mascot@1":
                    self._apply_snapshot(data)
                    self._last_key = key
                    changed = True
                elif key is None:
                    self._last_key = key
                    self.snapshot = None
                    self.pending = 0
                    self._had_snapshot = False
                    changed = True
                else:
                    self._last_key = key
            online_now = bool(self.snapshot) and age_seconds(self.snapshot.get("updatedAt")) <= STALE_AFTER_SECONDS and self.snapshot.get("online", True) is not False
            if online_now != self.online:
                self.online = online_now
                if not online_now:
                    self.pending = 0
                changed = True
            if changed:
                self.paint()
        except Exception as exc:
            self.log(f"tick error: {exc!r}")
        self.root.after(1000, self.tick)

    def _apply_snapshot(self, data):
        old = self.pending if self._had_snapshot and self.online else None
        snapshot_online = data.get("online", True) is not False and age_seconds(data.get("updatedAt")) <= STALE_AFTER_SECONDS
        pending = int(data.get("pending") or 0) if snapshot_online else 0
        self.snapshot = data
        self.online = snapshot_online
        self.pending = pending
        self._had_snapshot = True
        if old is not None and pending > old:
            self._set_override("happy", 0.9)
            try:
                self.root.bell()
            except Exception:
                pass

    def force_refresh(self):
        self._last_key = None
        self.tick()

    # ----- drawing -----
    def paint(self):
        c = self.canvas
        c.delete("all")
        self._sprite_item = None
        self._anim_state = None
        show_bubble = self.online and self.pending > 0
        if show_bubble:
            x1, y1, x2, y2 = 16, 4, 264, 50
            c.create_polygon(166, 47, 186, 70, 147, 47, fill="#D8C8A8", outline="", tags=("bubble",))
            rounded_rect(c, x1, y1 + 2, x2, y2 + 2, 19, fill="#E7DDC6", outline="", tags=("bubble",))
            rounded_rect(c, x1, y1, x2, y2, 19, fill="#FFFCF3", outline="#DECFAF", width=1.5, tags=("bubble",))
            c.create_polygon(166, 46, 186, 68, 147, 46, fill="#FFFCF3", outline="", tags=("bubble",))
            if self.lang == "en":
                msg = self.strings["bubble"].format(n=self.pending, plural="" if self.pending == 1 else "s")
            else:
                msg = self.strings["bubble"].format(n=self.pending)
            c.create_text(W // 2, (y1 + y2) // 2, text=msg, font=(self.font_family, 11, "bold"), fill="#5B4A32", tags=("bubble",))

        c.create_oval(82, 239, 198, 251, fill="#DCE9E3", outline="", tags=("shadow",))
        anim = self.animations.get(self._state()) or self.animations.get("idle")
        if anim:
            self._sprite_item = c.create_image(W // 2, SPRITE_BOTTOM, anchor="s", image=anim[0], tags=("sprite",))
        else:
            # Fallback if a user deletes assets: still draggable and clickable.
            c.create_oval(80, 80, 200, 230, fill="#7AD6B9", outline="#2B7F70", width=3, tags=("sprite",))
            c.create_text(W // 2, 142, text="•ᴗ•", font=(self.font_family, 24), fill="#17443D", tags=("sprite",))

    def animate(self):
        if self._closing:
            return
        now = time.monotonic()
        state = self._state()
        anim = self.animations.get(state) or self.animations.get("idle")
        if anim and self._sprite_item is not None:
            if self._anim_state != state:
                self._anim_state = state
                self._anim_index = 0
                self._frame_due = now
            if now >= self._frame_due:
                try:
                    self.canvas.itemconfigure(self._sprite_item, image=anim[self._anim_index % len(anim)])
                except Exception:
                    pass
                self._frame_due = now + FRAME_MS.get(state, 160) / 1000.0
                self._anim_index = (self._anim_index + 1) % len(anim)
        self.root.after(30, self.animate)

    # ----- interactions -----
    def on_enter(self, _event):
        self._hover = True

    def on_leave(self, _event):
        self._hover = False

    def on_press(self, event):
        self._press = (event.x_root, event.y_root)
        self._drag = (event.x_root - self.x, event.y_root - self.y)
        self._moved = False

    def on_drag(self, event):
        if not self._press:
            return
        if abs(event.x_root - self._press[0]) + abs(event.y_root - self._press[1]) > 4:
            self._moved = True
        self.x = event.x_root - self._drag[0]
        self.y = event.y_root - self._drag[1]
        self.root.geometry("+%d+%d" % (self.x, self.y))

    def on_release(self, _event):
        if self._moved:
            self.save_position()
            self._press = None
            return
        self._press = None
        self._set_override("happy", 0.76)
        self.root.after(330, self.open_dsh)

    def on_context(self, event):
        self._set_override("thinking", 2.4)
        try:
            self.menu.tk_popup(event.x_root, event.y_root)
        finally:
            try:
                self.menu.grab_release()
            except Exception:
                pass

    def _menu_open(self):
        self.root.after(20, self.open_dsh)

    # ----- bring DSH to front -----
    def _process_path(self, pid):
        if ctypes is None:
            return ""
        try:
            k32 = ctypes.windll.kernel32
            k32.OpenProcess.restype = ctypes.c_void_p
            handle = k32.OpenProcess(0x1000, False, int(pid))
            if not handle:
                return ""
            try:
                buf = ctypes.create_unicode_buffer(1024)
                size = ctypes.c_ulong(1024)
                if k32.QueryFullProcessImageNameW(handle, 0, buf, ctypes.byref(size)):
                    return buf.value
            finally:
                k32.CloseHandle(handle)
        except Exception:
            pass
        return ""

    def _find_dsh_windows(self):
        if ctypes is None or not wintypes:
            return []
        user32 = ctypes.windll.user32
        found = []
        seen = set()

        @ctypes.WINFUNCTYPE(ctypes.c_bool, wintypes.HWND, wintypes.LPARAM)
        def callback(hwnd, _lparam):
            try:
                if hwnd in seen:
                    return True
                seen.add(hwnd)
                pid = wintypes.DWORD()
                user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
                if not pid.value or pid.value == os.getpid():
                    return True
                path = self._process_path(pid.value).lower()
                if path.endswith("deepseek harness.exe"):
                    buf = ctypes.create_unicode_buffer(512)
                    user32.GetWindowTextW(hwnd, buf, 512)
                    title = buf.value
                    rect = wintypes.RECT()
                    user32.GetWindowRect(hwnd, ctypes.byref(rect))
                    area = max(0, rect.right - rect.left) * max(0, rect.bottom - rect.top)
                    score = area + (10**9 if "DeepSeek Harness" in title else 0) + (10**8 if user32.IsWindowVisible(hwnd) else 0)
                    found.append((score, hwnd))
            except Exception:
                pass
            return True

        try:
            user32.EnumWindows(callback, 0)
        except Exception:
            pass
        found.sort(reverse=True)
        return [item[1] for item in found]

    def _focus_window(self, hwnd):
        if ctypes is None:
            return False
        try:
            user32 = ctypes.windll.user32
            if user32.IsIconic(hwnd):
                user32.ShowWindow(hwnd, 9)
            else:
                user32.ShowWindow(hwnd, 5)
            foreground = user32.GetForegroundWindow()
            fg_tid = user32.GetWindowThreadProcessId(foreground, None)
            target_tid = user32.GetWindowThreadProcessId(hwnd, None)
            attached = False
            if fg_tid and target_tid and fg_tid != target_tid:
                attached = bool(user32.AttachThreadInput(fg_tid, target_tid, True))
            ok = bool(user32.SetForegroundWindow(hwnd))
            user32.BringWindowToTop(hwnd)
            try:
                user32.SetFocus(hwnd)
            except Exception:
                pass
            if attached:
                user32.AttachThreadInput(fg_tid, target_tid, False)
            if not ok:
                try:
                    user32.SwitchToThisWindow(hwnd, True)
                except Exception:
                    pass
            return bool(user32.GetForegroundWindow() == hwnd)
        except Exception as exc:
            self.log(f"focus error: {exc!r}")
            return False

    def _fallback_exe(self):
        candidates = []
        if os.environ.get("DSH_EXE"):
            candidates.append(Path(os.environ["DSH_EXE"]).expanduser())
        local = os.environ.get("LOCALAPPDATA")
        if local:
            candidates.append(Path(local) / "Programs" / "DeepSeekHarness" / "DeepSeek Harness.exe")
        candidates.append(Path.home() / "AppData" / "Local" / "Programs" / "DeepSeekHarness" / "DeepSeek Harness.exe")
        for candidate in candidates:
            if candidate.is_file():
                return candidate
        return None

    def open_dsh(self):
        opened = False
        if self.is_windows and ctypes is not None:
            windows = self._find_dsh_windows()
            if windows and self._focus_window(windows[0]):
                self.log("brought DeepSeek Harness to the foreground")
                opened = True
            else:
                exe = self._fallback_exe()
                if exe:
                    try:
                        os.startfile(str(exe))  # type: ignore[attr-defined]
                        opened = True
                    except Exception as exc:
                        self.log(f"start DSH failed: {exc!r}")
        if not opened and self.snapshot and isinstance(self.snapshot.get("openUrl"), str):
            try:
                webbrowser.open(self.snapshot["openUrl"])
                opened = True
            except Exception as exc:
                self.log(f"open URL failed: {exc!r}")
        if not opened:
            try:
                import tkinter.messagebox as messagebox
                messagebox.showinfo(self.strings["title"], self.strings["missing"], parent=self.root)
            except Exception:
                pass

    def quit(self):
        if self._closing:
            return
        self._closing = True
        self.save_position()
        try:
            self.root.destroy()
        except Exception:
            pass
        try:
            if PID_PATH.exists() and PID_PATH.read_text(encoding="utf-8").strip() == str(os.getpid()):
                PID_PATH.unlink()
        except Exception:
            pass


def stop_existing() -> bool:
    try:
        pid = int(PID_PATH.read_text(encoding="utf-8").strip())
        if pid != os.getpid() and pid_alive(pid):
            os.kill(pid, signal.SIGTERM)
            print("stopped", pid)
            return True
    except Exception:
        pass
    return False


def main():
    parser = argparse.ArgumentParser(description="Little Sprout / Datawhale / Lituan desktop mascot for Personal Agent")
    parser.add_argument("--state", help="path to mascot-state.json (defaults to ~/.personal-agent/mascot-state.json)")
    parser.add_argument("--lang", choices=("zh", "en"), default="zh", help="bubble and menu language")
    parser.add_argument("--theme", choices=tuple(THEMES), default=None, help="mascot theme: sprout, datawhale or lituan")
    parser.add_argument("--stop", action="store_true", help="stop an already running mascot")
    args = parser.parse_args()

    MASCOT_HOME.mkdir(parents=True, exist_ok=True)
    if args.stop:
        stop_existing()
        return
    if PID_PATH.exists():
        try:
            old = int(PID_PATH.read_text(encoding="utf-8").strip())
            if old != os.getpid() and pid_alive(old):
                return
        except Exception:
            pass
    PID_PATH.write_text(str(os.getpid()), encoding="utf-8")
    state_path = Path(args.state).expanduser() if args.state else STATE_PATH
    theme = args.theme
    if theme not in THEMES:
        snapshot = read_json(state_path)
        theme = snapshot.get("theme") if isinstance(snapshot, dict) else None
    if theme not in THEMES:
        theme = "sprout"
    try:
        app = SpriteApp(state_path=state_path, lang=args.lang, theme=theme)
        app.log(f"{app.theme_name} started (theme={theme})")
        app.root.mainloop()
    except Exception as exc:
        try:
            with LOG_PATH.open("a", encoding="utf-8") as handle:
                handle.write(time.strftime("%Y-%m-%d %H:%M:%S ") + "fatal: " + repr(exc) + "\n")
        except Exception:
            pass
        raise
    finally:
        try:
            if PID_PATH.exists() and PID_PATH.read_text(encoding="utf-8").strip() == str(os.getpid()):
                PID_PATH.unlink()
        except Exception:
            pass


if __name__ == "__main__":
    main()
