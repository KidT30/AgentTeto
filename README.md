# Autonomous Life Framework

**GitHub archive:** [resume instructions and milestone checkpoints](RESUME.md) · [original handoff pack](hermes-autonomous-life-handoff/START-HERE.md).

Version `0.1.0`. Milestone **1E: mock cognition**. Quiet Hollow is a deterministic, headless world with one bird, three locations, and three manually invoked actions. A credential-free mock can propose an action without executing it. The CLI still reports its initialized status and exits.

## Requirements

The engine ranges are `^24.12.0 || ^26.0.0`. The 1B compatibility matrix tested exact Node releases `24.12.0`, `26.0.0`, and `26.12.1` with npm. 1C–1E reran the gates on `26.12.1` only. Node `24.2.0` failed because `import.meta.main` was false for the directly executed TypeScript entry. Git is only needed for version control. The initial dependency install can use the npm registry; all project commands run without credentials or network services once dependencies are installed.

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

## Use the world in process

Use [`createInMemoryWorld()`](src/in-memory-world.ts) to call `observe()` and manually execute a primitive JSON string, for example `world.execute('{"actionId":"wait","arguments":{}}')`. Wren starts in the Nest at tick zero unless a seed provides another location or tick. To reset a test, create a fresh instance.

| Action ID | `arguments` | Result on success |
| --- | --- | --- |
| `move` | `{ locationId: 'pond' }` (a different known location) | Moves Wren |
| `wait` | `{}` | Stays in place |
| `inspect` | `{ objectId: 'straw-bundle' }` (a nearby object) | Reports a stored description without moving |

Successful actions advance the tick once. Invalid, stale or overflowed requests return a structured failure without changing the world. The world does not convert or serialize live inputs. Trusted callers may `JSON.stringify` their own `ActionProposal`; external replies should enter as JSON text and are validated again by the world. Duplicate keys follow `JSON.parse`: the last value wins and is the value that gets validated.

## Request a mock proposal

[`createMockCognitionProvider()`](src/mock-cognition-provider.ts) exposes `propose(snapshot): Promise<string | null>`. It tries `inspect`, `move`, and `wait` in a deterministic order rotated by the observed tick. It uses only supported actions and argument values advertised by the snapshot; unsupported or empty offerings can yield `null`. The mock never changes the observation or executes an action.

A development caller may manually hand a non-null proposal string to `world.execute(text)`, which still validates it against current state. There is no automatic execution, live model, persistent data, scheduler, or viewer. No `.env` is needed. See [progress](docs/PROGRESS.md), [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md), and [Pino references](docs/REFERENCES.md).
