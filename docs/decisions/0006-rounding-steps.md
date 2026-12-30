# DDR-0006 — Rounding steps

Status: accepted  
Date: 2026-12-30

## Context

Model sizes are typed into CAD at a practical precision. The useful steps named for v1 are 0.01 mm, 0.1 mm, 0.5 mm, and 1 mm. The exact value still has to be visible.

## Decision

The user picks one of those four steps. The tool rounds the millimeter result to that step, then converts to the output unit.

Halfway values round away from zero. 31.25 mm at a 0.5 mm step displays as 31.5 mm.

The exact nominal value, and the exact compensated value when shown, stay available at up to 6 decimal places in the output unit.

Rounding is implemented in decimal arithmetic, or in integer units of 0.001 mm, so binary floating point does not decide a halfway case.

## Consequences

- A result shown in meters is still rounded on the millimeter, then scaled. The step is never 0.01 m.
- Adding steps such as 0.05 mm needs a new decision.
