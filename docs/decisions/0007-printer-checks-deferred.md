# DDR-0007 — Printer checks deferred

Status: accepted  
Date: 2026-12-30

## Context

The Elegoo Saturn 4 Ultra 16K plate is 211.68 × 118.37 × 220 mm, with 14 × 19 µm pixels. Fit, orientation, sectioning, feature-size warnings, and support margin all change a length into a printability judgment. v1 was scoped as pure scale math plus shrinkage.

## Decision

The v1 calculator does not read the printer profile. The profile and a few saved comparisons live in [saturn-4-ultra-16k.md](../domain/saturn-4-ultra-16k.md) for a later tool.

## Consequences

- A 225 mm result is a successful conversion even though it does not fit the plate.
- Plate fit should be a separate tool or a later PRD, using subject axes from DDR-0005 mapped onto printer axes there.
- Pixel warnings must treat X and Y as 14 µm and 19 µm, not as a square pixel.
