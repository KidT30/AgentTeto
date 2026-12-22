# 1D — Validated action execution

**Pending. Requires explicit authorization and completed 1C.**

Goal: the world can safely apply a small set of actions and report what actually happened.

Implement runtime validation for move, wait and inspect (or the equivalent actions already established). Reject unknown action names, malformed arguments, unavailable actions, invalid locations and other failed preconditions. Execute only validated actions. Return structured success/failure results; failures must not mutate state. Define tick advancement explicitly. Inspect is observational; do not allow arbitrary state patches or code execution. Keep validation simple; add a schema library only if justified by actual complexity.

Tests: successful movement, wait and inspect; rejected unknown action and malformed arguments; stale/unavailable action rejected; failed action leaves world unchanged; follow-up observation reflects actual successful action. Run standard checks and update documentation. No brain, loop, live API, persistence or extra world capabilities. Report and stop. Next: 1E.
