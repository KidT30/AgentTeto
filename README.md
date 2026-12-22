# Autonomous Life Framework

Version `0.1.0`. Milestone **1C: observable in-memory world**. The project has one bird and three locations in a deterministic, headless world. The CLI still reports its initialized status and exits.

## Requirements

The engine ranges are `^24.12.0 || ^26.0.0`. The 1B compatibility matrix tested exact Node releases `24.12.0`, `26.0.0`, and `26.12.1` with npm. 1C reran the gates on `26.12.1`; the other versions were not rerun. Node `24.2.0` failed because `import.meta.main` was false for the directly executed TypeScript entry. Git is only needed for version control. The initial dependency install can use the npm registry; all project commands run without credentials or network services once dependencies are installed.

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

Use [`createInMemoryWorld()`](src/in-memory-world.ts) to call `observe()` in process. By default Wren is in the Nest at tick zero. An optional seed supplies `locationId` and `tick`; to reset a test, create a fresh instance. Action metadata is visible, but all execution requests return `not_implemented`. There is no cognition provider, persistent data, scheduler, or viewer. No `.env` is needed. See [progress](docs/PROGRESS.md), [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md), and [Pino references](docs/REFERENCES.md).
