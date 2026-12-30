# DDR-0001 — Single-measurement calculator

Status: accepted  
Date: 2026-12-30

## Context

The first tool could convert one number, a set of named dimensions, or a parts list for a figure. The daily job described for v1 is one measurement at a time. Named dimensions and parts lists can reuse the same formula later.

## Decision

Each conversion takes one scalar and returns one nominal result. A compensated result is added only when shrinkage applies.

The data model may remember three axis denominators, and still returns one number for the chosen axis.

## Consequences

- The page stays a calculator.
- A future parts list is a new PRD that calls the same math per row.
- The UI does not invent height, width, and depth outputs from a single unlabeled measurement.
