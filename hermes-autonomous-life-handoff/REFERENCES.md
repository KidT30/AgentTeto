# Pino research guide

Pino is the reel project the owner wants to learn from. It is not the previous local project that must be ignored.

## Primary sources to verify and consult

- Public agent-loop repository: https://github.com/frommybrain/pino-agent-loop
- Creator's agent brief: https://github.com/frommybrain/pino-agent-loop/blob/main/agent-brief.md
- Protocol: https://protocol.pinos.world/
- Live project: https://pinos.world/
- Technical facts: https://pinos.world/facts
- Developer documentation: https://pinos.world/developers
- Memories: https://pinos.world/memories
- Creator: https://www.instagram.com/3eyes.iii/reels/ ; https://www.youtube.com/@3eyesiii ; https://x.com/3eyes_iii
- DeepSeek API documentation (for 1H, not 1A): https://api-docs.deepseek.com/

The preceding research in the owner's conversation identified `prompt.mjs`, `groq.mjs`, `town.mjs`, `04-the-loop.mjs`, `sample-manifest.json`, and `sample-observation.json` in the reference repository. Verify these paths and contents at the revision you consult. The example agent loop was reported as MIT-licensed; inspect the actual license before reusing any code. The full production implementation was not established as public. These links are starting points, not a guarantee of current availability.

## What to learn, when relevant

- 1A: repository overview, development requirements and license only. Do not reverse-engineer the whole creature.
- 1B–1D: capability manifests, observations, action requests, execution results, and environment-owned state.
- 1E–1H: prompt construction, agent loop, failed actions as feedback, provider integration, and pacing.
- Later phases: internal needs, attention, bounded competitive memories, identity evolution, nightly consolidation, weighted autopilot and public observability. Confirm specific mechanics in the public sources when implementing them.

You may clone public reference code into a separate directory if useful, read it, and adapt licensed code with notices intact. Do not execute arbitrary third-party scripts without reviewing them. Do not use the other local project as a reference.

## Project research log

Create `docs/REFERENCES.md` in the new project. For each relevant finding, record:

- Source URL, revision or access date, and specific file/section.
- What is directly verified.
- How it influences the current implementation.
- Any copied code, license and attribution obligations.
- What is inferred, unavailable or still unknown.

Keep entries short. If a resource is inaccessible, document that and proceed with the minimal independent design rather than inventing details or blocking unrelated work.
