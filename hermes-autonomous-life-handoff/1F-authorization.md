# Authorization: Milestone 1F — Single-cycle cognitive runtime

Milestone 1E has been reviewed and accepted.

You are explicitly authorized to implement milestone 1F only.

Project:
`/home/teo/Documents/AgentTeto/autonomous-life`

Accepted 1D completion:
`1c547ce067e79392aa4865388d80dddcca30fd0d`

Verified 1E implementation:
`52165aa081587d3c5e5d2ec599200866bbc76928`

## Step 1: Accept the previous milestone

- Read AGENTS.md, docs/PROGRESS.md and docs/handoffs/1E.md.
- Verify the exact implementation and completion commits, clean worktree and accepted ancestry.
- Accept milestone/1E into main using a fast-forward-only merge.
- Record the accepted completion hash.
- Create an isolated milestone/1F candidate branch.
- Read the original authorized 1F milestone brief.
- Continue ignoring the previous similar local project entirely.

## Step 2: Review the relevant Pino reference

Study the public agent loop, especially `04-the-loop.mjs`, at the existing pinned revision.

Focus exclusively on:

- Observation acquisition.
- Cognition invocation.
- Action execution.
- Actual result handling.
- Feedback from the environment.

Use appropriate public architectural patterns and preserve attribution and applicable licenses.

Update docs/REFERENCES.md.

Do not research later memory, emotional or personality systems.

## Step 3: Implement one cognitive cycle

Create a small runtime module, preferably `src/cognitive-cycle.ts`.

Provide a function equivalent to:

```typescript
async function runCognitiveCycle(
  world: World,
  cognition: CognitionProvider
): Promise<CycleResult>
```

The exact naming and type design may follow existing conventions.

One invocation must:

1. Acquire a fresh observation from the world.
2. Pass the observation to the cognition provider.
3. Await exactly one proposal.
4. If the provider returns null, report intentional inactivity without executing anything.
5. If the provider returns serialized JSON text, pass it unchanged to World.execute.
6. Record the actual action result.
7. Acquire a post-cycle observation.
8. Return a structured cycle result.

Do not introduce a loop around this operation.

## Step 4: Define the cycle result

Use a small discriminated union or an equivalent explicit representation.

Distinguish these outcomes:

- Action succeeded.
- Action rejected by the world.
- No action proposed.
- Cognition provider failed.
- World observation or execution failed unexpectedly.

Preserve relevant observations, submitted proposal text and actual action results where available.

Use JSON-compatible error summaries rather than exposing Error instances or stack traces as part of normal cycle results.

Never fabricate an ActionResult if World.execute threw before returning one.

If an unexpected execution error occurs, do not claim that the world remained unchanged unless this is established. Never retry an action automatically.

Document which information is available when an observation fails.

## Step 5: Preserve the trust boundary

The runtime must not bypass or duplicate the world validator.

- Pass serialized proposals unchanged.
- Do not automatically stringify arbitrary provider outputs.
- Do not repair malformed model responses.
- Treat non-string, non-null provider results as provider contract violations.
- Do not execute anything when the provider fails.
- Do not invent a fallback wait action.
- Do not treat cognition output as an authoritative outcome.

The world remains solely responsible for action validation and effects.

The cognition provider receives only a detached observation.

If retaining a pre-cycle observation for reporting, ensure mutations made by a provider cannot rewrite that recorded observation.

Keep the implementation focused on trusted local components and the established serialized boundary. Do not revive the arbitrary JavaScript native-object classification problem from 1D.

## Step 6: Demonstration

Provide a small, explicitly invoked, credential-free demonstration of one cycle if compatible with the original milestone brief.

The existing default CLI must remain unchanged.

A separate demo command or development entry point is acceptable, but it must perform exactly one cycle and exit normally.

Do not add an interactive shell, web server, persistent service or continuous runner.

## Step 7: Required tests

Add focused tests covering:

1. A successful cycle using the real in-memory world and mock provider.
2. Fresh observation acquisition.
3. Exactly one provider invocation per cycle.
4. Exactly one execution request for a non-null proposal.
5. Successful action result and correct post-cycle observation.
6. A malformed serialized proposal rejected by the world.
7. An unavailable or stale action rejected by the world.
8. Null proposal producing no execution or tick advancement.
9. Provider rejection producing no execution or tick advancement.
10. Invalid runtime provider output producing no execution or coercion.
11. Unexpected observation and execution failures being represented honestly.
12. Provider mutation of its observation not altering authoritative world state or the retained pre-cycle record.
13. Successive explicit cycle calls obtaining fresh observations.
14. No retries, hidden loops, timers or background activity.
15. Existing 1A–1E tests remaining intact.

Use the existing test-only scripted cognition provider where appropriate, or a minimal local fixture.

Keep tests proportional to this milestone.

## Step 8: Validation

Use Node 26.12.1 and npm 12.2.2.

Run:

- npm run typecheck
- npm run build
- npm test
- Compiled test suite
- npm start
- npm run dev

Validate any new one-cycle demonstration separately.

Retain zero runtime dependencies if practical.

Run the final gate offline without credentials.

Perform one focused independent review of orchestration, state integrity and outcome semantics.

Do not repeat unrelated compatibility research or unnecessarily review unchanged subsystems.

## Out of scope

- Continuous execution.
- Timers and scheduling.
- Automatic retries.
- Concurrent production cycles.
- DeepSeek integration.
- API requests.
- Persistent event logs.
- Memory.
- Emotional needs.
- Personality.
- Additional world content.
- Database or network transport.
- Graphics.

Do not implement milestone 1G.

## Step 9: Completion

Update:

- README.md
- docs/ARCHITECTURE.md
- docs/REFERENCES.md
- docs/PROGRESS.md
- docs/handoffs/1F.md
- docs/handoffs/evidence/1F-validation.txt

Record exact commit hashes, changed files, actual validation results, limitations, decisions, failures and fixes.

Commit the verified implementation locally.

Leave main at the accepted 1E baseline pending review.

Stop after milestone 1F and await further authorization.