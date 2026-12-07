import React from 'react';
import type { RefObject } from 'react';

export default function ProjectInfo({ headingRef, repositoryUrl, gamesPerSetting }: {
  headingRef: RefObject<HTMLHeadingElement>;
  repositoryUrl: string;
  gamesPerSetting: string;
}) {
  return (
    <article className="poly-info" id="poly-info" aria-labelledby="poly-info-heading">
      <h2 id="poly-info-heading" ref={headingRef} tabIndex={-1}>Project information</h2>
      <p>Stanford-o-poly asks which spaces players land on alone or together and how extra rolls for doubles and jail change those patterns. Players and board-game designers can use it to explore how movement rules affect where players meet.</p>
      <p>Created by <a href={repositoryUrl}>Damian Szczęch</a> for Stanford's Probability for AI course in Fall 2026.</p>

      <h3>How the simulation works</h3>
      <p>Two, three, or four players start on space 00 of a 40-space loop. Each round gives every player one scheduled turn. Players roll two fair six-sided dice and move clockwise by their sum. The model covers movement and jail. Cards, property, money, and optional ways to leave jail are outside the model.</p>
      <ul>
        <li><strong>One roll per turn.</strong> Players roll two dice once, even when the dice match.</li>
        <li><strong>Monopoly doubles.</strong> Players who roll a double move and roll again. A third consecutive double in one turn sends them straight to jail on space 10. On later turns, they leave jail and move once if they roll a double or reach their third attempt. <a href="https://www.hasbro.com/common/instruct/00009.pdf#page=3">Hasbro classic rules</a></li>
      </ul>
      <p><strong>Data source.</strong> We generated {gamesPerSetting} simulated games of 100 rounds for each player count and rule set. The two variants share the same first roll for each corresponding turn. The app includes the simulated counts. <a href={`${repositoryUrl}/blob/main/scripts/simulate.mjs`}>Simulation generator</a></p>
      <p>A landing is the player’s final destination after the turn. Players who stay in jail use a scheduled turn without recording a landing.</p>

      <h3>How to read the results</h3>
      <p>Choose rounds 1 through the selected round or just that round in each game. The 60-round option is based on reported online game lengths. <a href="https://monopoly-game.io/en/blog/how-long-does-monopoly-take">Monopoly Online</a></p>
      <ul>
        <li><strong>Heatmap.</strong> For each space, the color shows how often exactly one player or two or more players ended a turn there, as a share of sampled rounds. Both rule sets use the same color scale for the current settings. Select a space to see its rate and how it changes between the two rule sets.</li>
        <li><strong>Comparison table.</strong> See the leading spaces for each landing measure under both rule sets.</li>
        <li><strong>Shared-turn chart.</strong> See the percentage of all scheduled turns that ended on a shared space anywhere on the board. If three players end on the same space in one round, the chart counts three shared turns. Turns spent waiting in jail remain in the total.</li>
      </ul>

      <h3>How we checked the results</h3>
      <p>We calculated the baseline landing probabilities directly by moving the two-dice distribution around the board one round at a time. With four players over the first 60 rounds, the calculation gives a shared-turn rate of 9.12%, compared with 9.11% in the simulation. The rules and parameters are fixed in advance, so no training or locked test set was needed.</p>
      <p>At 1,000,000 games per setting, the shared-turn rates for rounds counted from the start differed from those shown here by at most about 0.03 percentage points. Spaces with similar rates sometimes swapped places in the rankings, especially in the single-round view. The results describe this simplified board and the simulated jail strategy.</p>
    </article>
  );
}
