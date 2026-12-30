# DDR-0004 — Shrinkage formula

Status: accepted  
Date: 2026-12-30

## Context

Resin finishes smaller than the CAD file. The converter needs a shrinkage percent and a defined relationship between the scale size and the size to type into CAD. Clearance floors, wall checks, and layer snapping were left out of v1.

## Decision

Linear shrinkage `s` is a single percent, `0 ≤ s < 100`.

```text
compensated_mm = nominal_mm / (1 - s/100)
```

Nominal is the finished scale size. Compensated is the CAD size.

Apply this only when the output is a model size (`N_target ≠ 1`) and `s > 0`. Model to real treats the typed value as the finished part and ignores shrinkage.

There is no per-axis shrinkage in v1.

## Consequences

- At 31.25 mm and 1%, the CAD size is 31.25 / 0.99 mm, not 31.25 × 1.01.
- The user measures their own percent. The app does not pick a resin profile.
- A CAD-sized input on model to real would double-count shrinkage, so that direction documents the finished-part rule in the result note.
