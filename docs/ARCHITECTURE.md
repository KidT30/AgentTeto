# Architecture

## Implemented in 1A

A strict TypeScript ESM project with one status function, a CLI that prints the status and exits, and Node smoke tests. Importing the module has no startup effects. There is no runtime dependency, network service, or credential requirement.

## Implemented in 1B: world/cognition contracts

[`src/contracts.ts`](../src/contracts.ts) exports types only; its module contains no world or provider code.

- `World.observe()` produces a detached `ObservationSnapshot`: stable world and creature identities, JSON-shaped observation state, and the `ActionSpec`s available now. IDs are stable keys; names and descriptions are display text. Implementations must create the detached snapshot; `readonly` does not copy or freeze objects at runtime.
- `CognitionProvider.propose(snapshot)` receives only that snapshot. In 1E its output is now `Promise<string | null>`: serialized proposal text, or `null` to propose nothing. `ActionProposal` remains the trusted construction type. No model or transport is named by the interface.
- 1B defined world-owned execution and outcomes. See 1D below for the current `World.execute(proposalJson: string)` signature. A result has either `success: true` with a message, or `success: false` with a structured error code and message. A proposal is not evidence that an action happened.
- `ActionSpec.parameters` declares each parameter's JSON kind and requiredness. Scalar parameters can constrain allowed values; array/object kinds carry no nested schema in 1B. Pino's manifest and current-action listing inspired this split. Inlining the available specs, the field names, and the result shape are local choices; this is not Pino's wire protocol.

**Trust boundary:** `JsonValue` describes JSON shape in TypeScript; it does not prove plain data, finite numbers, or absence of cycles and other non-JSON values. Values decoded from external JSON start as `unknown`. 1B established the types; 1D validates action text internally before effects.

## Implemented in 1C: deterministic in-memory world

[`createInMemoryWorld()`](../src/in-memory-world.ts) is a headless, transport-independent `World`. Quiet Hollow (`quiet-hollow`) contains Wren (`bird-1`) and three locations: Nest, Pond and Library. The default is Nest at tick zero. An optional seed supplies a known location ID and a non-negative safe integer tick. Creating a fresh instance with the same seed is the explicit test reset; observing never resets or advances time.

- World data is private per instance. `observe()` returns detached identities, tick, current location ID, the location list, current nearby objects, and action specs. All observable data is JSON-compatible. Read-only types express the caller contract; the deep copy enforces isolation even when a caller mutates an observation at runtime.
- `move` advertises every destination other than the current location. `wait` has no arguments. `inspect` is available only where there are objects and advertises only the local object IDs. Nest contains a straw bundle; Pond contains a smooth stone; Library is empty.
- In 1C requests returned `not_implemented` without effects. The environment and observation shape are unchanged in 1D.

## Implemented in 1D: validated manual action execution

`World.execute(proposalJson: string)` is the only public mutation entry point. It checks for a primitive string before parsing; no raw object is inspected, coerced, or serialized. It calls `JSON.parse` without a reviver and validates the decoded `unknown`. The envelope must be a JSON object with exactly its own `actionId` (a nonblank string, matched as-is) and `arguments` keys. Arguments must be a JSON object with the action's exact own keys and primitive string targets. Prototype-related keys cannot supply required fields. Duplicate keys follow `JSON.parse`: the last value wins and only the resulting object is validated.

`ActionProposal` remains a construction type for trusted callers, who may explicitly serialize their own values. Do not `JSON.stringify` arbitrary incoming objects: it can run caller code. Future external cognition responses should enter as serialized JSON text. No external provider or transport is implemented here.

| Action | Validation against current state | Effect on success |
| --- | --- | --- |
| `move` | Exactly `locationId`; must identify an existing location other than the current one | Move Wren to the named place |
| `wait` | Empty arguments | No location change |
| `inspect` | Exactly `objectId`; action must be offered and object must be nearby | Report the object's stored name and description; no location or object change |

Each success advances the tick once. The request is checked against authoritative state, not the caller's last observation. Preparation has no effects; one assignment commits location and tick after all validation. If the tick is already `Number.MAX_SAFE_INTEGER`, observations advertise no actions and an otherwise valid request returns `tick_overflow`. All failures leave the world and caller proposal unchanged. Observations and results expose no authoritative mutable references.

Failures carry a stable `error.code` and a human-readable message. A failure's `actionId` is the supplied nonblank string when recoverable from a parsed object, or `null` for non-string input, malformed JSON, a non-object envelope or a malformed ID. Successful results retain the original string-ID shape. The codes are `invalid_proposal`, `unknown_action`, `invalid_arguments`, `unknown_destination`, `destination_unavailable`, `action_unavailable`, `unknown_object`, `object_not_nearby`, and `tick_overflow`. Shape and ID checks precede argument checks; availability and target checks precede tick capacity. No action loop, provider, or calls to a model are required.

## Implemented in 1E: deterministic mock cognition

[`createMockCognitionProvider()`](../src/mock-cognition-provider.ts) implements the async cognition contract without a world reference, credentials, inference, or mutable provider state. Its only input is the trusted observation snapshot. It constructs and serializes its own typed proposal; it does not execute it. A caller can pass the returned string unchanged to the 1D world boundary, which still validates the current world independently. `null` means no proposal and must not be sent to execution as an action.

- Selection starts at `tick % 3` in the order `inspect`, `move`, `wait`, then tries the rest of that order cyclically. If the tick is absent or not a non-negative safe integer, selection starts at `inspect`. For each ID, matching capabilities are considered in their advertised order.
- `inspect` and `move` are supported only with one required string parameter (`objectId` or `locationId` respectively) and an advertised nonblank choice. The first such choice is used verbatim. `wait` is supported only when advertised with no parameters. Unsupported specifications are skipped; if none can be constructed, return `null`.
- This policy tests the proposal boundary, not the bird's future personality. Scripted malformed/unavailable decisions, rejection, and exhaustion are covered by a test-only fixture. The real mock never deliberately emits them. There is no production orchestration, scheduling, or automatic execution.

## Design direction only

Build a persistent artificial-life simulation whose first inhabitant is a bird. Simulated feelings are not evidence of consciousness. Pino is the primary reference, not a dependency; see [REFERENCES.md](REFERENCES.md) for what was verified.

- **World:** owns state, time, places, objects, available actions, validation, and outcomes.
- **Brain:** an interchangeable provider consumes observations and proposes actions; it cannot change the world or declare outcomes. DeepSeek Flash is planned, not configured.
- **Runtime:** orchestrates observation → decision → validation and execution → actual feedback. Internal state, learning, reflection, and deterministic autopilot are later ideas.
- **Persistence:** eventually separate authoritative history from fallible subjective memory and recover stable identity on restart.
- **Tools and viewer:** tools must be explicitly granted, isolated, and budgeted. No host credentials, unrestricted shell, external spending, or self-granted permissions. A viewer reads state; it is not authoritative.

Start with in-process interfaces. No networking, database, 3D, or container stack has been selected or installed for this milestone.
