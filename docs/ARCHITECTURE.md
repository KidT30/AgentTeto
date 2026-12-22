# Architecture

## Implemented in 1A

A strict TypeScript ESM project with one status function, a CLI that prints the status and exits, and Node smoke tests. Importing the module has no startup effects. There is no runtime dependency, network service, or credential requirement.

## Implemented in 1B: world/cognition contracts

[`src/contracts.ts`](../src/contracts.ts) exports types only; its module contains no world or provider code.

- `World.observe()` produces a detached `ObservationSnapshot`: stable world and creature identities, JSON-shaped observation state, and the `ActionSpec`s available now. IDs are stable keys; names and descriptions are display text. Implementations must create the detached snapshot; `readonly` does not copy or freeze objects at runtime.
- `CognitionProvider.propose(snapshot)` receives only that snapshot. It can return one `ActionProposal` asynchronously (`actionId` and named JSON arguments), or `null` to propose nothing. No model or transport is named by the interface.
- `World.execute(proposal)` owns validation and outcomes. A result carries the action ID and either `success: true` with a message, or `success: false` with a structured error code and message. A proposal is not evidence that an action happened.
- `ActionSpec.parameters` declares each parameter's JSON kind and requiredness. Scalar parameters can constrain allowed values; array/object kinds carry no nested schema in 1B. Pino's manifest and current-action listing inspired this split. Inlining the available specs, the field names, and the result shape are local choices; this is not Pino's wire protocol.

**Trust boundary:** `JsonValue` describes JSON shape in TypeScript; it does not prove plain data, finite numbers, or absence of cycles and other non-JSON values. External payloads begin as `unknown`. A future boundary must parse and validate shapes before treating them as proposals, and the world must re-check current action availability, argument rules, and state preconditions before effects. Neither runtime validation nor action execution is implemented in 1B.

## Implemented in 1C: deterministic in-memory world

[`createInMemoryWorld()`](../src/in-memory-world.ts) is a headless, transport-independent `World`. Quiet Hollow (`quiet-hollow`) contains Wren (`bird-1`) and three locations: Nest, Pond and Library. The default is Nest at tick zero. An optional seed supplies a known location ID and a non-negative safe integer tick. Creating a fresh instance with the same seed is the explicit test reset; no call automatically resets or advances time.

- World data is private per instance. `observe()` returns detached identities, tick, current location ID, the location list, current nearby objects, and action specs. All observable data is JSON-compatible. Read-only types express the caller contract; the deep copy enforces isolation even when a caller mutates an observation at runtime.
- `move` advertises every destination other than the current location. `wait` has no arguments. `inspect` is available only where there are objects and advertises only the local object IDs. Nest contains a straw bundle; Pond contains a smooth stone; Library is empty.
- `execute()` always returns `not_implemented` with the requested action ID, without changing state or touching the proposal's arguments. No action dispatcher, runtime action validation, cognition, or ticking behavior ships in 1C.

## Design direction only

Build a persistent artificial-life simulation whose first inhabitant is a bird. Simulated feelings are not evidence of consciousness. Pino is the primary reference, not a dependency; see [REFERENCES.md](REFERENCES.md) for what was verified.

- **World:** owns state, time, places, objects, available actions, validation, and outcomes.
- **Brain:** an interchangeable provider consumes observations and proposes actions; it cannot change the world or declare outcomes. DeepSeek Flash is planned, not configured.
- **Runtime:** orchestrates observation → decision → validation and execution → actual feedback. Internal state, learning, reflection, and deterministic autopilot are later ideas.
- **Persistence:** eventually separate authoritative history from fallible subjective memory and recover stable identity on restart.
- **Tools and viewer:** tools must be explicitly granted, isolated, and budgeted. No host credentials, unrestricted shell, external spending, or self-granted permissions. A viewer reads state; it is not authoritative.

Start with in-process interfaces. No networking, database, 3D, or container stack has been selected or installed for this milestone.
