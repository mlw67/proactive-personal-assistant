# Contributing

Contributions that keep the framework task-agnostic, local-first and cheap to install are welcome.

## Before you open a PR

1. Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/AUTONOMY-PROTOCOL.md](docs/AUTONOMY-PROTOCOL.md).
2. Keep concrete domain/task content out of the runtime, defaults, locale descriptions and documentation. Use neutral test fixtures only.
3. Do not weaken the guardrails: model tools must not set `done`, change scope during a running round, skip checkpoints, or create unbounded wake loops. If a new path needs more power, explain the threat model in the PR.
4. Do not add runtime third-party dependencies, network calls, CDN resources, or third-party artwork without a compatible licence and attribution. The default install should stay zero-build.
5. Update tests, both locale dictionaries (`ZH` and `EN` in `client.js` and the JSON metadata), README if user-visible behaviour changes, and `CHANGELOG.md`.

## Checks

```bash
npm test
npm run check
```

Both run with plain Node 22+ and no install. If you change the browser layout or interactive states, also report how you verified it in a real DSH installation (version, light/dark, narrow width, errors observed); unit tests do not render React.

## Style

- Host modules: ESM, 2-space indent, single quotes, no semicolons (existing style).
- Browser module: plain `React.createElement` / aliases, no JSX and no build step; keep it self-contained.
- Keep the assistant session guide short; long instructions belong in docs, not every model request.
- Explain why a rule exists in comments; avoid comments that merely restate code.

By contributing you agree that your contribution is licensed under the repository's MPL-2.0 licence. Original artwork contributions are covered by the same licence unless explicitly stated otherwise. Modified files of Covered Software are distributed under MPL-2.0; new independent files may carry other compatible terms without restricting rights in Covered Software.
