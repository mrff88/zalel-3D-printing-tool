# Roadmap

Date: 2026-12-30

v1 is the scale converter in [PRD 0002](prd/0002-scale-converter.md). Nothing below is authorized until its own PRD says so.

## After the calculator

1. **Plate fit.** Use [the Saturn 4 Ultra 16K profile](domain/saturn-4-ultra-16k.md) to say whether a model length fits X, Y, or Z, including a user-entered support or raft margin, and which subject axis is placed on printer Z.
2. **Feature warning.** Compare a second, smaller measurement with the 14 µm and 19 µm pixels and with the chosen layer height.
3. **Sectioning.** When a length does not fit the chosen axis, report how many sections of a chosen maximum length are required.
4. **Clearance and walls.** Keep a minimum mating gap instead of scaling the gap with the part. Flag a wall under a user-set minimum.
5. **Layer snap.** Optionally round a height to a multiple of the layer thickness.

## Possible scale extensions

- Show one real measurement at several presets in one view.
- Derive N from a real length and a desired model length.
- Nominal miniature heights (28 mm, 32 mm, 54 mm, 75 mm) once an assumed human height is part of the spec.
- A parts list, still using the same formula per row.

## Filament

Filament tools are separate tools that may share unit conversion and the 1/N formula. They get their own printer profile, shrinkage or flow behavior, and PRD. The resin scale converter stays a one-measurement calculator.

## Explicitly unscheduled

Accounts, sync between devices, STL import, and a slicer.
