# Autonomous Life Framework

Version `0.1.0`. Milestone **1B: world and cognition contracts**. The project defines the typed boundary for a Pino-inspired bird simulation. The CLI still reports its initialized status and exits; there is no simulation yet.

## Requirements

The engine ranges are `^24.12.0 || ^26.0.0`. Verified exact Node releases: `24.12.0`, `26.0.0`, and `26.12.1`, using npm. Other releases were not verified. Node `24.2.0` failed because `import.meta.main` was false for the directly executed TypeScript entry. Git is only needed for version control. The initial dependency install can use the npm registry; all project commands run without credentials or network services once dependencies are installed.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run typecheck
npm test
npm run dev
npm run build
npm start
```

`dev` runs the TypeScript entry point once. `build` emits JavaScript into `dist/`; `start` runs that build once. `npm test` discovers every `*.test.ts` under `tests/` with Node's built-in runner. Add new tests using that naming convention.

Expected CLI output from both entry points:

```text
Autonomous Life Framework
Version: 0.1.0
Status: Initialized
```

The contracts in [`src/contracts.ts`](src/contracts.ts) are types only, not validation of external data. There is no world, action execution, cognition provider, persistent data, scheduler, or viewer. No `.env` is needed. See [progress](docs/PROGRESS.md), [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md), and [Pino references](docs/REFERENCES.md).
