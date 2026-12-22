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

## 1C — Pino example town

- Same pinned revision, accessed 2026-12-22. `town.mjs` lines 17–25: `makeTown` clones the manifest and the starting observation for each instance. Lines 33–44: `observe` filters action names based on the town's current state and returns a cloned observation; the example also resets its internal action label on observation.[5]
- Influence in 1C: own state separately from callers, derive action offerings from current context, and detach the observation before handing it out. Quiet Hollow uses its own places, objects, identities and action metadata. Observing does not modify state. Pino's frames, cooldowns, action effects, clock advancement and needs are not implemented. No reference code or data was copied or executed.

## 1D — World-owned validation and feedback

- Same pinned revision, accessed 2026-12-22. `town.mjs` lines 33–44 derives currently offered actions. Lines 47–72 reads an action name and rejects unknown or resting actions, and lines 74–108 applies successful effects and returns a structured outcome. The example advances its turn before validation and can record refused actions in recent events.[5]
- `04-the-loop.mjs` lines 37–46 reads the current observation, including offerings, and lines 60–67 sends a decision to `town.act` and prints the world-owned result. The demo describes how effects appear in the next observation.[6]
- Influence in 1D: keep proposals separate from authoritative effects, recheck capabilities against current state, and return a truthful result. Unlike the example, Quiet Hollow rejects malformed data and keeps failures entirely non-mutating. No transport frames, cooldowns, event history, loops, model calls, code, or data were copied.

## 1E — Credential-free stand-in decisions

- Same pinned revision, accessed 2026-12-22. `groq.mjs` lines 49–59 returns `null` without sending a request when no key is available. `04-the-loop.mjs` lines 27–32 and 53–58 supply prewritten decisions when there is no parsed reply; lines 60–66 pass the decision to the world separately.[6][8]
- `prompt.mjs` lines 8–26 filters manifest actions by the observation's `available_actions` and includes advertised parameter choices. Lines 67–78 return the first parsed decision or `null` on malformed or missing output.[7]
- Influence in 1E: deterministic decisions without credentials, restricted to advertised capabilities and choices, with execution left to the caller and world. The local mock derives its choice from each snapshot rather than replaying Pino's fixed stand-ins. It does not construct prompts, read credentials, or call any model. No reference code or data was copied or executed.

## Sources

[1] https://raw.githubusercontent.com/frommybrain/pino-agent-loop/7603e85a2487a7eaef4b69d575fd1f742d4623c1/README.md — Pino agent loop — README at 7603e85
[2] https://raw.githubusercontent.com/frommybrain/pino-agent-loop/7603e85a2487a7eaef4b69d575fd1f742d4623c1/LICENSE — Pino agent loop — MIT license at 7603e85
[3] https://raw.githubusercontent.com/frommybrain/pino-agent-loop/7603e85a2487a7eaef4b69d575fd1f742d4623c1/sample-manifest.json — Pino agent loop — sample manifest at 7603e85
[4] https://raw.githubusercontent.com/frommybrain/pino-agent-loop/7603e85a2487a7eaef4b69d575fd1f742d4623c1/sample-observation.json — Pino agent loop — sample observation at 7603e85
[5] https://raw.githubusercontent.com/frommybrain/pino-agent-loop/7603e85a2487a7eaef4b69d575fd1f742d4623c1/town.mjs — Pino agent loop — example town at 7603e85
[6] https://raw.githubusercontent.com/frommybrain/pino-agent-loop/7603e85a2487a7eaef4b69d575fd1f742d4623c1/04-the-loop.mjs — Pino agent loop — observe/act/feedback demo at 7603e85
[7] https://raw.githubusercontent.com/frommybrain/pino-agent-loop/7603e85a2487a7eaef4b69d575fd1f742d4623c1/prompt.mjs — Pino agent loop — available actions and decision parsing at 7603e85
[8] https://raw.githubusercontent.com/frommybrain/pino-agent-loop/7603e85a2487a7eaef4b69d575fd1f742d4623c1/groq.mjs — Pino agent loop — credential-free dry-run branch at 7603e85
