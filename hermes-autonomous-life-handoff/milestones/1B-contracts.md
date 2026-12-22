# 1B — Basic world and creature interfaces

**Pending. Requires explicit authorization and completed 1A.**

Goal: establish the smallest typed brain/world boundary. Read the checkpoint and relevant Pino manifest/observation examples; verify references and record findings.

Define typed world identity, creature identity, observation snapshot, action specification, proposed action, action result, and cognition provider/world interfaces. A world advertises available actions and accepts proposals; a provider chooses from observations without direct world access. Include stable action identifiers, typed/JSON-compatible arguments, success/failure outcomes and error information. Observations must be snapshots, not mutable references to authoritative state. Document which fields are inspired by Pino and which are local design choices. Keep transport in-process and contracts minimal.

Tests: representative fixtures compile, exported interfaces are usable, JSON-compatible messages round-trip without losing fields. Typecheck, build, tests and existing smoke entry point pass. Do not create a real world or provider, install networking, or add persistence. Update the checkpoint and report; stop. Next: 1C.
