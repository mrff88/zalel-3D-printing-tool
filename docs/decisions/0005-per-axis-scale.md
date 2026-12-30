# DDR-0005 — Per-axis scale

Status: accepted  
Date: 2026-12-30

## Context

Some figures use a different ratio on height than on width or depth. The v1 job is still one measurement, so three results cannot be inferred from one number.

## Decision

A switch, on by default, forces Height, Width, and Depth to share one denominator.

When the switch is off, the user edits three denominators and must choose the axis of the measurement whenever those denominators differ. The result uses that axis only.

Axes are the subject’s height, width, and depth. They are not the printer’s X, Y, and Z. Printer orientation belongs with the deferred plate-fit tool.

Real-world size stays 1/1 on every axis.

## Consequences

- Non-uniform scale is usable without a parts list: convert the height, then the width, each as its own run.
- The unused axis denominators are kept with the last inputs so the next run can switch axis.
- Heroic “28 mm” presets are still out of scope. Those are a different scale system, not a second denominator.
