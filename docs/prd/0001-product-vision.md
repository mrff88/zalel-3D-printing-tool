# PRD 0001 — Product vision

Status: accepted  
Date: 2026-12-30

## Product

3D Print Tool is a personal set of small tools for making printed parts. Each tool does one job. The app starts with resin printing and can gain filament tools later without turning the resin tools into a second slicer.

The current printer is an Elegoo Saturn 4 Ultra 16K. Its build volume, pixel size, and layer range are recorded in [the printer profile](../domain/saturn-4-ultra-16k.md). The first tool does not read that profile.

## User

One person, using a browser on this PC and possibly another device later. There is no account, no sharing, and no multi-user data.

## v1

One tool: the Scale Converter in [PRD 0002](0002-scale-converter.md).

It converts a single metric measurement among real-world size and exact scale ratios (1/N), in either direction, or from one scale to another. The user can set a different ratio on height, width, and depth. A shrinkage percent produces a compensated CAD size. Display rounding uses a step the user picks.

## Product rules

- Show the exact result and the rounded result.
- Keep printer limits, resin wall rules, and filament behavior in their own later tools.
- Prefer a new tool over adding a second job to the scale converter.
- Record behavior changes as a design decision, then update the PRD and [the calculation spec](../domain/scale-math.md).
- Build with TypeScript, Vite, React, decimal.js, and Vitest ([DDR-0009](../decisions/0009-typescript-vite-react.md)).

## Success for v1

The worked examples in [examples.md](../examples.md) match the tool. A 2 m measurement at 1/64 shows 31.25 mm. With 1% shrinkage, the compensated size is 31.25 / 0.99 mm.

## Later, on purpose

Fit on the Saturn plate, feature-size warnings, sectioning, mating clearances, wall thickness, layer snapping, miniature "28 mm" conventions, subject presets, parts lists, and filament tools. See [the roadmap](../roadmap.md).
