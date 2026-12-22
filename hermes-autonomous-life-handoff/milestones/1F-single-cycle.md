# 1F — Single-cycle agent loop

**Pending. Requires explicit authorization and completed 1E.**

Goal: one complete Pino-inspired cognition cycle using the mock provider. Review the reference agent loop and prompt/observation structure where useful.

Implement a callable `step` (or equivalent): observe world → request one proposed action → validate/execute through world → capture actual result → return structured cycle summary. Keep outcome factual and distinguish proposals from executed actions. Include useful structured logging without sensitive information. Specify failure behavior for provider errors, invalid proposals and world rejection. No hidden retries or concurrent actions. Feed the previous actual outcome into the next observation/context when supported, without pretending to have implemented memory.

Add a minimal headless demonstration that executes a bounded number of explicitly requested steps or one step by default and exits. Preserve the existing smoke command behavior or clearly document any intentional CLI change.

Tests: successful complete cycle, invalid proposal, rejected action, provider failure, no available actions, feedback on the subsequent cycle, and no direct brain mutation. Run standard checks, record progress and stop. Next: 1G.
