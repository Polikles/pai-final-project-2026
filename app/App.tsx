import React, { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import simulation from './simulation.json';
import './stanford-o-poly.css';

const measures = [
  { key: 'exactlyOne', label: 'Exactly one player' },
  { key: 'multiple', label: 'Two or more players' },
] as const;

type Measure = (typeof measures)[number]['key'];
type RoundWindow = 'allRounds' | 'lastRound';

const palettes: Record<Measure, string[]> = {
  exactlyOne: ['#edf5ef', '#dbeddf', '#bbdfc7', '#8cc5a1', '#63a77e', '#23714d', '#143e30'],
  multiple: ['#f2effa', '#e7dcf3', '#d2c2e9', '#b69ad7', '#ae8ccc', '#7750a0', '#463269'],
};

const integer = new Intl.NumberFormat('en-US');
const percentage = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 2 });
const fields = Array.from({ length: simulation.boardSize }, (_, index) => index);
const measureNames = Object.fromEntries(measures.map(({ key, label }) => [key, label]));

function fieldLabel(field: number) {
  return String(field).padStart(2, '0');
}

function formatRate(rate: number) {
  return rate > 0 && rate < 0.0001 ? '<0.01%' : percentage.format(rate);
}

function fieldPosition(field: number) {
  if (field < 10) return { gridRow: 11, gridColumn: 11 - field };
  if (field < 20) return { gridRow: 21 - field, gridColumn: 1 };
  if (field < 30) return { gridRow: 1, gridColumn: field - 19 };
  return { gridRow: field - 29, gridColumn: 11 };
}

function sampleSize(rounds: number, roundWindow: RoundWindow) {
  return simulation.trials * (roundWindow === 'allRounds' ? rounds : 1);
}

function topFields(counts: number[]) {
  const maximum = Math.max(...counts);
  return {
    maximum,
    fields: maximum === 0 ? [] : fields.filter((field) => counts[field] === maximum),
  };
}

