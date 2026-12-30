# Glossary

**Scale denominator (N).** The number in 1/N. A 1/64 figure uses N = 64. Real-world size uses N = 1.

**Nominal size.** The finished length the scale calls for, before any shrinkage compensation.

**Compensated size.** The CAD length to model so that, after linear shrinkage, the finished part matches the nominal size. `nominal / (1 - s/100)`.

**Finished size.** The length of the cured part. Model-to-real treats the typed measurement as this length.

**Uniform scale.** Height, width, and depth share one denominator.

**Per-axis scale.** Height, width, and depth may use different denominators. The measurement names which axis it belongs to. These axes describe the subject, not the printer plate.

**Rounding step.** One of 0.01 mm, 0.1 mm, 0.5 mm, or 1 mm. The tool rounds the millimeter result to that step, then converts to the output unit. An exact halfway step rounds away from zero.

**Direction.** Real to model, model to real, or scale to scale.

**Preset.** A built-in denominator (6, 12, 16, 24, 25, 32, 35, 43, 48, 64, 72, 87, 144). Custom N is any other positive decimal.
