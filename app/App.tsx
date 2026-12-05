import React, { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import simulation from './simulation.json';
import './stanford-o-poly.css';

const measures = [
  { key: 'exactlyOne', label: 'Exactly one player' },
  { key: 'multiple', label: 'Two or more players' },
] as const;

const rules = [
  { key: 'baseline', label: 'One roll per turn' },
  { key: 'doubles', label: 'Monopoly doubles' },
] as const;

type Measure = (typeof measures)[number]['key'];
type Rule = (typeof rules)[number]['key'];
type RoundWindow = 'allRounds' | 'lastRound';

const palettes: Record<Measure, string[]> = {
  exactlyOne: ['#edf5ef', '#dbeddf', '#bbdfc7', '#8cc5a1', '#63a77e', '#23714d', '#143e30'],
  multiple: ['#f2effa', '#e7dcf3', '#d2c2e9', '#b69ad7', '#ae8ccc', '#7750a0', '#463269'],
};

const integer = new Intl.NumberFormat('en-US');
const percentage = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 2 });
const percentagePoint = new Intl.NumberFormat('en-US', { signDisplay: 'exceptZero', maximumFractionDigits: 2 });
const fields = Array.from({ length: simulation.boardSize }, (_, index) => index);
const measureNames = Object.fromEntries(measures.map(({ key, label }) => [key, label]));
const ruleNames = Object.fromEntries(rules.map(({ key, label }) => [key, label]));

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
  const [rule, setRule] = useState<Rule>('baseline');
  const [measure, setMeasure] = useState<Measure>('exactlyOne');
  const [roundWindow, setRoundWindow] = useState<RoundWindow>('allRounds');
  const [selectedField, setSelectedField] = useState(0);
  const fieldButtons = useRef<Array<HTMLButtonElement | null>>([]);

  const scenario = simulation.scenarios.find((entry) => entry.players === players && entry.rounds === rounds)!;
  const baseline = scenario.baseline[roundWindow];
  const doubles = scenario.doubles[roundWindow];
  const counts = scenario[rule][roundWindow];
  const sampledRounds = sampleSize(rounds, roundWindow);
  const availableColors = palettes[measure];
  const scaleMin = Math.min(...baseline[measure], ...doubles[measure]) / sampledRounds;
  const scaleMax = Math.max(...baseline[measure], ...doubles[measure]) / sampledRounds;
  const sampledTurns = players * sampledRounds;
  const sharedChange = (doubles.sharedTurns - baseline.sharedTurns) / sampledTurns;
  const fieldChange = (doubles[measure][selectedField] - baseline[measure][selectedField]) / sampledRounds;
  const jailField = rule === 'doubles' ? simulation.jailField : null;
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
          <fieldset>
            <legend>Movement rules</legend>
            <div className="poly-options poly-measures">
              {rules.map(({ key, label }) => (
                <button key={key} type="button" aria-pressed={rule === key} onClick={() => setRule(key)}>{label}</button>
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
          <p className="poly-sample">{integer.format(simulation.trials)} simulated games per player count and rule set</p>
        </section>

        <section className="poly-board-card" aria-labelledby="poly-board-heading">
          <div className="poly-board-head">
            <h2 id="poly-board-heading">Landing heatmap</h2>
            <p>{ruleNames[rule]} · {players} players · {windowLabel}</p>
          </div>
          <p id="poly-keyboard" className="poly-sr-only">Use the arrow keys to move around the numbered spaces. Space zero is the starting position.</p>
          <div className="poly-board" role="group" aria-labelledby="poly-board-heading" aria-describedby="poly-keyboard">
            {fields.map((field) => {
              const rate = counts[measure][field] / sampledRounds;
              const relativeRate = scaleMin === scaleMax ? 0 : (rate - scaleMin) / (scaleMax - scaleMin);
              const colorIndex = Math.round(relativeRate * (availableColors.length - 1));
              const label = `Field ${fieldLabel(field)}${field === 0 ? ', start' : ''}${field === jailField ? ', jail' : ''}. ${measureNames[measure]}. ${formatRate(rate)} of rounds.`;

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
              <span className="poly-field-label">Field {fieldLabel(selectedField)}{selectedField === 0 && ' · Start'}{selectedField === jailField && ' · Jail'}</span>
              <strong>{formatRate(counts[measure][selectedField] / sampledRounds)}</strong>
              <span>{measureNames[measure]}</span>
              <span className="poly-field-count">{integer.format(counts[measure][selectedField])} of {integer.format(sampledRounds)} sampled rounds</span>
              <span className="poly-field-count">{percentagePoint.format(fieldChange * 100)} pp with doubles</span>
            </div>
          </div>
          <div className="poly-legend" aria-label={`Shared heat scale for both rule sets, from ${formatRate(scaleMin)} to ${formatRate(scaleMax)} of rounds`}>
            <span>{formatRate(scaleMin)}</span>
            <div className="poly-swatches" aria-hidden="true">
              {availableColors.map((color) => <span key={color} style={{ backgroundColor: color }} />)}
            </div>
            <span>{formatRate(scaleMax)}</span>
          </div>
        </section>

        <section className="poly-results" aria-labelledby="poly-results-heading">
          <h2 id="poly-results-heading">Compare landings</h2>
          <table className="poly-comparison" aria-labelledby="poly-results-heading">
            <thead>
              <tr>
                <th scope="col">Measure</th>
                {rules.map(({ key, label }) => <th key={key} scope="col">{label}</th>)}
              </tr>
            </thead>
            <tbody>
              {measures.map(({ key, label }) => (
                <tr key={key}>
                  <th scope="row">{label}</th>
                  {rules.map(({ key: ruleKey }) => {
                    const top = topFields(scenario[ruleKey][roundWindow][key]);
                    return (
                      <td key={ruleKey}>
                        <strong>{top.fields.length ? `Field${top.fields.length > 1 ? 's' : ''} ${top.fields.map(fieldLabel).join(', ')}` : 'None observed'}</strong>
                        <span>{formatRate(top.maximum / sampledRounds)} of rounds</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr>
                <th scope="row">Shared turns</th>
                <td>{formatRate(baseline.sharedTurns / sampledTurns)}</td>
                <td>{formatRate(doubles.sharedTurns / sampledTurns)}</td>
              </tr>
            </tbody>
          </table>
          <p className="poly-comparison-note">The shared-turn rates use all scheduled turns, including turns spent in jail. Doubles change the rate by {percentagePoint.format(sharedChange * 100)} percentage points.</p>
          <p className="poly-comparison-note">The student predicted below 10% with 90% confidence for one roll per turn.</p>
        </section>
      </div>

      <footer className="poly-method">
        <p>All landings are simulated. Everyone starts at field 00 and has one turn per round. Each moving player contributes their final destination.</p>
        <p>The control adds a roll after doubles and sends a player to jail after three consecutive doubles. In jail, a player rolls to leave and moves on the third attempt at the latest. <a href="https://www.hasbro.com/common/instruct/00009.pdf#page=3">Hasbro classic rules</a></p>
        <p>The 60-round setting draws on reported game lengths. <a href="https://monopoly-game.io/en/blog/how-long-does-monopoly-take">Monopoly Online</a></p>
      </footer>
    </main>
  );
}
