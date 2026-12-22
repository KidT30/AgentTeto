# Reference log

## 1A — Pino public overview and license

- Revision `7603e85a2487a7eaef4b69d575fd1f742d4623c1`; accessed 2026-12-22.
- README, “Set up” and “What each one shows”: the public repo is a set of episode demos, uses Node 20+ and no framework, and documents a credential-free dry run. The same README says Pino's real mind and town are not public.[1]
- `LICENSE`: MIT, copyright 2026 3eyes. Preserve its copyright and permission notice in any future copies or substantial portions reused from that repo.[2]
- Influence in 1A: keep startup minimal and credential-free. No code copied, cloned, or executed. Live protocol and production internals not inspected; no production implementation claims.

## 1B — Pino manifest and observation examples

- Same pinned revision, accessed 2026-12-22. `sample-manifest.json`: the `actions` list names actions and describes their `params`; for example `move_to.params.target` supplies `values` and a `hint`, while `wait.params` is empty.[3]
- `sample-observation.json`: `self` is separate from world context, and `available_actions` names the actions currently offered. All 11 advertised names in this sample match manifest actions.[3][4]
- Influence in 1B: give actions stable keys and parameter metadata, and have the world advertise currently available actions with the observation. Local choices: explicit world and creature IDs, inlined action specs instead of references to a separate manifest, recursively read-only snapshots, JSON-shaped named arguments, discriminated outcomes, and transport-free interfaces. No Pino JSON or code was copied into the repo; its health, time, environmental, and protocol fields are not part of 1B.

## Sources

[1] https://raw.githubusercontent.com/frommybrain/pino-agent-loop/7603e85a2487a7eaef4b69d575fd1f742d4623c1/README.md — Pino agent loop — README at 7603e85
[2] https://raw.githubusercontent.com/frommybrain/pino-agent-loop/7603e85a2487a7eaef4b69d575fd1f742d4623c1/LICENSE — Pino agent loop — MIT license at 7603e85
[3] https://raw.githubusercontent.com/frommybrain/pino-agent-loop/7603e85a2487a7eaef4b69d575fd1f742d4623c1/sample-manifest.json — Pino agent loop — sample manifest at 7603e85
[4] https://raw.githubusercontent.com/frommybrain/pino-agent-loop/7603e85a2487a7eaef4b69d575fd1f742d4623c1/sample-observation.json — Pino agent loop — sample observation at 7603e85
