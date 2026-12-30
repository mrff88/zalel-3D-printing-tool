# DDR-0003 — Three directions

Status: accepted  
Date: 2026-12-30

## Context

Useful conversions are: a real length to a scale, a finished model length back to real size, and a length already at one scale expressed at another. Deriving N from two lengths, and showing every preset at once, were left out of v1.

## Decision

The tool offers three directions:

1. Real to model, source N = 1.
2. Model to real, target N = 1.
3. Scale to scale, both denominators chosen by the user.

One formula covers all three: `nominal_mm = input_mm × (N_source / N_target)`.

## Consequences

- Model to real is how a printed or kit measurement is checked against the real object.
- Scale to scale is how a 1/35 kit measurement is rewritten at 1/16.
- A “what scale is this?” control is a later feature, not a hidden fourth mode.
