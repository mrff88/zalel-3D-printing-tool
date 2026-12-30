# PRD 0002 — Scale converter

Status: accepted for v1  
Date: 2026-12-30  
Calculation spec: [docs/domain/scale-math.md](../domain/scale-math.md)

## Problem

Figure and vehicle measurements are published in meters or millimeters, and the printed piece has to be a chosen scale such as 1/64 or 1/12. Doing that by hand is easy to mis-key when the source is already at another scale, when height uses a different ratio than width, or when the CAD file must be grown to offset resin shrinkage.

## User and shell

A single user in a browser. No login. The page works without a server. The last inputs are restored from this browser on the next visit. Another device starts from the defaults until the user enters them there.

Implementation is [DDR-0009](../decisions/0009-typescript-vite-react.md): TypeScript, Vite, React, decimal.js, and Vitest. The page is static. The scale formula stays in a module the UI only calls.

## Job

One measurement in. One nominal result out, plus a compensated result when shrinkage is greater than zero and the result is a model size.

## Directions

1. **Real to model.** A real-world length becomes a length at the target scale.
2. **Model to real.** A finished model length becomes the real-world length. The typed value is the finished part. Shrinkage does not change this result.
3. **Scale to scale.** A length already at one scale becomes the length at another scale.

Real-world size is scale 1/1.

## Inputs

| Input | Values | Notes |
| --- | --- | --- |
| Direction | Real to model, Model to real, Scale to scale | Required |
| Measurement | Zero or a positive number | One scalar |
| Input unit | m, cm, mm | Required |
| Output unit | m, cm, mm | Required. Independent of the input unit |
| Scale | Preset or custom positive denominator N, meaning 1/N | Real-world side is fixed at 1/1 |
| Same scale on every axis | On by default | Off reveals Height, Width, and Depth denominators |
| Axis | Height, Width, or Depth | Required only when the scale in use has different denominators across axes |
| Shrinkage | 0 up to, and not including, 100 percent | Default 0. One percent for every axis |
| Rounding step | 0.01 mm, 0.1 mm, 0.5 mm, 1 mm | Applied to the millimeter value |

Preset denominators: 6, 12, 16, 24, 25, 32, 35, 43, 48, 64, 72, 87, 144. Custom N accepts a positive decimal such as 76.2. The default preset is 64.

Scale to scale shows a From scale and a To scale. Each follows the same uniform or per-axis rule. Real to model edits only the target scale. Model to real edits only the source scale.

## Outputs

For every valid input:

- Exact nominal size in the output unit
- Nominal size rounded to the selected step
- The formula in plain numbers, so the step can be checked

When shrinkage is greater than zero and the output is a model size (the target denominator is not 1):

- Exact compensated size
- Compensated size rounded to the same step

When shrinkage is 0, the compensated size equals the nominal size and the page shows a single model size.

Model to real shows the real-world size only, with the note: this direction treats the measurement as the finished part.

## Behavior

- Internal math follows [scale-math.md](../domain/scale-math.md).
- Axes are the subject’s height, width, and depth. They are not printer axes.
- Non-uniform mode stores three denominators so the next measurement can use another axis. The page still returns one result, for the selected axis.
- Invalid input shows an error and no result.
- Switching direction keeps the measurement, units, rounding, and shrinkage. Scales stay attached to the role they already had (source or target) where that role still exists.

## Defaults

| Input | Default |
| --- | --- |
| Direction | Real to model |
| Measurement | Empty |
| Input unit | m |
| Output unit | mm |
| Scale | 1/64, same on every axis |
| Shrinkage | 0 |
| Rounding step | 0.01 mm |

## Persistence

Save the last direction, measurement, units, scales, axis, uniform switch, shrinkage, and rounding step in this browser. If storage is unavailable, the tool still runs from the defaults.

## Acceptance

1. 2 m, real to model, 1/64, 0% shrinkage, output mm, step 0.01 mm → exact 31.25 mm, rounded 31.25 mm.
2. 31.25 mm, model to real, 1/64, output m → exact 2 m. A non-zero shrinkage does not change it.
3. 180 mm, scale to scale, from 1/35 to 1/16, output mm, 0% shrinkage → exact 393.75 mm.
4. 2 m, real to model, 1/64, 1% shrinkage, output mm, step 0.01 mm → exact nominal 31.25 mm, exact compensated 31.25 / 0.99 mm, rounded compensated 31.57 mm.
5. A nominal 31.25 mm displayed at the 0.5 mm step → 31.5 mm. At the 1 mm step → 31 mm.
6. 180 cm on Height, Height 1/12, Width 1/10, Depth 1/12, output mm → 150 mm.
7. 15 cm, real to model, 1/24, output mm → 6.25 mm. The same result in cm is 0.625 cm.
8. 100 mm, real to model, custom 1/76.2, output mm → 100 / 76.2 mm.
9. 0 mm at any valid scale → 0 in the output unit.
10. A negative measurement, a denominator of 0 or below, shrinkage below 0, and shrinkage of 100 or more each show an error and no result.
11. Different per-axis denominators with no axis chosen show an error and no result.
12. Reloading the page restores the last inputs in this browser.

## Out of scope for this tool

- Comparing several scales in one view
- Deriving N from a desired print height
- Nominal miniature heights such as 28 mm or 54 mm
- Subject presets (adult, vehicle, and similar)
- Imperial units
- A parts list or several named dimensions in one result
- Build-volume fit, plate orientation, sectioning, pixel-size warnings, and support margin
- Mating clearance, minimum wall thickness, and snapping to a layer height
- A different shrinkage percent per axis
- Accounts, sync, and shared projects
- Importing STL or slicer files