export default function App() {
  const [players, setPlayers] = useState(4);
  const [rounds, setRounds] = useState(60);
  const [measure, setMeasure] = useState<Measure>('exactlyOne');
  const [roundWindow, setRoundWindow] = useState<RoundWindow>('allRounds');
  const [selectedField, setSelectedField] = useState(0);
  const fieldButtons = useRef<Array<HTMLButtonElement | null>>([]);

  const scenario = simulation.scenarios.find((entry) => entry.players === players && entry.rounds === rounds)!;
  const counts = scenario[roundWindow];
  const sampledRounds = sampleSize(rounds, roundWindow);
  const availableColors = palettes[measure];
  const scaleMin = Math.min(...counts[measure]) / sampledRounds;
  const scaleMax = Math.max(...counts[measure]) / sampledRounds;
  const sampledTurns = players * sampledRounds;
  const sharedTurns = sampledTurns - counts.exactlyOne.reduce((total, count) => total + count, 0);
  const windowLabel = roundWindow === 'allRounds' ? `Rounds 1–${rounds}` : `Round ${rounds} only`;

  function moveFieldFocus(event: KeyboardEvent<HTMLButtonElement>, field: number) {
    let target: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        target = (field + 1) % fields.length;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        target = (field + fields.length - 1) % fields.length;
        break;
      case 'Home':
        target = 0;
        break;
      case 'End':
        target = fields.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    setSelectedField(target);
    fieldButtons.current[target]?.focus();
  }

  return (
    <main className="poly-experiment">
      <header className="poly-header">
        <p className="poly-course">Probability for AI</p>
        <h1>Stanford-o-poly</h1>
        <p className="poly-intro">A goblin stole the cards that move players around the board. Where do two dice take them now?</p>
      </header>

      <div className="poly-layout">
        <section className="poly-controls" aria-labelledby="poly-controls-heading">
          <h2 id="poly-controls-heading">Explore the simulation</h2>
          <fieldset>
            <legend>Players</legend>
            <div className="poly-options">
              {simulation.playerCounts.map((count) => (
                <button key={count} type="button" aria-pressed={players === count} onClick={() => setPlayers(count)}>{count}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Rounds</legend>
            <div className="poly-options">
              {simulation.horizons.map((count) => (
                <button key={count} type="button" aria-pressed={rounds === count} onClick={() => setRounds(count)}>{count}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Landing measure</legend>
            <div className="poly-options poly-measures">
              {measures.map(({ key, label }) => (
                <button key={key} type="button" aria-pressed={measure === key} onClick={() => setMeasure(key)}>{label}</button>
              ))}
            </div>
          </fieldset>
          <label className="poly-window">
            Rounds counted
            <select
              value={roundWindow}
              onChange={(event) => setRoundWindow(event.currentTarget.value === 'lastRound' ? 'lastRound' : 'allRounds')}
            >
              <option value="allRounds">Rounds 1 through {rounds}</option>
              <option value="lastRound">Round {rounds} only</option>
            </select>
          </label>
          <p className="poly-sample">{integer.format(simulation.trials)} simulated games per player count</p>
        </section>

        <section className="poly-board-card" aria-labelledby="poly-board-heading">
          <div className="poly-board-head">
            <h2 id="poly-board-heading">Landing heatmap</h2>
            <p>{players} players · {windowLabel}</p>
          </div>
          <p id="poly-keyboard" className="poly-sr-only">Use the arrow keys to move around the numbered spaces. Space zero is the starting position.</p>
          <div className="poly-board" role="group" aria-labelledby="poly-board-heading" aria-describedby="poly-keyboard">
            {fields.map((field) => {
              const rate = counts[measure][field] / sampledRounds;
              const relativeRate = scaleMin === scaleMax ? 0 : (rate - scaleMin) / (scaleMax - scaleMin);
              const colorIndex = Math.round(relativeRate * (availableColors.length - 1));
              const label = `Field ${fieldLabel(field)}${field === 0 ? ', start' : ''}. ${measureNames[measure]}. ${formatRate(rate)} of rounds.`;

              return (
                <button
                  key={field}
                  ref={(button) => { fieldButtons.current[field] = button; }}
                  type="button"
                  className={field === 0 ? 'poly-field poly-start' : 'poly-field'}
                  style={{
                    ...fieldPosition(field),
                    backgroundColor: availableColors[colorIndex],
                    color: colorIndex >= 5 ? '#fff' : '#152b24',
                  }}
                  tabIndex={selectedField === field ? 0 : -1}
                  aria-label={label}
                  aria-pressed={selectedField === field}
                  onClick={() => setSelectedField(field)}
                  onKeyDown={(event) => moveFieldFocus(event, field)}
                >
                  {fieldLabel(field)}
                </button>
              );
            })}
            <div className="poly-board-center" aria-live="polite">
              <span className="poly-field-label">Field {fieldLabel(selectedField)}{selectedField === 0 && ' · Start'}</span>
              <strong>{formatRate(counts[measure][selectedField] / sampledRounds)}</strong>
              <span>{measureNames[measure]}</span>
              <span className="poly-field-count">{integer.format(counts[measure][selectedField])} of {integer.format(sampledRounds)} sampled rounds</span>
            </div>
          </div>
          <div className="poly-legend" aria-label={`Heat scale for this view, from ${formatRate(scaleMin)} to ${formatRate(scaleMax)} of rounds`}>
            <span>{formatRate(scaleMin)}</span>
            <div className="poly-swatches" aria-hidden="true">
              {availableColors.map((color) => <span key={color} style={{ backgroundColor: color }} />)}
            </div>
            <span>{formatRate(scaleMax)}</span>
          </div>
        </section>

        <section className="poly-results" aria-labelledby="poly-results-heading">
          <h2 id="poly-results-heading">Most frequent landings</h2>
          <div className="poly-result-grid">
            {measures.map(({ key, label }) => {
              const top = topFields(counts[key]);
              return (
                <div className="poly-result" key={key}>
                  <h3>{label}</h3>
                  <p>{top.fields.length ? `Field${top.fields.length > 1 ? 's' : ''} ${top.fields.map(fieldLabel).join(', ')}` : 'None observed'}</p>
                  <span>{formatRate(top.maximum / sampledRounds)} of rounds</span>
                </div>
              );
            })}
            <div className="poly-result poly-shared">
              <h3>Shared turns across the board</h3>
              <p>{formatRate(sharedTurns / sampledTurns)} of all turns</p>
              <span>The student predicted below 10% with 90% confidence.</span>
            </div>
          </div>
        </section>
      </div>

      <footer className="poly-method">
        <p>All landings are simulated. Everyone starts at field 00 and moves once per round by the sum of two dice.</p>
        <p>The 60-round setting draws on reported game lengths. <a href="https://monopoly-game.io/en/blog/how-long-does-monopoly-take">Monopoly Online</a></p>
      </footer>
    </main>
  );
}
