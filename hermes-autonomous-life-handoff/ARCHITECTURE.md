# Architecture: design direction, not implemented functionality

## Purpose

A persistent artificial life engine, not a conventional task-completion chatbot. Its first inhabitant is a bird. It should eventually act without user instructions, develop simulated needs, learn preferences, maintain relationships, and produce real creative artifacts. Simulated feelings are not evidence of consciousness.

## Core boundaries

- World: owns time, places, objects, action availability and outcomes. Only validated world operations mutate world state.
- Brain: consumes observations and proposes actions using an interchangeable cognition provider. It does not declare outcomes or directly change the world.
- Runtime: sequences observations, decisions, validation, execution, feedback and scheduling. Routine actions can eventually use deterministic autopilot instead of model calls.
- Persistence (later): authoritative event history plus separate, fallible subjective memory, stable identity, restart recovery.
- Tools (later): explicitly granted capabilities, constrained budgets and isolated execution. No access to host credentials, unrestricted shell, external spending or self-granted permissions.
- Viewer (later): reads world and cognitive summaries; the renderer never becomes the source of truth.

The eventual Pino-inspired cycle is sense → update internal state → decide → validate and act → receive actual outcome → learn. Periodic sleep/reflection is a later subsystem, not required for every cycle.

## Proposed stack

Node.js, TypeScript (strict), npm, minimal Node-compatible automated testing, Git. Use a supported installed Node LTS where possible. DeepSeek Flash is the eventual model provider, with the exact current identifier verified at integration. SQLite, WebSockets, Three.js, local embeddings and Docker are potential later choices, not dependencies to install now. Prefer simple modules before frameworks or monorepos.

These are provisional design choices for the new project, not claims about Pino's production stack. Review them as requirements become concrete. Preserve brain/world independence and provider substitutability.

## Runtime contract direction

A world exposes observations and available action specifications. A cognition provider returns a proposed action with arguments. The world validates the action against the actual state and returns a success or failure result. The next cycle observes the new authoritative state. Initially use in-process interfaces; a socket protocol can be added later without forcing premature networking.
