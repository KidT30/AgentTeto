# 1C — Minimal in-memory world

**Pending. Requires explicit authorization and completed 1B.**

Goal: one tiny headless environment that can be observed. Review relevant Pino example world code only.

Create a deterministic in-memory state containing one bird, two or three named places, a starting position and a simple tick counter. Implement observation and advertised action specifications using the existing contracts. Suggested places: nest, pond, library. Suggested actions: move, wait, inspect. Advertise only context-appropriate actions. Use an injectable initial state and return independent observation snapshots. Define explicit initialization and reset behavior for tests, not automatic resetting in normal execution.

Tests: known initial state, stable identity, valid location data, context-dependent action availability, mutation of an observation cannot change world state, separate worlds do not share mutable state. If an execution method is required by the existing interface, return an explicit not-implemented failure until 1D. No successful action execution, provider, continuous loop, database, needs or rendering. Run standard checks, record progress and stop. Next: 1D.
