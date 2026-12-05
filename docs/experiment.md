# Stanford-o-poly Experiment

## Research question

Which spaces most often receive exactly one player, and which most often receive more than one player in the same round, in games with two, three, or four players?

## Prediction recorded before simulation

The student is **90% confident** that **fewer than 10% of all rolls** will end on a space shared with at least one other player in the same round.

## Model

All players start on space 0 of a loop of 40 numbered spaces. A turn is one roll of two fair six-sided dice. The player advances by their sum and wraps around after space 39. Everyone takes one turn per round. Each space is neutral and doubles are ordinary rolls. Count destinations once all players have moved in the round.

Generate 1,000 simulated games for each of the 2-, 3-, and 4-player settings. Run each game for 100 rounds and use its prefixes for the 10-, 20-, 60-, 80-, and 100-round comparisons. The generator seed is `20261205`. [The round-count reference](sources.md) motivates the 60-round setting.

## Measures

| Measure | Numerator | Denominator |
| --- | --- | --- |
| Exactly one on a space | Sampled rounds ending with exactly one player on that space | Sampled rounds |
| Two or more on a space | Sampled rounds ending with at least two players on that space | Sampled rounds |
| Shared turns across the board | Turns ending on a space with at least one other player at the end of the same round | All turns in the sampled rounds |

Use rounds 1 through the selected round for cumulative estimates or select the last round alone. Each field event contributes at most once per round to its heatmap. A round with all three players on one space contributes one event to that space's shared heatmap and three turns to the shared-turn measure. Keep all ties in the rankings.

Consecutive rounds from a game share a trajectory. Use whole games as the independent units when estimating sampling uncertainty across rounds.

## Baseline results

The table gives the percentage of turns on shared spaces across all rounds up to each horizon.

| Players | 10 rounds | 20 rounds | 60 rounds | 80 rounds | 100 rounds |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 | 5.43% | 4.13% | 3.05% | 2.91% | 2.81% |
| 3 | 11.00% | 8.56% | 6.26% | 5.96% | 5.74% |
| 4 | 16.07% | 12.63% | 9.21% | 8.74% | 8.49% |

Across each generated game counted once through round 100, 56,799 of 900,000 turns (6.31%) ended on shared spaces. The prediction held for the pooled experiment and for each 60-round scenario. The shared-turn rate exceeded 10% for three players over the first 10 rounds and for four players over the first 10 and 20 rounds. The early excess is consistent with players starting together and reaching a narrower range of spaces in the first few moves.

Regenerating the landing data produced an identical file. A numerical check compared all field rates against the exact model, calculated by propagating the two-dice distribution round by round. The reported rates describe the simulated rules and carry sampling variation.

## Follow-up control

Run a separate comparison with the official doubles behavior later. Allow the extra rolls from doubles and account for the third consecutive double sending a player to jail. Keep the final destination of each player's turn as the unit of comparison.

## Reproduce locally

Use Node.js in a Linux checkout or a temporary Linux directory. The simulation and course checker require no dependencies.

```sh
npm ci
node scripts/simulate.mjs
node tools/check.mjs
npm run build
npm run dev
```

The simulation writes `app/simulation.json`. The PAI upload uses the `app/` folder.
