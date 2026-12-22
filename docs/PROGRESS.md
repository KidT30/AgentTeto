# Milestone checkpoint

## 1C — Minimal in-memory world: COMPLETE

- Verified implementation: `c97daf2d74494d3e7254d6e1ceb75e23f2cb3580` on local `milestone/1C`. `main` remains at the accepted 1B commit `0496eaa56558dbd051a44266db9ba8116917c682`; its `--ff-only` acceptance check was already up to date.
- `createInMemoryWorld()` starts Wren in the Nest at tick zero. It supports a validated initial location/tick, deeply detached JSON observations, and context-specific action metadata. Requests return `not_implemented` without effects.
- Offline on Node `26.12.1` / npm `12.2.2`: typecheck and build passed; 12/12 source tests and 12/12 compiled tests passed; both existing CLI commands exited normally with exact expected output. Zero runtime dependencies.
- Full [1C handoff](handoffs/1C.md) and [validation evidence](handoffs/evidence/1C-validation.txt). **Next: 1D — Validated action execution. Not started. Explicit owner authorization required.**

## 1B — Basic world and creature interfaces: COMPLETE

- The typed world/cognition boundary is in `src/contracts.ts`. The world advertises available actions and owns outcomes; cognition receives a detached read-only snapshot and proposes an action or nothing. Message types are JSON-shaped; they do not validate untrusted input at runtime.
- `npm test` discovers all `tests/**/*.test.ts`. Runtime dependencies remain zero. `src/index.ts` and its initialized CLI behavior are unchanged.
- Passed typecheck, build, 5/5 source tests, 5/5 compiled tests, and exact CLI-output checks offline on Node `24.12.0`, `26.0.0`, and `26.12.1`. Node `24.2.0` failed direct TypeScript CLI detection and is no longer declared supported. Other releases were not verified.
- Full [1B handoff](handoffs/1B.md) and [validation evidence](handoffs/evidence/1B-validation.txt). Verified checkpoint: local `milestone/1B`; use `git log --diff-filter=A -1 --format=%H -- docs/handoffs/1B.md` to identify the completion commit.
- 1B did not implement a world, runtime validation, provider, or networking. Its completion commit is now the accepted `main` baseline for 1C.

## 1A — Project initialization: COMPLETE

Verified implementation baseline: `322de78105a93de4e1f20f0f08fa229379ee7b11`. See the [1A handoff](handoffs/1A.md) and [1A validation evidence](handoffs/evidence/1A-validation.txt).
