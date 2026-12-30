# Documentation

Read these before changing what the product does. `docs/domain/scale-math.md` is the calculation spec for the scale converter.

| Doc | Role |
| --- | --- |
| [prd/0001-product-vision.md](prd/0001-product-vision.md) | What the app is, who it is for, and what v1 includes |
| [prd/0002-scale-converter.md](prd/0002-scale-converter.md) | Requirements, inputs, outputs, and acceptance tests for the first tool |
| [prd/0003-print-pricing.md](prd/0003-print-pricing.md) | Requirements, inputs, outputs, and acceptance tests for the print pricing tool |
| [domain/scale-math.md](domain/scale-math.md) | Formulas, units, rounding, validation for the scale converter |
| [domain/pricing-math.md](domain/pricing-math.md) | Formulas, cost components, rounding, validation for print pricing |
| [domain/resin-shrinkage.md](domain/resin-shrinkage.md) | Why compensated size differs from nominal size |
| [domain/saturn-4-ultra-16k.md](domain/saturn-4-ultra-16k.md) | Printer facts saved for later tools. Unused by the v1 calculator |
| [glossary.md](glossary.md) | Terms used in the docs |
| [examples.md](examples.md) | Worked conversions |
| [roadmap.md](roadmap.md) | What comes after v1, including filament |
| [decisions/](decisions/) | Design decision records |

When a locked choice changes, add a new file in `decisions/` and update the PRD and the calculation spec in the same change.
