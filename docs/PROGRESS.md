# Milestone checkpoint

## 1B — Basic world and creature interfaces: COMPLETE

- The typed world/cognition boundary is in `src/contracts.ts`. The world advertises available actions and owns outcomes; cognition receives a detached read-only snapshot and proposes an action or nothing. Message types are JSON-shaped; they do not validate untrusted input at runtime.
- `npm test` discovers all `tests/**/*.test.ts`. Runtime dependencies remain zero. `src/index.ts` and its initialized CLI behavior are unchanged.
- Passed typecheck, build, 5/5 source tests, 5/5 compiled tests, and exact CLI-output checks offline on Node `24.12.0`, `26.0.0`, and `26.12.1`. Node `24.2.0` failed direct TypeScript CLI detection and is no longer declared supported. Other releases were not verified.
- Full [1B handoff](handoffs/1B.md) and [validation evidence](handoffs/evidence/1B-validation.txt). Verified checkpoint: local `milestone/1B`; use `git log --diff-filter=A -1 --format=%H -- docs/handoffs/1B.md` to identify the completion commit.
- No real world, runtime validation, provider, or networking was implemented. **Next: 1C — Minimal in-memory world. Not started. Explicit owner authorization required.**

## 1A — Project initialization: COMPLETE

Verified implementation baseline: `322de78105a93de4e1f20f0f08fa229379ee7b11`. See the [1A handoff](handoffs/1A.md) and [1A validation evidence](handoffs/evidence/1A-validation.txt).
