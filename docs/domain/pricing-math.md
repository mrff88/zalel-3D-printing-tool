# Pricing math

Status: calculation spec for the print pricing calculator  
Date: 2026-12-30

This file wins if a summary elsewhere disagrees with it.

## Representation

- All monetary and intermediate calculations use decimal arithmetic (`decimal.js` with `ROUND_HALF_UP`).
- `resin_ml` ≥ 0, `print_hours` ≥ 0, `labor_minutes` ≥ 0, `parts_in_job` is an integer ≥ 1.
- Rates and costs are ≥ 0.
- `failure_pct` is in `0 ≤ failure_pct < 100`.
- `markup_pct` ≥ 0.
- Rounding step `I` is one of `0.01`, `0.50`, `1.00`.

## Cost components

### 1. Print-time costs

```text
resin_cost        = (resin_ml / 1000) × resin_price_per_liter
electricity_cost  = (printer_watts / 1000) × print_hours × electricity_rate_kwh
depreciation_cost = (printer_price > 0) ? (printer_price / printer_lifespan_hours) × print_hours : 0
lcd_wear_cost     = (lcd_cost > 0) ? (lcd_cost / lcd_lifespan_hours) × print_hours : 0
fep_wear_cost     = (fep_cost > 0) ? fep_cost / prints_per_fep : 0
```

```text
print_subtotal = resin_cost + electricity_cost + depreciation_cost + lcd_wear_cost + fep_wear_cost
```

### 2. Failure / waste buffer

Applies only to `print_subtotal` (before post-processing consumables and labor):

```text
failure_buffer = print_subtotal × (failure_pct / 100)
```

### 3. Post-processing consumables & labor

```text
ipa_cost          = (ipa_ml_per_print / 1000) × ipa_price_per_liter
consumables_cost  = ipa_cost + gloves_misc_per_print
labor_cost        = (labor_minutes / 60) × labor_hourly_rate
```

### 4. Total cost & selling price

```text
total_cost          = print_subtotal + failure_buffer + consumables_cost + labor_cost
selling_price_exact = total_cost × (1 + markup_pct / 100)
```

## Rounding

Round the exact selling price using half-up to step `I`:

```text
selling_price_rounded = half_up(selling_price_exact / I) × I
```

When `parts_in_job > 1`:

```text
per_part_exact   = selling_price_exact / parts_in_job
per_part_rounded = half_up(per_part_exact / I) × I
```

Profit is reported against the rounded selling price:

```text
profit_rounded = selling_price_rounded − total_cost
```

Display monetary values rounded to 2 decimal places (`0.00`), except exact values when showing unrounded precision if helpful (2 decimal places for currency).

## Validation

Reject, and do not emit a result, when any of these is true:

- Any required numeric input is missing or not a valid finite decimal.
- Any cost, rate, volume, time, or markup is negative.
- `parts_in_job` is not an integer `≥ 1`.
- `failure_pct` is `< 0` or `≥ 100`.
- `printer_price > 0` and `printer_lifespan_hours ≤ 0`.
- `lcd_cost > 0` and `lcd_lifespan_hours ≤ 0`.
- `fep_cost > 0` and `prints_per_fep ≤ 0`.
- Rounding step is not one of `0.01`, `0.50`, `1.00`.

## Worked check set

Suppose:
- `resin_ml = 100`, `resin_price_per_liter = 40` → `resin_cost = 4.00`
- `printer_watts = 100`, `print_hours = 5`, `electricity_rate_kwh = 0.20` → `electricity_cost = 0.10`
- `printer_price = 400`, `printer_lifespan_hours = 2000`, `print_hours = 5` → `depreciation_cost = 1.00`
- `lcd_cost = 100`, `lcd_lifespan_hours = 2000`, `print_hours = 5` → `lcd_wear_cost = 0.25`
- `fep_cost = 10`, `prints_per_fep = 50` → `fep_wear_cost = 0.20`
- `print_subtotal = 4.00 + 0.10 + 1.00 + 0.25 + 0.20 = 5.55`
- `failure_pct = 10` → `failure_buffer = 0.555`
- `ipa_price_per_liter = 10`, `ipa_ml_per_print = 50`, `gloves_misc_per_print = 0.25` → `consumables_cost = 0.50 + 0.25 = 0.75`
- `labor_minutes = 15`, `labor_hourly_rate = 20` → `labor_cost = 5.00`
- `total_cost = 5.55 + 0.555 + 0.75 + 5.00 = 11.855`
- `markup_pct = 100` → `selling_price_exact = 23.71`
- At step `0.01` → `23.71`; at step `0.50` → `23.50`; at step `1.00` → `24.00`.
