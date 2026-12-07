# Sources

- **Round counts.** Monopoly Online reported averages of 60.0, 60.4, and 53.6 rounds for two, three, and four players in a sample of 1,377 completed games with at least ten rounds. The platform uses rules that hasten the end of a game. The reported averages inform the 60-round scenario. [How Long Does a Game of Monopoly Take?](https://monopoly-game.io/en/blog/how-long-does-monopoly-take)
- **Doubles and jail.** The control uses the movement and jail timing from the classic rules. [Hasbro's Monopoly instructions](https://www.hasbro.com/common/instruct/00009.pdf#page=3)
- **Landing data.** All landing observations are simulated by `scripts/simulate.mjs`. The app uses bundled JSON derived from the [100,000-game CSV](../data/simulation-100000.csv). The [1,000,000-game CSV](../data/simulation-1000000.csv) checks sensitivity to sample size. The numbered board is original to this project.
- **Website validator.** `tools/check.mjs` comes from the starter bundle on the course materials page. [Stanford PAI Final Project](https://pai.stanford.edu/pai1/finalproject)
