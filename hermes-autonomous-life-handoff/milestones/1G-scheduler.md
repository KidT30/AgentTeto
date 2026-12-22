# 1G — Controlled continuous execution

**Pending. Requires explicit authorization and completed 1F.**

Goal: reliably repeat cycles with the mock provider and clean shutdown. Do not install a daemon or start an unattended service.

Implement an opt-in scheduler with configurable interval, bounded run mode, cancellation and graceful SIGINT/SIGTERM handling. Allow at most one in-flight cycle, never overlap calls. Use a sensible minimum interval; prevent hot loops after failure; specify capped backoff and stop conditions. Use injected clock/timer interfaces for fast tests where practical. The default CLI should still terminate; continuous operation requires an explicit command or flag. Include a conservative maximum cycle count for demonstration. Log actual results and failures with timestamps.

Tests: exact bounded run count, cancellation, no overlapping cycles even when work is slow, failure pacing, cleanup without hanging. Run a short bounded mock demonstration and standard checks. Do not run indefinitely during development; no live model, systemd, Docker, external service, or persistence. Report and stop. Next: 1H.
