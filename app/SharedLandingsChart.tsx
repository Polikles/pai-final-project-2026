import React from 'react';

type Rule = 'baseline' | 'doubles';
type Values = { rounds: number } & Record<Rule, number>;

type Props = {
  players: number;
  selectedRounds: number;
  cumulative: boolean;
  values: Values[];
  series: readonly { key: Rule; label: string }[];
  formatRate: (rate: number) => string;
};

export default function SharedLandingsChart({ players, selectedRounds, cumulative, values, series, formatRate }: Props) {
  const maximum = Math.max(0.01, ...values.flatMap(({ baseline, doubles }) => [baseline, doubles]));
  const scale = Math.ceil(maximum * 100) / 100;

  return (
    <figure className="poly-chart" aria-labelledby="poly-chart-heading">
      <figcaption>
        <h2 id="poly-chart-heading">Shared landings by round count</h2>
        <p>Each bar shows the percentage of scheduled turns that ended on a shared field with {players} players. {cumulative ? 'Each row includes all rounds up to the number shown.' : 'Each row counts only the round shown.'}</p>
      </figcaption>
      <div className="poly-chart-legend">
        {series.map(({ key, label }) => <span key={key} className={`poly-chart-key poly-chart-${key}`}>{label}</span>)}
      </div>
      <ul className="poly-chart-rows">
        {values.map((row) => (
          <li key={row.rounds} aria-current={row.rounds === selectedRounds ? true : undefined}>
            <strong>{row.rounds} rounds</strong>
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
      <p className="poly-chart-scale">Both rule sets use the same scale, from 0% to {formatRate(scale)}.</p>
    </figure>
  );
}
