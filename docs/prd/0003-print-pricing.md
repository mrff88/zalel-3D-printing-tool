# PRD 0003 — Print pricing calculator

Status: accepted  
Date: 2026-12-30  
Calculation spec: [docs/domain/pricing-math.md](../domain/pricing-math.md)

## Problem

Pricing a resin 3D print for sale by guessing or multiplying resin cost alone misses real costs: electricity, printer and LCD depreciation, release film (FEP) wear, post-processing consumables (IPA, gloves, paper towels), failed print waste, and hands-on labor. Entering all of those by hand for every quote is slow and error-prone.

## User and shell

Same single-user static browser app as [PRD 0001](0001-product-vision.md). The app presents a tab bar at the top to switch between tools (`Scale converter` and `Print pricing`). Inputs and machine/consumable rates are saved in this browser so daily quotes only require changing the job's resin volume, print time, labor time, and parts count.

## Job

One print job in. Total cost breakdown, exact and rounded selling price, profit, and optional per-part price out.

## Inputs

### Job inputs

| Input | Values | Notes |
| --- | --- | --- |
| Resin volume | Zero or positive number (mL) | Required, from slicer |
| Print time | Zero or positive number (hours) | Required, decimal (e.g. `4.5`) |
| Post-processing labor | Zero or positive number (minutes) | Required, prep + wash + cure + support removal |
| Parts in job | Positive integer (`≥ 1`) | Default `1`. Divides job price for per-part price |

### Rates & machine setup (generic, user-entered)

| Input | Values | Default |
| --- | --- | --- |
| Currency | `PEN (S/)`, `USD ($)` | `PEN` |
| Resin price | Zero or positive (per liter, 1000 mL) | `0` |
| Printer power | Zero or positive (Watts) | `0` |
| Electricity rate | Zero or positive (per kWh) | `0` |
| Printer purchase price | Zero or positive | `0` |
| Printer lifespan | Positive number (hours, `> 0` when printer price `> 0`) | `2000` |
| LCD screen cost | Zero or positive | `0` |
| LCD lifespan | Positive number (hours, `> 0` when LCD cost `> 0`) | `2000` |
| FEP / release film cost | Zero or positive (per sheet) | `0` |
| Prints per FEP sheet | Positive number (`> 0` when FEP cost `> 0`) | `50` |
| IPA price | Zero or positive (per liter, 1000 mL) | `0` |
| IPA used per print | Zero or positive (mL) | `0` |
| Gloves & misc per print | Zero or positive (flat per job) | `0` |
| Labor hourly rate | Zero or positive (per hour) | `0` |
| Failure / waste buffer | `0` up to, and not including, `100` percent | `0` |

### Pricing

| Input | Values | Default |
| --- | --- | --- |
| Markup | Zero or positive percent | `100` |
| Rounding step | `0.01`, `0.50`, `1.00` | `0.01` |

## Outputs

For every valid input:

- **Selling price (job)**: rounded to the selected step, plus exact value (to 2 decimal places) when it differs from rounded
- **Per-part selling price**: shown when `Parts in job > 1`, both rounded and exact
- **Profit**: `rounded selling price − total cost` (and exact profit)
- **Itemized cost breakdown**:
  - Resin
  - Electricity
  - Machine depreciation
  - LCD wear
  - FEP / release film wear
  - Failure / waste buffer (applied to print-time costs only: resin + electricity + machine depreciation + LCD wear + FEP wear)
  - IPA & post-processing consumables (IPA + gloves/misc)
  - Labor
  - Total cost

## Behavior

- Internal math follows [pricing-math.md](../domain/pricing-math.md) using `decimal.js`.
- Invalid input shows an error and no result.
- Setting any optional rate (e.g. electricity, LCD, IPA, labor) to `0` cleanly zeroes that line item without requiring the user to disable it.
- Lifespan / prints-per-sheet fields only need to be `> 0` when their corresponding cost is `> 0` (or always `> 0` if entered, to prevent division by zero).

## Persistence

Save all job inputs, rates, machine setup, markup, and rounding step in this browser (`localStorage`), plus the active tool tab. If storage is unavailable, the tool still runs from defaults.

## Out of scope for this tool

- Marketplace / payment processor fee percentages (e.g. Etsy, PayPal)
- Target margin % mode (this tool uses cost-plus markup %)
- Pre-filled printer-specific defaults or resin presets database
- Multi-currency conversion or tax/VAT calculation
- STL volume estimation
