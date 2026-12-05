# Pair the doubles control with the baseline

**Date** 2026-12-05

**Status** Accepted

## Context

The control compares how the Monopoly doubles rule changes landings on the numbered board. Extra rolls and jail introduce turns with several moves or no move.

## Decision

Pair the first roll of each scheduled turn across rule sets and draw any extra rolls from a separate seeded stream. Measure the final landing of a moving player and use all scheduled turns for the board-wide rate.

## Consequences

Both heatmaps use the same sample size, color scale, and definition of a landing for the selected settings. An unsuccessful wait in jail contributes a scheduled turn without a landing.
