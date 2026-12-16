# Stanford-o-poly

**Where do players land together when everyone starts on the same square?** And how often will our pawns meet their friends during the game?

[Explore the interactive board](https://polikles.github.io/pai-final-project-2026/) · [Watch the 53-second video](https://polikles.github.io/pai-final-project-2026/submission/PAI_video_DS.mp4) · [English subtitles (SRT)](submission/PAI_video_DS.srt)

A goblin stole the cards that move players around the board. That leaves two dice and a loop of 40 spaces. Stanford-o-poly lets players and game designers test how a change in the rules affects the chances of meeting. What happens if doubles earn an extra roll and three doubles in one turn send you to jail?

**Players met less often.** With four players rolling once per turn over the first 60 rounds, **9.11%** of turns ended on a space that another player also reached that round. Adding extra rolls and jail brought that share down to **7.97%**.

[![The interactive board with four players, rounds 1–60 and doubles and jail enabled. Field 07 is selected and shows shared landings in 0.57% of rounds.](docs/images/landing-heatmap.jpg)](https://polikles.github.io/pai-final-project-2026/)

## Reading the board

- **The heatmap counts rounds on one space.** In the screenshot, two or more players landed on field 07 in 33,908 of 6,000,000 rounds (0.57%). Switch to *Exactly one player* to see where pawns landed alone.
- **The chart counts turns across the whole board.** If three pawns land together, that counts as three shared turns. The denominator includes every scheduled turn, even when a player waits in jail.

Try switching from *Rounds 1 through 60* to *Round 60 only*. The first view includes the opening rounds, when the pawns are still close together. The second isolates a single round in each game.

## About the experiment

The app uses **100,000 simulated games** for each combination of two, three or four players and two rule sets. Paired games use the same first roll on each turn. The drop in shared turns held across all 15 cumulative comparisons and again at one million games per setting. The model covers movement only. It leaves out property, money and cards.

Damian Szczęch created Stanford-o-poly as a final project for Stanford’s [Probability for Artificial Intelligence course](https://pai.stanford.edu/) in Fall 2026.

Open the downloaded `index.html` in a browser to explore offline. The [experiment notes](docs/experiment.md) cover the prediction, model, checks and reproduction steps. See also the [data and sources](docs/sources.md), [AI use log](docs/ai-notes.md) and [submission guide](docs/submission.md).
