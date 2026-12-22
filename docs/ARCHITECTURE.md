# Architecture

## Implemented in 1A

A strict TypeScript ESM project with one status function, a CLI that prints the status and exits, and Node smoke tests. Importing the module has no startup effects. There is no runtime dependency, network service, or credential requirement.

## Design direction only

Build a persistent artificial-life simulation whose first inhabitant is a bird. Simulated feelings are not evidence of consciousness. Pino is the primary reference, not a dependency; see [REFERENCES.md](REFERENCES.md) for what was verified.

- **World:** owns state, time, places, objects, available actions, validation, and outcomes.
- **Brain:** an interchangeable provider consumes observations and proposes actions; it cannot change the world or declare outcomes. DeepSeek Flash is planned, not configured.
- **Runtime:** orchestrates observation → decision → validation and execution → actual feedback. Internal state, learning, reflection, and deterministic autopilot are later ideas.
- **Persistence:** eventually separate authoritative history from fallible subjective memory and recover stable identity on restart.
- **Tools and viewer:** tools must be explicitly granted, isolated, and budgeted. No host credentials, unrestricted shell, external spending, or self-granted permissions. A viewer reads state; it is not authoritative.

Start with in-process interfaces. No networking, database, 3D, or container stack has been selected or installed for this milestone.
