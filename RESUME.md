# AgentTeto — GitHub handoff

This `handoff` branch packages the existing project, its original briefs, and the latest 1F authorization. It is an archive branch, not an accepted milestone.

| Checkpoint | Exact revision |
| --- | --- |
| Archived `main` / accepted 1D completion | `1c547ce067e79392aa4865388d80dddcca30fd0d` |
| Verified 1E implementation | `52165aa081587d3c5e5d2ec599200866bbc76928` |
| Completed `milestone/1E` | `43ffb19344a1cfa93b513690c6ac9625dc82aa82` |

- [Project README](README.md), [progress checkpoint](docs/PROGRESS.md), [1E handoff](docs/handoffs/1E.md), [offline validation transcript](docs/handoffs/evidence/1E-validation.txt).
- [Original handoff pack](hermes-autonomous-life-handoff/START-HERE.md), [1F brief](hermes-autonomous-life-handoff/milestones/1F-single-cycle.md), [1F authorization](hermes-autonomous-life-handoff/1F-authorization.md).
- All original local milestone branches were archived unchanged. There was no 1F branch or source change at upload time. The owner accepted 1E in the 1F authorization; the `main` fast-forward was not performed before the upload request interrupted 1F.

To restore the original adjacent-folder layout, clone into a directory named `autonomous-life`, then run these commands from its root (the destination folder must not already exist):

```sh
git archive --format=tar origin/handoff hermes-autonomous-life-handoff | tar -xf - -C ..
git switch -c main --track origin/main
```

When resuming 1F, verify the original refs, fast-forward accepted 1E as specified in the authorization, and branch from that accepted commit. Use Node `26.12.1` and npm `12.2.2` for the established validation gate. The archive excludes dependencies, build output, credentials, and Hermes session data.
