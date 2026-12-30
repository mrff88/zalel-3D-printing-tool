# DDR-0009 — TypeScript, Vite, React, decimal.js, Vitest

Status: accepted  
Date: 2026-12-30  
Supersedes: the stack sentence in [DDR-0008](0008-solo-browser-no-accounts.md)

## Context

The scale converter is a static browser page. Its accuracy depends on decimal rounding, not on the UI framework. The app is expected to gain more tools (plate fit, then filament) and should stay easy to extend. DDR-0008 left the stack undecided and forbade scaffolding until a build task.

## Decision

Build with:

| Piece | Role |
| --- | --- |
| TypeScript, strict mode | Types for millimeters, denominators, and percents |
| Vite | Static page, no server |
| React | Screens and form state |
| decimal.js | Nominal size, compensated size, and half-up rounding |
| Vitest | Acceptance cases against the math module, without a browser |

The scale formula lives in a module that imports neither React nor the DOM. Screens call that module and render exact and rounded values.

Styling is plain CSS. No component library and no utility framework.

Add a router when a second tool needs its own screen. v1 is one screen.

Do not scaffold this stack until a task asks to build the tool.

## Consequences

- Halfway steps such as 31.25 mm at 0.5 mm use decimal.js half-up rounding (`ROUND_HALF_UP`), matching [scale-math.md](../domain/scale-math.md).
- A plate-fit or filament tool adds a screen and reuses the math module.
- Accounts, a backend, Next.js, and Electron stay out of the app.
- [DDR-0008](0008-solo-browser-no-accounts.md) still stands for no login, browser-local inputs, and English copy.
