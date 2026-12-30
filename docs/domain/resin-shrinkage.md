# Resin shrinkage

Date: 2026-12-30

Resin parts finish smaller than the file that was sliced. How much depends on the resin, the exposure, and the geometry. This project does not ship a resin database. The user types a linear shrinkage percent they trust for their setup. Zero means the CAD size and the finished size are the same.

## What the percent means

If a finished part should be `nominal` and the resin shrinks by `s` percent of the CAD size:

```text
finished = CAD × (1 - s/100)
CAD = finished / (1 - s/100)
```

The scale converter’s nominal size is `finished`. The compensated size is `CAD`. See [scale-math.md](scale-math.md).

## What the user should measure

Print a known CAD length, measure the finished length, and compute:

```text
s = (1 - finished / CAD) × 100
```

A 100.00 mm CAD bar that finishes at 99.00 mm is 1% shrinkage. Use that percent until a new resin or exposure changes it.

## Scope in v1

- One percent for height, width, and depth.
- Applied when the tool is producing a model size.
- Omitted when the tool is converting a finished model measurement back to real-world size, because that measurement is already the shrunken part.

A different percent per axis, or a percent that varies with thickness, needs a new decision before it becomes part of the tool.
