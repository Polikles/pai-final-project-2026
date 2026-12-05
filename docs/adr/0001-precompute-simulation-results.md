# Precompute simulation results

**Date** 2026-12-05

**Status** Accepted

## Context

The heatmap compares five horizons and three player counts. The course app runs without network access, and each reproduction should display the same simulation results.

## Decision

Generate the counts with a seeded Node.js script and bundle its JSON output with the React app. Use the same games for the five horizons within a player-count setting.

## Consequences

Filtering the heatmap reads local results immediately. Changing the model or the number of trials requires regenerating the JSON.
