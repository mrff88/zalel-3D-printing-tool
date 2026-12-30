# Worked examples

All of these follow [scale-math.md](domain/scale-math.md). Rounded values use half-up.

## 2 m at 1/64

Real to model. Input 2 m, output mm, N = 64, shrinkage 0, step 0.01 mm.

```text
2000 mm × (1 / 64) = 31.25 mm
```

Exact and rounded: 31.25 mm.

## Back to real

Model to real. Input 31.25 mm, output m, N = 64.

```text
31.25 × (64 / 1) = 2000 mm = 2 m
```

## A 1/35 measurement expressed at 1/16

Scale to scale. Input 180 mm, from 35, to 16, output mm.

```text
180 × (35 / 16) = 393.75 mm
```

## Shrinkage of 1%

Real to model. 2 m at 1/64, output mm, s = 1, step 0.01 mm.

```text
nominal = 31.25 mm
compensated = 31.25 / 0.99 = 31.565656… mm
rounded compensated = 31.57 mm
```

## Rounding 31.25 mm

| Step | Rounded |
| --- | --- |
| 0.01 mm | 31.25 mm |
| 0.1 mm | 31.3 mm |
| 0.5 mm | 31.5 mm |
| 1 mm | 31 mm |

31.25 is equally far from 31.0 and 31.5, so the 0.5 mm step rounds away from zero to 31.5.

## Different ratio on height

Input 180 cm on Height. Height N = 12, Width N = 10, Depth N = 12. Output mm.

```text
1800 × (1 / 12) = 150 mm
```

The width denominator is stored and unused until the axis is Width.

## Centimeters in, millimeters out

Input 15 cm, real to model, N = 24, output mm.

```text
150 / 24 = 6.25 mm = 0.625 cm
```

## Custom denominator

Input 100 mm, real to model, N = 76.2, output mm.

```text
100 / 76.2 = 1.312336… mm
```

At a 0.01 mm step the rounded nominal size is 1.31 mm.

## Zero

Input 0 mm, any valid scale, output mm. Result 0 mm.
