# DDR-0008 — Solo browser app, no accounts

Status: accepted  
Date: 2026-12-30  
Stack sentence superseded by [DDR-0009](0009-typescript-vite-react.md)

## Context

The app is for one person. It should open in a browser, including on another device later. It does not need sharing or accounts.

## Decision

v1 is a browser page with no login and no server requirement. The last inputs are stored in that browser. A second device keeps its own last inputs.

The UI copy is English.

No application stack is chosen. Do not add a framework, host, or repository scaffolding until a task asks to build the tool.

## Consequences

- “Open on another device” means the page can be hosted or opened as a local web app later. It does not mean v1 syncs data.
- Accounts, if they are ever added, are a new decision.
