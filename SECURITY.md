# Security and privacy

## Design baseline

- **Local data only.** The ledger lives in DSH's local `storage-domain` (`personal_agent`). The plugin has no telemetry, cloud API, external font/CDN or network request.
- **No secrets.** It reads no tokens, cookies or provider keys; model calls use the DSH runtime already configured by the user.
- **Owner-only mutations.** The POST action route is registered with DSH authentication and additionally requires an `owner` principal. GET is authenticated.
- **No HTML injection from user data.** UI uses React text nodes; the only raw style injection is a fixed, repository-owned stylesheet string.
- **Reviewable state files.** The mascot projection in `~/.personal-agent/` contains counts, task titles/next step and a local URL, not full notes, conversation transcripts or credentials. Set `mascotStatePath` or disable/stop the mascot if you do not want that local projection.
- **Least context.** The plugin's guide and seven tools exist only in the dedicated assistant session. Other sessions receive no plugin prompt/tool definitions.

## Authorization is not an OS sandbox

The engine enforces ledger invariants in code: models cannot mark a task `done`, change scope fields during an active round, start extra rounds beyond budget, bypass a checkpoint, or record an answer without a decision. These enforce the **task protocol**, not all effects in the physical world.

During authorised rounds the assistant can still use ordinary DSH tools available to its session (files, shell, web, subagents). What it may read/write/send is ultimately governed by DSH's permissions, approvals, workspace boundaries, network policy and the configured model provider. Do not authorise a task for proactive work if you would not allow the tools available in that session to make reasonable reversible progress on it.

The guide additionally says not to send external messages, publish, pay, delete or make other irreversible changes without explicit user authorisation. Treat this as defence in depth, not as an absolute security boundary.

## Token and cost notes

Per-task round limits and daily limits count **automatic wake rounds**. One round can use multiple tools or subagents; the model provider may bill accordingly. Use DSH budgets/provider controls and keep permissions narrow.

## Mascot

`mascot/mascot.py` uses Python's standard library and Tkinter. It reads a local JSON file, writes its own position/log/PID files, and may focus the DSH window or open a DSH-provided local URL. It makes no outbound requests. `start.cmd`, `stop.cmd`, and `install-autostart.ps1` are readable text; the autostart script creates only a current-user Startup shortcut and has a `-Remove` switch.

## Reporting a vulnerability

Please do not publish an exploitable issue with personal paths/tokens. Open a private GitHub security advisory on the repository if available, or contact the maintainers listed there. Include: affected version, DSH version, reproduction, impact and whether the issue is in the plugin's own code or in DSH's permission boundary.
