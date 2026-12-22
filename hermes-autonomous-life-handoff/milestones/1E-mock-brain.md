# 1E — Mock cognition provider

**Pending. Requires explicit authorization and completed 1D.**

Goal: a deterministic provider implementing the brain contract without inference or credentials.

Build a scripted mock that receives an observation and proposes a single available action. Allow a controlled sequence of proposals in tests, including malformed output and unavailable actions to exercise later runtime error paths. A normal default mock should choose an advertised action and support a safe wait fallback when available. Specify how no available actions are represented; do not fabricate one. Keep the provider independent from mutable world internals. Use injected fixtures rather than random behavior for reproducibility.

Tests: predictable scripted outputs, no state mutation, exhaustion behavior, no available actions, and provider error handling at the provider boundary. No agent loop, scheduling or paid API requests. Run standard checks, record progress and stop. Next: 1F.
