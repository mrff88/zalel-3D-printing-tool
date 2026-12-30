# Scale math

Status: calculation spec for the v1 scale converter  
Date: 2026-12-30

This file wins if a summary elsewhere disagrees with it.

## Representation

- The canonical length unit is the millimeter.
- A scale is a positive decimal denominator N. The ratio is 1/N. Real-world size uses N = 1.
- Store N as the decimal the user entered. Presets are the integers 6, 12, 16, 24, 25, 32, 35, 43, 48, 64, 72, 87, and 144.
- A measurement is one scalar tagged with an axis when the active denominators differ: Height, Width, or Depth.
- Shrinkage s is a percent in the range 0 ≤ s < 100.
- The rounding step I is one of 0.01, 0.1, 0.5, and 1, in millimeters.

Unit factors to millimeters:

| Unit | Multiply by |
| --- | --- |
| mm | 1 |
| cm | 10 |
| m | 1000 |

## Which denominators are used

Each conversion has a source denominator and a target denominator for one axis.

| Direction | Source N | Target N |
| --- | --- | --- |
| Real to model | 1 | Target scale on the selected axis |
| Model to real | Source scale on the selected axis | 1 |
| Scale to scale | From scale on the selected axis | To scale on the selected axis |

When "same scale on every axis" is on, Height, Width, and Depth share one N. The axis may be omitted.

When it is off, use the N for the selected axis. If Height, Width, and Depth are not all equal and no axis is selected, the conversion is invalid.

## Nominal size

```text
input_mm = measurement × unit_factor
nominal_mm = input_mm × (N_source / N_target)
```

Examples:

- 2 m at 1/64: `2000 × (1 / 64) = 31.25` mm
- 31.25 mm at 1/64 back to real: `31.25 × (64 / 1) = 2000` mm = 2 m
- 180 mm at 1/35 expressed at 1/16: `180 × (35 / 16) = 393.75` mm

## Compensated size

Shrinkage is the linear contraction from the CAD size to the finished part. One percent applies to every axis.

Use it only when the target is a model size (`N_target ≠ 1`) and `s > 0`.

```text
compensated_mm = nominal_mm / (1 - s/100)
```

`nominal_mm` is the finished size the scale calls for. `compensated_mm` is the size to model so the shrunken print matches that finished size.

Model to real treats the typed measurement as the finished part. Do not apply shrinkage on that direction.

When `s = 0`, compensated size equals nominal size.

The nearby approximation `nominal × (1 + s/100)` is not the spec. At 31.25 mm and 1%, that approximation is 31.5625 mm, while `31.25 / 0.99` is 31.5656… mm.

## Rounding

Round the millimeter value, then convert to the output unit.

For a positive value and step I:

```text
steps = half_up(value_mm / I)
rounded_mm = steps × I
```

Half-up means an exact halfway value rounds away from zero. 31.25 mm at a 0.5 mm step is halfway between 31.0 and 31.5 and rounds to 31.5. At a 1 mm step, 31.25 is closer to 31 and stays 31.

Implement the division in decimal arithmetic, or in integer units of 0.001 mm, so that binary floating point does not move a halfway case. Keep the exact nominal and exact compensated values available before rounding.

Display the exact value with up to 6 decimal places in the output unit, trailing zeros removed.

Output conversion from rounded millimeters:

| Output unit | Display |
| --- | --- |
| mm | rounded_mm |
| cm | rounded_mm / 10 |
| m | rounded_mm / 1000 |

## Validation

Reject, and do not emit a result, when any of these is true:

- The measurement is missing or negative. Zero is valid and yields zero.
- Any denominator in use is missing, zero, or negative.
- Shrinkage is missing, negative, or greater than or equal to 100.
- The denominators in use differ by axis and no axis is selected.
- The rounding step is not one of the four allowed values.

## Worked check set

| Case | Exact result |
| --- | --- |
| 2 m → 1/64, mm | 31.25 mm |
| 31.25 mm at 1/64 → m | 2 m |
| 180 mm from 1/35 to 1/16 | 393.75 mm |
| 2 m → 1/64, 1% shrink, compensated | 31.25 / 0.99 mm, rounds to 31.57 mm at 0.01 mm |
| 31.25 mm rounded to 0.5 mm | 31.5 mm |
| 31.25 mm rounded to 1 mm | 31 mm |
| 180 cm height at height 1/12 | 150 mm |
| 15 cm → 1/24, mm | 6.25 mm |
| 100 mm → 1/76.2 | 100 / 76.2 mm |
| 0 mm → 1/12 | 0 mm |
