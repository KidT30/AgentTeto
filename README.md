# Autonomous Life Framework

Version `0.1.0`. Milestone **1A: project initialization**. A Pino-inspired bird simulation is the goal, not a feature of this version. This project currently reports its initialized status and exits.

## Requirements

Use Node.js 24.2+ in the 24.x line, or Node.js 26.x, with npm. Git is only needed for version control. The initial dependency install can use the npm registry; all project commands run without credentials or network services once dependencies are installed.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run typecheck
npm test
npm run dev
npm run build
npm start
```

`dev` runs the TypeScript entry point once. `build` emits JavaScript into `dist/`; `start` runs that build once. `test` runs the smoke tests with Node's built-in runner.

Expected CLI output from both entry points:

```text
Autonomous Life Framework
Version: 0.1.0
Status: Initialized
```

There is no world, action execution, cognition provider, persistent data, scheduler, or viewer. No `.env` is needed. See [progress](docs/PROGRESS.md), [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md), and [Pino references](docs/REFERENCES.md).
