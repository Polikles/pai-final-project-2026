import React from 'react';
import type { RefObject } from 'react';

export default function ProjectInfo({ headingRef, repositoryUrl }: {
  headingRef: RefObject<HTMLHeadingElement>;
  repositoryUrl: string;
}) {
  return (
    <article className="poly-info" id="poly-info" aria-labelledby="poly-info-heading">
      <h2 id="poly-info-heading" ref={headingRef} tabIndex={-1}>Project information</h2>
      <p>The project explores where players land most frequently on a 40-space board and how doubles change the chance of two or more players landing in the same field.</p>
      <p>Created by <a href={repositoryUrl}>Damian Szczęch</a> for Stanford's Probability for AI course in Fall 2026.</p>

      <h3>How the game works</h3>
      <p>We were about to play a regular game of Stanford-o-poly a thousand times when a mischievous goblin stole the cards that send players to other spaces. It was surprising and annoying, but it helped us simplify the simulation. Everyone starts on field 00. In each round, players roll two dice and move clockwise by their sum. The simulation tracks movement on the numbered board and leaves out the players' bank balances.</p>
      <ul>
        <li><strong>One roll per turn.</strong> Each player rolls two dice once per round, including when the dice match.</li>
        <li><strong>Monopoly doubles.</strong> Doubles earn another roll. A third consecutive double in the same turn sends the player to jail on space 10. On later turns, a double lets them leave and move once, and they move with their third attempt if they are still in jail.</li>
      </ul>
      <p>The heatmap counts each player's final destination. A player waiting in jail contributes a scheduled turn without a landing. <a href="https://www.hasbro.com/common/instruct/00009.pdf#page=3">Hasbro classic rules</a></p>

      <h3>What the settings mean</h3>
      <dl>
        <dt>Number of players</dt>
        <dd>Choose two, three, or four players. Each setting has 1,000 simulated games per rule set.</dd>
        <dt>Number of rounds</dt>
        <dd>Choose the comparison point in a game. The 60-round option comes from reported digital game lengths. <a href="https://monopoly-game.io/en/blog/how-long-does-monopoly-take">Monopoly Online</a></dd>
        <dt>Landing measure</dt>
        <dd>Choose the percentage of sampled rounds in which exactly one player landed on a space or at least two players landed there in the same round.</dd>
        <dt>Movement rules</dt>
        <dd>Choose which rule set to color on the board. The two use the same starting positions and first rolls, and the summary shows both side by side.</dd>
        <dt>Rounds counted</dt>
        <dd>Measure all rounds through the selected round, or use just that round from each simulated game.</dd>
      </dl>

      <h3>How to read the results</h3>
      <p>Darker spaces have higher landing rates. The color scale is shared by the two rule sets for the selected settings. Select a space to see its estimate and the change with doubles in percentage points.</p>
      <p>The comparison table lists the most frequent spaces for both landing measures. The shared-turn rate divides turns that ended on a shared space by all scheduled turns in the sample.</p>
      <p>The interactive results use 1,000 games per setting. We checked them against 10,000 and 100,000 games. Some fields swapped places at the top of the rankings, while the overall rates were similar. All three datasets are linked below.</p>
    </article>
  );
}
