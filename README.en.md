# Proactive personal agent assistant

> Share a goal. Keep the next step moving.

A local-first, task-agnostic personal agent framework for **DeepSeek Harness (DSH)**. It remembers what you want to move forward, advances it only inside explicit authorisation and budgets, nudges you when useful, pauses for your decisions, and ships with an original desktop companion called **Little Sprout**.

中文主文档：[README.md](README.md)

![Little Sprout connected to task, reminder and decision cards](docs/preview.svg)

Compatible with **DSH Desktop 0.4.0-rc.1**. The framework ships with an **empty ledger**: there are no sample tasks, projects, domains or personal defaults.

## What it does

- **Bounded proactive advancement** — authorise a task for N rounds. A local heartbeat starts one round only when daily budget, cooldown and quiet hours allow. The assistant works in your workspace using DSH tools, then must finish with a checkpoint: `queued`, `waiting`, `review` or `paused`. A lease pauses a round that never reports back. Only you can mark a task `done`.
- **Reminders and tips without token cost** — timed reminders, snoozing, due-soon and overdue alerts, missing-next-step tips, stalled-task nudges and an optional daily focus. Duplicate rules are suppressed, stale alerts auto-archive, and background rule ticks never call a model.
- **Decisions that resume work** — when blocked by a choice or missing approval, the assistant creates a decision in your inbox with up to four options and trade-offs. It waits. Your answer can put the task back in the queue for its next round. The assistant may only record an answer you explicitly gave.
- **Briefs and quadrants** — a Briefs tab shows Today, This week, and an importance × urgency Eisenhower grid. These views are calculated live from the ledger, never mutate tasks, and never call a model.
- **Natural-language task drafting** — in New task, write a sentence and click **Draft this task for me**. One explicit one-shot call to the default DSH model fills a reviewable draft of title, outcome, next step, done-when criteria, priority, due date, tags and notes. It never creates the task by itself.
- **Contextual chat, safe Markdown and editable artifacts** — every expanded task has an inline conversation with the assistant; each notice can open its own. Messages carry a task/notice context tag into the same dedicated session and also appear in Assistant. Assistant replies render Markdown (lists, bold, strikethrough, `==highlight==`, `!!red risk!!`, `++green advice++`, tables, code and safe links) without executing raw HTML. Recorded task artifacts are listed under **Generated artifacts**: click to preview Markdown/text/image/PDF/XLSX (PDF via the browser's built-in viewer; built-in offline XLSX reader, first 200 rows × 30 columns per sheet); UTF-8 text/Markdown/code files up to 1 MB can be edited and saved in place with an mtime/size conflict guard. For XLSX, PDF and other binaries, send an instruction to the assistant, which edits in the workspace and reports back.
- **A real workbench** — the sidebar **Personal Agent** panel has Overview, Briefs, Tasks, Notices, Decisions, Assistant and Settings views. It follows DSH light/dark theme tokens and reflows on narrow windows. All static labels are localised in Chinese and English.
- **One dedicated assistant session** — `Personal Agent · 主动助理` has seven compact `pa_*` tools and a scoped guide. No plugin prompt or tool is injected into any other session.
- **Desktop mascots, controlled from the plugin** — start or stop the mascot right from the Personal Agent header. Choose the original **Little Sprout**, the **Datawhale whale** or the original **Lituan** in Settings; switching while running restarts it with the new character. Each has four animated states, a pending-count bubble, drag and position memory, click-to-focus DSH, a right-click menu and an optional Windows startup shortcut. It reads one local state projection; it never calls a model.
- **Local and quiet** — everything is stored in DSH's local `storage-domain` (`personal_agent`). There is no telemetry or CDN dependency. GitHub is contacted only for updates: opening this plugin's detail page in Plugins (or clicking **Check for updates**) runs a read-only `git ls-remote` to read release tags, and confirming an update downloads the new version through DSH Plugin Manager. No task data is sent and no token is needed for the check.
- **Direct updates inside DSH Plugins** — the Personal Agent bundle detail page has **Check for updates** / **Update to vX.Y.Z** with a confirmation dialog. DSH's own plugin manager handles removal, installation, reload and rollback. Git installs pinned to a commit and registry installs use its native update path; older unpinned `github:owner/repo` installs are migrated once to a pinned release automatically. Linked local checkouts are clearly marked as not self-updating.

![Little Sprout states](docs/mascot-preview.png)

![Datawhale whale states](docs/mascot-preview-datawhale.png)

![Lituan states](docs/mascot-preview-lituan.png)

**Lituan (栗团)** is a redesigned original **pixel-art star bunny**: honey-apricot fur, strawberry-tipped long ears, a mint star hair clip, cream belly and a round pom tail. It is drawn pixel by pixel on a 44 × 46 logical grid, nearest-neighbour scaled 4× for frames and 3× to a crisp 132 × 138 icon. The character, palette and ears are original; no external images or existing character assets are used.

The animation borrows only broad performance grammar — perked or tilted mood ears, a light bouncy rhythm, a thinking head-tilt, wide-eyed surprise, raised paws and star confetti. All 32 frames are built by `scripts/lituan_pixel.py`: breathing and blinking at idle, one ear tilted with drifting sparks while thinking, upright ears with wide eyes and a pixel `!` for alerts, and an eight-frame star-confetti jump when happy.

## Install

No build, no `npm install`, no Python package install, no API key.

### Install directly from the DSH Plugins page (recommended)

No ZIP download or `git clone` is needed:

1. Open DeepSeek Harness → **Plugins** → **Add plugin** (top right).
2. Paste the GitHub repository URL: <https://github.com/mlw67/proactive-personal-assistant> (`github:mlw67/proactive-personal-assistant` also works). Click **Install**. The default source is usually fine; if GitHub is slow, follow the dialog's option to switch mirrors. DSH installs and activates `dsh-proactive-personal-assistant` directly.
3. Click **Personal Agent** in the left sidebar. You should see the blank “Give your first goal somewhere to grow” welcome, with no seeded tasks. A new session, **`Personal Agent · 主动助理`**, appears in the session list. If not, verify the plugin is enabled, then fully quit and reopen DSH.
4. **Optional mascot** — open **Personal Agent** and use the **Start mascot / Stop mascot** button in the header, or switch between Little Sprout, the Datawhale whale and original Lituan in Settings. Manual launch (requires local source) is also available:
   - Windows: double-click `mascot/start.cmd` (or `start.cmd --theme datawhale`).
   - macOS / Linux: run `sh mascot/start.sh` (needs Python 3.9+ with Tk).
   - Windows auto-start: run `powershell -ExecutionPolicy Bypass -File .\mascot\install-autostart.ps1`; add `-Remove` to undo.

### Install from a local folder (development / offline)

Download and extract the Release ZIP, or `git clone https://github.com/mlw67/proactive-personal-assistant.git`; then use **Add plugin** and choose the repository root containing `package.json`. DSH links this local bundle and activates it. Normal users should prefer the GitHub URL flow above.

To uninstall, disable or remove the plugin in Plugins; stop the mascot with `mascot/stop.cmd` / `stop.sh` and remove its optional startup shortcut. Removing the plugin does not erase your `personal_agent` ledger; if DSH asks whether to keep data, keep it.

### Upgrading an existing install

1. **Starting with v1.3.0, open Plugins → Installed → Proactive Personal Agent and update from its detail page.** The action row shows **Check for updates** or **Update to vX.Y.Z**:
   - Opening the detail checks the newest stable release once; **Check for updates** runs it again.
   - When a newer version is offered, click **Update to vX.Y.Z**, then **Update now** in the confirmation dialog.
   - DSH Plugin Manager removes the old version, installs the new release, reloads, and attempts rollback if installation fails. Pinned Git and registry installs use native `updateBundle`. Older unpinned `github:owner/repo` installs are migrated automatically to a commit-pinned install and use the native path afterwards. Linked local source checkouts are clearly reported as not self-updatable.
   - Follow any prompt to refresh or **fully quit and reopen DeepSeek Harness**, especially when a restart is reported (for example when Host HMR is unavailable). A page refresh alone is not enough to load Host code.
2. **Users still on v1.0.4 or earlier, or currently blocked as v1.3.5, must manually update to v1.4.0 (or newer) one last time**: re-add the GitHub URL in **Add plugin** (or remove the old version first if no update action exists). Removing it does not delete the `personal_agent` ledger; keep the data if asked. After a build with this feature is installed and restarted, future updates are available directly from the bundle detail page.
3. **After upgrading DSH 0.3.x to 0.4.0-rc.1, an error like `dsh-proactive-personal-assistant@1.3.5` is incompatible with DSH 0.4.0-rc.1 (requires `engines.dsh ^0.3.0-rc.4`)**: that is the old plugin's compatibility declaration, and DSH 0.4 also removed `Workspace.path`; install **v1.4.0**. If the plugin detail page still opens, use **Update to v1.4.0**. If the plugin was skipped and no update control is available, reinstall v1.4.0 from **Add plugin** as above, then **fully quit and reopen DSH**.
4. After updating, confirm that Settings shows version `1.4.0`. If the UI is newer than the running Host, the top banner asks for a full restart; other old-Host symptoms include `未知操作: mascot_start` or the old artifact view.

> Update checks only read GitHub tags. If the network is unavailable the page reports that it cannot reach GitHub; tasks, reminders and artifact previews keep working, and you can still reinstall manually as above.

## First use

1. Select **New task**. You can start with the **Turn a sentence into a task draft** box: describe what you want in plain language and click **Draft this task for me**. The draft fills the form but never creates the task — review it and create it yourself. Fields not mentioned in your text are reported as missing rather than invented. Or fill the title and optional outcome, next action, done-when criteria, due date and tags directly. Keep “Let the assistant advance this” off for an ordinary reminder-only task.
2. Open the task to edit it, mark it **done**, send it back, or **hand it to the assistant**. Granting autonomy creates a round allowance; you can stop it at any time.
3. Use **Notices → New reminder** for a timed reminder, or talk to the assistant in the dedicated session / **Assistant** tab. Chat cannot create or change tasks unless you clearly ask it to.
4. When a round produces a result, the task lands in **Awaiting you**. Confirm it or send it back. When the assistant needs a choice, it lands in **Decisions**. Nothing else starts until budget, cooldown, quiet hours and your authorisation all allow it.

Open **Briefs** for Today's top three, this week's status and due/completed summary, or the four-quadrant view (important = P0/P1; urgent = overdue or due today; paused/done stay out).

Expand a task and use **Talk this through with the assistant** at the bottom (three starter prompts included), or open **Talk to assistant** on any notice. Threads are tagged with the task/notice ID so they stay together in Assistant too. Open **Generated artifacts** → any file to preview; switch to **Edit** for Markdown/text/code, or type an instruction under **Ask the assistant to change this artifact** for XLSX, PDF and binaries.

## Install footprint and token design

| Area | Cost |
| --- | --- |
| Install | Paste the GitHub URL in Add plugin (or link a local folder); no build script, runtime npm dependencies or daemon |
| Background rule tick | Local JavaScript only; zero model calls |
| Briefs / quadrants | Pure local aggregation; no model calls |
| Other DSH sessions | Zero plugin prompt text, zero `pa_*` tools |
| Dedicated assistant session | Seven scoped tools plus a ~750-character guide |
| Model snapshot | Compact counts/focus/open decisions by default; task scope or explicit list only when requested |
| Authorised rounds | One tiny wake instruction per round; bounded by per-task rounds, daily limit, cooldown, quiet hours and lease |
| Draft task | One short one-shot call only when you click the button; inputs stay local until sent to your configured provider |
| Inline task / notice chat | One model call only when you send; normal DSH session quota applies |
| Artifact preview | Local only; Markdown/text/image and an offline XLSX preview. No model call |

The budget counts proactive wake rounds, not a hard monetary limit. Tool calls, subagents and model quota inside a round are governed by DSH and your provider.

## Settings

Editable in the workbench and persisted in the local ledger:

| Setting | Default |
| --- | --- |
| Daily proactive round limit | 8 |
| Minimum minutes between rounds | 20 |
| Rounds per new authorisation | 5 |
| Lease per round (minutes) | 20 |
| Quiet hours | on, 23:00–07:00 |
| Due-soon window | 24 hours |
| Stale threshold | 2 days without update |
| Daily focus | on, from 09:00 local time |
| Mascot character | Little Sprout (original); selectable Datawhale whale or original pixel-art Lituan |

Advanced users may set `workspaceDir`, `tickMs`, `mascotStatePath` and initial values in the installed profile's Cordis config. By default the assistant uses the first workspace reported by DSH. Initial config defaults are written once; later workbench edits stay in the ledger.

## Privacy, boundaries and limits

- Ledger tables: `tasks`, `notices`, `decisions`, `runs`, `events` in local storage-domain `personal_agent`.
- Mascot projection: `~/.personal-agent/mascot-state.json`; position, PID and log live beside it. No content leaves your machine through this plugin.
- The control plane enforces ledger-level rules: models cannot set `done`, change scope fields in an active round, exceed round budgets, skip checkpoints, or self-authorise. **It is not an OS sandbox.** DSH permissions, workspace boundaries, approvals and provider quotas still govern real tool powers. Do not grant authority or capabilities you would not want the assistant to exercise.
- DSH must be running for proactive rounds and reminders. One assistant session runs at a time, and at most one autonomy round is active globally.
- No built-in calendar/mail/message sync. Extend through DSH tools or skills under your own permissions.
- Task drafting requires a configured DSH default model; if no model is available it returns a clear error and creates nothing.
- The mascot is fully verified on Windows; on other systems Tk behaviour and focus/open fallbacks depend on the desktop environment.
- Starting or switching the mascot from the workbench requires local Python 3.9+ with Tkinter. The plugin only stops the process recorded in its own `mascot.pid`. The Datawhale name and character belong to their respective rights holder; follow their brand guidance.
- Compatible with DSH Desktop 0.4.0-rc.1 (v1.4.0 and newer; v1.3.5 and earlier target DSH 0.3.x); rapid harness changes may require updates.

## Development

```bash
npm test       # plain Node; no install needed
npm run check  # manifest, locale, artwork, frames, package independence
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/AUTONOMY-PROTOCOL.md](docs/AUTONOMY-PROTOCOL.md), [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md), [docs/VERIFICATION.md](docs/VERIFICATION.md) and [mascot/README.md](mascot/README.md). Regenerating the mascot frames requires Pillow, but installing and using the mascot does not.

## License

**Mozilla Public License 2.0 ([MPL-2.0](LICENSE))**.

You may use, modify, commercially use and redistribute this framework, including in a larger work with independent plugins or proprietary modules. If you modify and distribute a file that is Covered Software — for example `client.js`, `lib/*.js` or `mascot/mascot.py` — that file must remain available under MPL-2.0 with source and licence notice for recipients. New independent files may use other terms as long as they do not restrict rights in the Covered Software. MPL-2.0 includes an express patent grant. All original artwork, including Little Sprout and Lituan, is provided under the same licence in this repository; see [mascot/README.md](mascot/README.md) for replacement guidance.

**Datawhale whale note:** the Datawhale name, marks and character belong to Datawhale and their respective rights holder. They are not part of this project's copyright grant. The whale frames in this repository are a fan redraw based on the reference material you supplied; confirm and follow Datawhale's brand guidance before public redistribution or commercial use.

> History: the initial `v1.0.0` release was published under MIT. Starting with `v1.0.1`, the maintainer has relicensed the project under MPL-2.0. Copies already obtained under MIT remain usable under those MIT terms; later versions and modifications are distributed under MPL-2.0.
