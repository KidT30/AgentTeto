# Milestone checkpoint

## 1E — Mock cognition provider: COMPLETE

- Verified implementation: `52165aa081587d3c5e5d2ec599200866bbc76928` on local `milestone/1E`. `main` stays at accepted 1D completion `1c547ce067e79392aa4865388d80dddcca30fd0d`.
- The stateless mock returns one serialized proposal or `null` using only the snapshot's advertised capabilities and choices. It never executes a proposal. The 1D world validator and CLI are unchanged.
- Offline on Node `26.12.1` / npm `12.2.2`: typecheck, build, 35/35 source and 35/35 compiled tests, and both CLI checks passed. Zero runtime dependencies. Focused independent review passed without blockers.
- Full [1E handoff](handoffs/1E.md) and [validation evidence](handoffs/evidence/1E-validation.txt). **Next: 1F — Not started. Explicit owner authorization required.**

## 1D — Validated action execution: COMPLETE

- Verified implementation: `ef5ea1aa9dfcf48cb80e207499e490dd72dded8e`. The completion commit `1c547ce067e79392aa4865388d80dddcca30fd0d` on `milestone/1D` was accepted into `main` by fast-forward before 1E.
- `move`, `wait`, and `inspect` execute through the sole `World.execute(proposalJson: string)` entry point. Raw values are rejected before interaction. Decoded JSON and current state are validated before an atomic update; failures do not move Wren or advance the tick.
- On Node `26.12.1` / npm `12.2.2`, offline typecheck, build, 28/28 source and 28/28 compiled tests, and both unchanged CLI checks passed. Zero runtime dependencies. One focused review of the corrected boundary passed.
- Full [1D handoff](handoffs/1D.md) and [validation evidence](handoffs/evidence/1D-validation.txt), including the earlier blocked boundary and WeakRef reproduction.

## 1C — Minimal in-memory world: COMPLETE

- Verified implementation: `c97daf2d74494d3e7254d6e1ceb75e23f2cb3580` on local `milestone/1C`. Its completion commit `657e1eb6df3eab79ff5f38fcff41c4e56680ebdc` is now the accepted `main` baseline.
- `createInMemoryWorld()` starts Wren in the Nest at tick zero. It supports a validated initial location/tick, deeply detached JSON observations, and context-specific action metadata. Requests return `not_implemented` without effects.
- Offline on Node `26.12.1` / npm `12.2.2`: typecheck and build passed; 12/12 source tests and 12/12 compiled tests passed; both existing CLI commands exited normally with exact expected output. Zero runtime dependencies.
- Full [1C handoff](handoffs/1C.md) and [validation evidence](handoffs/evidence/1C-validation.txt).

## 1B — Basic world and creature interfaces: COMPLETE

- The typed world/cognition boundary is in `src/contracts.ts`. The world advertises available actions and owns outcomes; cognition receives a detached read-only snapshot and proposes an action or nothing. Message types are JSON-shaped; they do not validate untrusted input at runtime.
- `npm test` discovers all `tests/**/*.test.ts`. Runtime dependencies remain zero. `src/index.ts` and its initialized CLI behavior are unchanged.
- Passed typecheck, build, 5/5 source tests, 5/5 compiled tests, and exact CLI-output checks offline on Node `24.12.0`, `26.0.0`, and `26.12.1`. Node `24.2.0` failed direct TypeScript CLI detection and is no longer declared supported. Other releases were not verified.
- Full [1B handoff](handoffs/1B.md) and [validation evidence](handoffs/evidence/1B-validation.txt). Verified checkpoint: local `milestone/1B`; use `git log --diff-filter=A -1 --format=%H -- docs/handoffs/1B.md` to identify the completion commit.
- 1B did not implement a world, runtime validation, provider, or networking. Its completion commit `0496eaa56558dbd051a44266db9ba8116917c682` is an ancestor of accepted `main`.

## 1A — Project initialization: COMPLETE

Verified implementation baseline: `322de78105a93de4e1f20f0f08fa229379ee7b11`. See the [1A handoff](handoffs/1A.md) and [1A validation evidence](handoffs/evidence/1A-validation.txt).
