# Stanford-o-poly Experiment

## Research question

Which spaces most often receive exactly one player, and which most often receive more than one player in the same round, in games with two, three, or four players?

## Prediction recorded before simulation

The student is **90% confident** that **fewer than 10% of all rolls** will end on a space shared with at least one other player in the same round.

## Model

All players start on space 0 of a loop of 40 numbered spaces. Each movement roll uses two fair six-sided dice. The player advances by their sum and wraps around after space 39. Everyone has one scheduled turn per round.

- **Baseline.** Each player rolls once per turn, with every field treated as neutral.
- **Doubles control.** The first and second consecutive doubles in a turn each move the player and earn another roll. A third sends the player directly to jail on space 10 and ends their turn. An ordinary landing on space 10 is a visit. While in jail the player attempts to roll doubles on each turn. The first successful attempt releases them and moves them by the sum of the dice, ending the turn. On the third attempt, the player moves with the result even when the dice differ. The fines and card options are outside the movement model, and every other field stays neutral. [Hasbro's classic rules](https://www.hasbro.com/common/instruct/00009.pdf#page=3)

Generate 1,000 games per rule set for each of the 2-, 3-, and 4-player settings. Run each game for 100 rounds and use its prefixes for the 10-, 20-, 60-, 80-, and 100-round comparisons. The same first roll, generated with seed `20261205`, is used for each paired turn in both variants. Extra rolls use a separate stream with seed `167911429`. [The round-count reference](sources.md) motivates the 60-round setting.

## Measures

| Measure | Numerator | Denominator |
| --- | --- | --- |
| Exactly one on a space | Sampled rounds in which exactly one player's final move reaches that space | Sampled rounds |
| Two or more on a space | Sampled rounds in which at least two players' final moves reach that space | Sampled rounds |
| Shared turns across the board | Turns whose final destination is also reached by another player in the same round | All scheduled turns in the sampled rounds |

Count each player's final destination after their turn, including transfers to jail. The first two failed attempts in jail contribute no landing and still count as scheduled turns. Use rounds 1 through the selected round for cumulative estimates or select the last round alone. Each field event contributes at most once per round to its heatmap. If all three players' final moves reach the same space, it contributes one event to that space's shared heatmap and three turns to the shared-turn measure. Keep all ties in the rankings.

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

## Doubles control results

The table gives the percentage of scheduled turns with a shared landing across all rounds up to each horizon.

| Players | 10 rounds | 20 rounds | 60 rounds | 80 rounds | 100 rounds |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 | 4.05% | 3.26% | 2.77% | 2.64% | 2.66% |
| 3 | 8.19% | 6.71% | 5.36% | 5.23% | 5.16% |
| 4 | 11.92% | 9.41% | 7.95% | 7.78% | 7.66% |

Across each generated game counted once through round 100, 51,435 of 900,000 scheduled turns (5.72%) ended in shared landings. The baseline was 6.31%, a difference of −0.60 percentage points using the unrounded rates. Players stayed in jail without moving on 6,235 scheduled turns in the control. The shared-turn rate was lower in each of the 15 cumulative comparisons.

Over 60 rounds with four players, the most frequent exactly-one landing shifted from field 07 (9.50% of rounds) to field 10 (10.87%), which receives players sent to jail. The most frequent shared landing stayed at field 07 (0.63% and 0.58% of rounds, respectively).

The rerun reproduced all baseline field counts at every horizon. Unit tests check extra rolls, jail entry, release, and ordinary visits to field 10. The results are simulation estimates for the chosen jail strategy.

## Sample size check

We repeated the comparison at 10,000 and 100,000 games per player count and rule set using the same seeds and horizons. This checks whether the estimates are sensitive to the number of simulated games.

| Games per setting | Baseline shared turns | Monopoly doubles shared turns |
| ---: | ---: | ---: |
| 1,000 | 6.311% | 5.715% |
| 10,000 | 6.255% | 5.715% |
| 100,000 | 6.269% | 5.721% |

These rates pool the 100-round games for all player counts. In the 15 cumulative comparisons per rule set, the largest difference from the 100,000-game rate was 0.331 percentage points for 1,000 games and 0.111 points for 10,000 games. Every rate stayed on the same side of the 10% threshold at all three sample sizes.

Field rankings were more sensitive. For the 60-round comparison, the leading field changed from 1,000 to 100,000 games in 7 of the 12 rankings across player counts, rule sets, and landing measures. For instance, field 07 led exactly-one landings with four players under the baseline at 1,000 games. At 100,000 games, field 08 led at 9.411% of rounds, only 0.021 percentage points ahead of field 07. The larger CSVs make these close rankings available for comparison. The interactive view uses the original 1,000-game data.

## Reproduce locally

Open the repository's `index.html` in a browser for a portable preview. The file contains the interface, styles, and both sets of simulated results.

Use Node.js in a Linux checkout or a temporary Linux directory. The simulation and course checker require no dependencies.

```sh
npm ci
node --test
node scripts/simulate.mjs
node tools/check.mjs
npm run portable
npm run dev
```

The simulation writes [the CSV dataset](../data/simulation.csv) and derives `app/simulation.json` from it. Run `node scripts/simulate.mjs --from-csv` to rebuild the JSON from the existing CSV. Run `npm run portable` after changing the interface or data to refresh `index.html`. The PAI upload uses the `app/` folder.

The CSV gives one row per space, rule set, player count, round count, and round window. `allRounds` covers the rounds through the selected round, while `lastRound` covers the selected round alone. Divide `exactly_one_rounds` or `multiple_rounds` by `sampled_rounds` to obtain the heatmap rate. For the summary, sum `shared_turns` across the 40 spaces and divide by `players × sampled_rounds`.

Run `node scripts/simulate.mjs --games 10000` and `node scripts/simulate.mjs --games 100000` to regenerate the [10,000-game CSV](../data/simulation-10000.csv) and [100,000-game CSV](../data/simulation-100000.csv).
