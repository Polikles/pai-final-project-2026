import React from 'react';

type Rule = 'baseline' | 'doubles';
type Values = { rounds: number; label: string } & Record<Rule, number>;

type Props = {
  players: number;
  selectedRounds: number;
  cumulative: boolean;
  values: Values[];
  series: readonly { key: Rule; label: string }[];
  ticks: number[];
  difference: string;
  formatRate: (rate: number) => string;
};

export default function SharedLandingsChart({ players, selectedRounds, cumulative, values, series, ticks, difference, formatRate }: Props) {
  const scale = ticks[ticks.length - 1];

  return (
    <figure className="poly-chart" aria-labelledby="poly-chart-heading">
      <figcaption>
        <h2 id="poly-chart-heading">Share of turns ending on a shared field</h2>
        <p>A turn counts as shared if the player ends on a field reached by another player in the same round. Each bar divides shared turns across the board by all scheduled turns, including turns spent waiting in jail.</p>
        <p>With {players} players, each row compares both rule sets {cumulative ? 'from round 1 through the stated round.' : 'using only the stated round from each game.'} In the highlighted row, the rules for extra rolls and jail change the rate by {difference} percentage points.</p>
      </figcaption>
      <div className="poly-chart-legend">
        {series.map(({ key, label }) => <span key={key} className={`poly-chart-key poly-chart-${key}`}>{label}</span>)}
      </div>
      <div className="poly-chart-axis" aria-hidden="true">
        {ticks.map((tick) => <span key={tick} style={{ left: `${100 * tick / scale}%` }}>{formatRate(tick)}</span>)}
      </div>
      <ul className="poly-chart-rows">
        {values.map((row) => (
          <li key={row.rounds} aria-current={row.rounds === selectedRounds ? true : undefined}>
            <strong>{row.label}</strong>
            <div className="poly-chart-pair">
              {series.map(({ key, label }) => (
                <div key={key} className={`poly-chart-series poly-chart-${key}`}>
                  <span className="poly-chart-track" aria-hidden="true">
                    <span style={{ width: `${100 * row[key] / scale}%` }} />
                  </span>
                  <span><span className="poly-sr-only">{label} </span>{formatRate(row[key])}</span>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </figure>
  );
}
