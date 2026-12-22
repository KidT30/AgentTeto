# 1A — Project initialization

**Initially authorized.** Complete this milestone only; then stop. Read the core rules and context documents first.

## Objective

Create a clean, isolated, functional TypeScript foundation. No AI or simulation functionality yet.

## Tasks

1. Check Node.js, npm and Git availability/version. Check for an unused destination without inspecting the previous similar project. Use `autonomous-life` or an unused alternative. If essential runtime tools are missing, report a blocker instead of modifying the host OS.
2. Review only the public Pino repository overview and license as needed. Record findings. No extensive research required.
3. Initialize the new project with this minimal structure:

```text
autonomous-life/
├── src/index.ts
├── tests/smoke.test.ts
├── docs/ARCHITECTURE.md
├── docs/ROADMAP.md
├── docs/PROGRESS.md
├── docs/REFERENCES.md
├── .gitignore
├── .env.example
├── package.json
├── tsconfig.json
├── README.md
└── AGENTS.md
```

A lockfile and minimal necessary tooling are allowed. Add no speculative packages. Do not create empty future modules.

4. Configure strict TypeScript and a consistent supported module system. Provide `npm run dev`, `npm run build`, `npm run typecheck`, `npm test` and `npm start`. Use the Node test runner or another minimal compatible option. Use local project dependencies and a lockfile.
5. Export a small testable function that reports name, version and initialized status. Executing the entry point should print the following and exit normally; importing it in tests must not start a service.

```text
Autonomous Life Framework
Version: 0.1.0
Status: Initialized
```

6. Document commands, current status and unimplemented features in README. Put durable operating rules and the previous-local-project exclusion in AGENTS.md. Copy/adapt architecture and roadmap context into the project docs, explicitly marking plans as plans. Record Pino sources and verification status. Create PROGRESS.md with current milestone, tests, decisions, limits and next step. `.env.example` may contain commented future DeepSeek settings only; no secrets or required credentials.
7. Run `npm run typecheck`, `npm run build`, `npm test`, `npm start`, and verify `npm run dev` also exits. Fix only in-scope failures. Confirm no API key or running network service is needed. Initialize Git locally; commit if identity already exists, otherwise report that limitation. Do not push.

## Acceptance criteria

- New isolated workspace; previous local project untouched.
- Minimal dependencies, strict TypeScript, reproducible installation via lockfile.
- Smoke test passes; build and typecheck pass; dev and start exit normally.
- Documentation reflects the actual state and Pino's role accurately.
- No credentials required, no running services or future subsystem placeholders.
- PROGRESS.md is sufficient to resume without the original chat.

## Out of scope

World contracts and simulation, action execution, mock or live cognition, continuous loops, database, emotional simulation, memory, networking, visual UI, research tools, sandbox, Docker and deployment.

## Stop gate

Use the report template in WORKING-RULES.md. Next: **1B — Basic world and creature interfaces**. Do not start it. Wait for explicit owner authorization.
