# Working rules

These rules apply across all milestones. Copy the durable rules into the new project's `AGENTS.md` during 1A.

## Isolation and references

- Ignore the similar project Hermes previously developed on the owner's PC. Do not inspect, reuse, modify, delete or resume it, including any associated databases or credentials. Checking whether the proposed new directory is occupied is allowed; do not inspect an occupied project's contents.
- Use Pino by 3eyes as the primary research and implementation reference. Public source reuse is encouraged where licensing permits. Verify license and retain notices before copying code. Keep any reference checkout separate from the new project; record its URL and revision.
- Create a new unused directory named `autonomous-life` (or a numbered alternative if occupied). Never overwrite existing work.

## One milestone at a time

- Start only the milestone explicitly authorized by the owner. Initial authorization is 1A alone.
- Read the current milestone, then make a short checklist of its deliverables. Do not implement future features as scaffolding or speculative abstractions.
- Keep changes small, testable and reversible. If a task grows unexpectedly, stop at a safe checkpoint or divide the current milestone into smaller substeps. Do not silently enlarge scope.
- Consult only relevant public Pino materials. Record verified findings and unknowns in `docs/REFERENCES.md`. Do not treat inferred production behavior as confirmed source code.
- Never run a live paid model request, deploy a service, expose a port, install system-wide dependencies, or modify global settings unless the current authorization specifically permits it. Milestone 1H needs explicit permission for a paid smoke test.
- Never read unrelated secrets or reuse credentials from the prior project. Use environment variables for new project credentials; redact secrets from logs and reports.
- Keep the creature's capabilities explicitly allowlisted. Generated text is untrusted data, never shell commands or authority to change budgets or permissions.

## Checkpoints

Run the relevant checks before reporting success. Update `docs/PROGRESS.md` with the milestone, status, tests, decisions, limitations, changed files, and next milestone. Keep it concise. Update other docs only as needed. Commit locally if Git identity is available; never change global identity, push, or create a remote without authorization.

Report COMPLETE, PARTIAL, or BLOCKED honestly. Then stop. Do not start the next milestone on your own, even if it looks trivial.

## Completion report

```text
MILESTONE:
STATUS: COMPLETE / PARTIAL / BLOCKED
PROJECT DIRECTORY:
COMPLETED:
FILES CREATED OR CHANGED:
VALIDATION: (commands and actual results; mark anything not run)
DECISIONS:
REFERENCES CONSULTED:
LIMITATIONS / BLOCKERS:
GIT COMMIT: (hash, or reason not committed)
NEXT MILESTONE:
AWAITING AUTHORIZATION
```
