# DDR-0002 — Metric units and exact ratios

Status: accepted  
Date: 2026-12-30

## Context

Inputs could include feet and inches, nominal miniature heights (28 mm, 54 mm), and subject presets. The scales required now are exact ratios: 1/64, 1/35, 1/24, 1/12, and other 1/N values. The lengths used now are meters, centimeters, and millimeters.

## Decision

v1 accepts m, cm, and mm only. Input unit and output unit are chosen separately.

A scale is a positive denominator N. Built-in presets are 6, 12, 16, 24, 25, 32, 35, 43, 48, 64, 72, 87, and 144. Any other positive decimal is a custom N. Real-world size is N = 1.

Miniature millimeter conventions and subject presets are out of v1.

## Consequences

- 1/76.2 is entered as the decimal 76.2, not as a special case.
- Adding imperial units or heroic millimeter scales needs a new decision and PRD text.
