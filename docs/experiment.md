# Stanford-o-poly Experiment

## Research question

Which spaces most often receive exactly one player, and which most often receive more than one player in the same round, in games with two, three, or four players?

The comparison lets players and board-game designers explore how movement rules change where players meet. It also shows how a shared starting position affects early rounds in a simple random walk.

## Prediction recorded before simulation

Before running the first simulation, the student recorded **90% confidence** that **fewer than 10% of all rolls** would end on a space shared with at least one other player in the same round. Each baseline turn has one roll, so the baseline turn rate evaluates this prediction.

## Model

All players start on space 0 of a loop of 40 numbered spaces. Each movement roll uses two fair six-sided dice. The player advances by their sum and wraps around after space 39. Everyone has one scheduled turn per round.

- **Baseline.** Each player rolls once per turn, with every field treated as neutral.
- **Doubles control.** The first and second consecutive doubles in a turn each move the player and earn another roll. A third sends the player directly to jail on space 10 and ends their turn. An ordinary landing on space 10 is a visit. While in jail the player attempts to roll doubles on each turn. The first successful attempt releases them and moves them by the sum of the dice, ending the turn. On the third attempt, the player moves with the result even when the dice differ. The fines and card options are outside the movement model, and every other field stays neutral. [Hasbro's classic rules](https://www.hasbro.com/common/instruct/00009.pdf#page=3)

The [simulation generator](../scripts/simulate.mjs) creates 100,000 games per rule set for each of the 2-, 3-, and 4-player settings, a total of 300,000 paired games. Each simulated game lasts 100 rounds. The 10-, 20-, 60-, and 80-round views reuse the corresponding opening rounds. The same first roll, generated with seed `20261205`, is used for each paired turn in both variants. Extra rolls use a separate stream with seed `167911429`. The board size and dice come from the simplified game design, and the player counts are the scenarios being compared. The 60-round setting approximates lengths reported by [Monopoly Online](sources.md).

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
| 2 | 5.76% | 4.41% | 3.17% | 3.00% | 2.89% |
| 3 | 11.15% | 8.59% | 6.21% | 5.90% | 5.70% |
| 4 | 16.06% | 12.46% | 9.11% | 8.65% | 8.38% |

Across each generated game counted once through round 100, 5,642,276 of 90,000,000 turns (6.27%) ended on shared spaces. The prediction held for the pooled experiment and for each 60-round scenario. The shared-turn rate exceeded 10% for three players over the first 10 rounds and for four players over the first 10 and 20 rounds. The early excess is consistent with players starting together and reaching a narrower range of spaces in the first few moves.

## Doubles control results

The table gives the percentage of scheduled turns with a shared landing across all rounds up to each horizon.

| Players | 10 rounds | 20 rounds | 60 rounds | 80 rounds | 100 rounds |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 | 4.16% | 3.33% | 2.75% | 2.67% | 2.63% |
| 3 | 8.06% | 6.48% | 5.40% | 5.27% | 5.19% |
| 4 | 11.66% | 9.48% | 7.97% | 7.78% | 7.66% |

Across each generated game counted once through round 100, 5,149,057 of 90,000,000 scheduled turns (5.72%) ended in shared landings. The baseline was 6.27%, a difference of −0.55 percentage points using the unrounded rates. Players stayed in jail without moving on 622,129 scheduled turns in the control. The shared-turn rate was lower in each of the 15 cumulative comparisons.

Over 60 rounds with four players, the most frequent exactly-one landing shifted from field 08 (9.41% of rounds) to field 10 (10.74%), which receives players sent to jail. The most frequent shared landing stayed at field 07 (0.61% and 0.57% of rounds, respectively).

## Evaluation

The rules and parameters are fixed by the design of the experiment. No model is fitted to observations, so a locked test set is unnecessary. Regenerating the 100,000-game landing data produces the same file. Unit tests check extra rolls, jail entry, release, and ordinary visits to field 10.

The baseline can also be calculated directly. Start with all probability on space 00 and spread it each round according to the probabilities of the two-dice sums, wrapping around the board. If the probability that a given player reaches a space is `p`, the chance that one or more of the other `n − 1` players also reach it is `1 − (1 − p)^(n − 1)`. Weight this by `p` and sum over the 40 spaces to get the shared-turn rate for that round. Average the round rates for a cumulative comparison.

With four players over the first 60 rounds, the direct calculation gives **9.12%**, compared with **9.11%** in the simulation. Across all 15 cumulative baseline scenarios, the biggest difference is about **0.027 percentage points**. For the 15 single-round baseline scenarios, it is about **0.095 percentage points**.

## Sample size check

We compared 1,000, 10,000, 100,000, and 1,000,000 games per player count and rule set using the same seeds and horizons. These runs check sensitivity to sample size. They share seeds, so the comparisons are not independent replications.

| Games per setting | Baseline shared turns | Monopoly doubles shared turns |
| ---: | ---: | ---: |
| 1,000 | 6.311% | 5.715% |
| 10,000 | 6.255% | 5.715% |
| 100,000 | 6.269% | 5.721% |
| 1,000,000 | 6.277% | 5.729% |

These rates pool the 100-round games for all player counts. Across the cumulative comparisons, the largest difference from the 100,000-game rate was 0.331 percentage points for 1,000 games, 0.111 points for 10,000 games, and about 0.03 points for 1,000,000 games. Every cumulative rate stayed on the same side of the 10% threshold at all four sample sizes. The doubles and jail variant had a lower rate in all 15 cumulative comparisons in the 1,000,000-game run.

Across the cumulative comparisons, individual field rates differed by at most about 0.085 percentage points between 100,000 and 1,000,000 games. The leading field changed in 3 of 60 cumulative rankings and 27 of 60 single-round rankings. For four players over the first 60 rounds under the baseline, field 08 led exactly-one landings at 100,000 games. At 1,000,000 games, field 07 led field 08 by about 0.004 percentage points. The interactive view uses the 100,000-game data and reports the most frequent fields in that sample.

These differences measure sensitivity to sample size. They are separate from the student's initial confidence in the prediction. The simulation describes a fixed-length movement model with a shared start, neutral spaces outside the modeled jail rule, and a single jail strategy. Real games add movement cards, other ways to enter and leave jail, and game-ending rules that can affect where and when players land.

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

The simulation writes the [100,000-game CSV](../data/simulation-100000.csv) and derives `app/simulation.json` from it. Run `node scripts/simulate.mjs --from-csv` to rebuild the JSON from that CSV. Run `npm run portable` after changing the interface or data to refresh `index.html`. The PAI upload uses the `app/` folder.

The CSV gives one row per space, rule set, player count, round count, and round window. `allRounds` covers the rounds through the selected round, while `lastRound` covers the selected round alone. Divide `exactly_one_rounds` or `multiple_rounds` by `sampled_rounds` to obtain the heatmap rate. For the summary, sum `shared_turns` across the 40 spaces and divide by `players × sampled_rounds`.

Run the simulator with `--games 1000`, `--games 10000`, or `--games 1000000` to reproduce the [1,000-game CSV](../data/simulation.csv), [10,000-game CSV](../data/simulation-10000.csv), or [1,000,000-game CSV](../data/simulation-1000000.csv).
