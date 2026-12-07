import React, { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import ProjectInfo from './ProjectInfo';
import SharedLandingsChart from './SharedLandingsChart';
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
const roundWindows = ['allRounds', 'lastRound'] as const;

type Measure = (typeof measures)[number]['key'];
type Rule = (typeof rules)[number]['key'];
type RoundWindow = (typeof roundWindows)[number];
type Scenario = (typeof simulation.scenarios)[number];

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
const repositoryUrl = 'https://github.com/Polikles/pai-final-project-2026';
const csvFiles = [
  { label: '1k', games: '1,000', file: 'simulation.csv' },
  { label: '10k', games: '10,000', file: 'simulation-10000.csv' },
  { label: '100k', games: '100,000', file: 'simulation-100000.csv' },
  { label: '1M', games: '1,000,000', file: 'simulation-1000000.csv' },
];
const finalHorizon = Math.max(...simulation.horizons);
const fullBaseline = simulation.scenarios
  .filter((entry) => entry.rounds === finalHorizon)
  .reduce((pooled, entry) => ({
    shared: pooled.shared + entry.baseline.allRounds.sharedTurns,
    turns: pooled.turns + entry.players * entry.rounds * simulation.trials,
  }), { shared: 0, turns: 0 });
const overview = simulation.scenarios.find(({ players, rounds }) => players === 4 && rounds === 60)!;
const highestSharedRate = Math.max(...simulation.scenarios.flatMap((scenario) =>
  roundWindows.flatMap((window) => rules.map(({ key }) => sharedTurnRate(scenario, key, window))),
));
const chartTickStep = 0.05;
const chartTickCount = Math.max(1, Math.ceil(highestSharedRate / chartTickStep));
const chartTicks = Array.from({ length: chartTickCount + 1 }, (_, index) => index * chartTickStep);

function fieldLabel(field: number) {
  return String(field).padStart(2, '0');
}

function formatRate(rate: number) {
  return rate > 0 && rate < 0.0001 ? '<0.01%' : percentage.format(rate);
}

function fieldPosition(field: number) {
  if (field < 10) return { gridRow: 1, gridColumn: field + 1 };
  if (field < 20) return { gridRow: field - 9, gridColumn: 11 };
  if (field < 30) return { gridRow: 11, gridColumn: 31 - field };
  return { gridRow: 41 - field, gridColumn: 1 };
}

function sampleSize(rounds: number, roundWindow: RoundWindow) {
  return simulation.trials * (roundWindow === 'allRounds' ? rounds : 1);
}

function sharedTurnRate(scenario: Scenario, rule: Rule, roundWindow: RoundWindow) {
  return scenario[rule][roundWindow].sharedTurns / (scenario.players * sampleSize(scenario.rounds, roundWindow));
}

function roundWindowLabel(rounds: number, roundWindow: RoundWindow) {
  return roundWindow === 'allRounds' ? `Rounds 1–${rounds}` : `Round ${rounds} only`;
}

function topFields(counts: number[]) {
  const maximum = Math.max(...counts);
  return {
    maximum,
    fields: maximum === 0 ? [] : fields.filter((field) => counts[field] === maximum),
  };
}

export default function App() {
  const [showInfo, setShowInfo] = useState(false);
  const [players, setPlayers] = useState(overview.players);
  const [rounds, setRounds] = useState(overview.rounds);
  const [rule, setRule] = useState<Rule>('baseline');
  const [measure, setMeasure] = useState<Measure>('exactlyOne');
  const [roundWindow, setRoundWindow] = useState<RoundWindow>('allRounds');
  const [selectedField, setSelectedField] = useState(0);
  const fieldButtons = useRef<Array<HTMLButtonElement | null>>([]);
  const infoHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (showInfo) infoHeading.current?.focus();
  }, [showInfo]);

  const scenario = simulation.scenarios.find((entry) => entry.players === players && entry.rounds === rounds)!;
  const baseline = scenario.baseline[roundWindow];
  const doubles = scenario.doubles[roundWindow];
  const counts = scenario[rule][roundWindow];
  const sampledRounds = sampleSize(rounds, roundWindow);
  const availableColors = palettes[measure];
  const scaleMin = Math.min(...baseline[measure], ...doubles[measure]) / sampledRounds;
  const scaleMax = Math.max(...baseline[measure], ...doubles[measure]) / sampledRounds;
  const baselineSharedRate = sharedTurnRate(scenario, 'baseline', roundWindow);
  const doublesSharedRate = sharedTurnRate(scenario, 'doubles', roundWindow);
  const sharedChange = doublesSharedRate - baselineSharedRate;
  const fieldChange = (doubles[measure][selectedField] - baseline[measure][selectedField]) / sampledRounds;
  const jailField = rule === 'doubles' ? simulation.jailField : null;
  const windowLabel = roundWindowLabel(rounds, roundWindow);
  const chartValues = simulation.scenarios.filter((entry) => entry.players === players)
    .map((entry) => ({
      rounds: entry.rounds,
      label: roundWindowLabel(entry.rounds, roundWindow),
      baseline: sharedTurnRate(entry, 'baseline', roundWindow),
      doubles: sharedTurnRate(entry, 'doubles', roundWindow),
    }));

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
        <div className="poly-header-top">
          <p className="poly-course">Probability for AI Fall 2026</p>
          <button type="button" className="poly-info-button" aria-expanded={showInfo} onClick={() => setShowInfo(!showInfo)}>
            {showInfo ? 'Back to heatmap' : 'Info'}
          </button>
        </div>
        <h1>Stanford-o-poly</h1>
        <p className="poly-intro">A goblin stole the cards that move players around the board. We simulate games with two, three, or four players to find where they land alone or together and how extra rolls for doubles and jail change those patterns.</p>
        <div className="poly-finding">
          <p><strong>Shared landings were more common early in the game, when players started together.</strong> Adding extra rolls for doubles and jail reduced the share of turns ending on a shared field at every cumulative checkpoint for all three player counts.</p>
          <p>With {overview.players} players over the first {overview.rounds} rounds, that share fell from <strong>{formatRate(sharedTurnRate(overview, 'baseline', 'allRounds'))}</strong> to <strong>{formatRate(sharedTurnRate(overview, 'doubles', 'allRounds'))}</strong>.</p>
        </div>
      </header>

      {showInfo && <ProjectInfo headingRef={infoHeading} repositoryUrl={repositoryUrl} gamesPerSetting={integer.format(simulation.trials)} />}
      <div className="poly-layout" hidden={showInfo}>
        <section className="poly-controls" aria-labelledby="poly-controls-heading">
          <h2 id="poly-controls-heading">Explore the simulation</h2>
          <fieldset>
            <legend>Number of players</legend>
            <div className="poly-options">
              {simulation.playerCounts.map((count) => (
                <button key={count} type="button" aria-pressed={players === count} onClick={() => setPlayers(count)}>{count}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Number of rounds</legend>
            <div className="poly-options">
              {simulation.horizons.map((count) => (
                <button key={count} type="button" aria-pressed={rounds === count} onClick={() => setRounds(count)}>{count}</button>
              ))}
            </div>
          </fieldset>
          <fieldset aria-describedby="poly-measure-help">
            <legend>Landing measure</legend>
            <div className="poly-options poly-measures">
              {measures.map(({ key, label }) => (
                <button key={key} type="button" aria-pressed={measure === key} onClick={() => setMeasure(key)}>{label}</button>
              ))}
            </div>
            <p className="poly-control-help" id="poly-measure-help">Choose whether to count spaces reached by exactly one player or by two or more players in the same round.</p>
          </fieldset>
          <fieldset aria-describedby="poly-rules-help">
            <legend>Movement rules</legend>
            <div className="poly-options poly-measures">
              {rules.map(({ key, label }) => (
                <button key={key} type="button" aria-pressed={rule === key} onClick={() => setRule(key)}>{label}</button>
              ))}
            </div>
            <p className="poly-control-help" id="poly-rules-help">The baseline gives each player one roll of two dice per round. The Monopoly variant adds extra rolls and jail.</p>
          </fieldset>
          <label className="poly-window">
            Rounds counted
            <select
              aria-describedby="poly-rounds-help"
              value={roundWindow}
              onChange={(event) => setRoundWindow(event.currentTarget.value === 'lastRound' ? 'lastRound' : 'allRounds')}
            >
              <option value="allRounds">Rounds 1 through {rounds}</option>
              <option value="lastRound">Round {rounds} only</option>
            </select>
          </label>
          <p className="poly-control-help" id="poly-rounds-help">Count all rounds up to the selected one, or just that round in each game.</p>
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
          <p className="poly-comparison-note">We compare ordinary rolls with the Monopoly rules for extra rolls and jail time to see how those rules together change where players land.</p>
          <table className="poly-comparison" aria-labelledby="poly-results-heading">
            <caption>{players} players · {windowLabel}</caption>
            <thead>
              <tr>
                <th scope="col">Measure</th>
                {rules.map(({ key, label }) => (
                  <th key={key} scope="col">
                    {label}
                    <span className="poly-column-note">{key === 'baseline' ? 'Doubles treated as ordinary rolls' : 'Extra rolls and jail'}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {measures.map(({ key, label }) => (
                <tr key={key}>
                  <th scope="row">Most frequent field<br />{label}</th>
                  {rules.map(({ key: ruleKey }) => {
                    const top = topFields(scenario[ruleKey][roundWindow][key]);
                    return (
                      <td key={ruleKey}>
                        <strong>{top.fields.length ? `Field${top.fields.length > 1 ? 's' : ''} ${top.fields.map(fieldLabel).join(', ')}` : 'None observed'}</strong>
                        <span>{formatRate(top.maximum / sampledRounds)} of sampled rounds</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr>
                <th scope="row">Turns ending on a shared field</th>
                <td>{formatRate(baselineSharedRate)}<span>of all turns</span></td>
                <td>{formatRate(doublesSharedRate)}<span>of all turns</span></td>
              </tr>
            </tbody>
          </table>
          <p className="poly-comparison-note">A turn is shared when a player ends on a field reached by another player in the same round. The rate uses all scheduled turns, including turns spent in jail. The doubles rules change it by {percentagePoint.format(sharedChange * 100)} percentage points.</p>
          <h3 className="poly-hypothesis-heading">Research hypothesis</h3>
          <p className="poly-comparison-note">Before running the simulation, we predicted with 90% confidence that fewer than 10% of baseline turns would end on a shared field.</p>
          <p className="poly-comparison-note">Across {integer.format(fullBaseline.turns)} baseline turns through round {finalHorizon}, {formatRate(fullBaseline.shared / fullBaseline.turns)} were shared. The rate exceeded 10% over the first 10 rounds with three players and over the first 10 and 20 rounds with four players.</p>
        </section>
        <SharedLandingsChart
          players={players}
          selectedRounds={rounds}
          cumulative={roundWindow === 'allRounds'}
          values={chartValues}
          series={rules}
          ticks={chartTicks}
          difference={percentagePoint.format(sharedChange * 100)}
          formatRate={formatRate}
        />
      </div>

      <footer className="poly-method">
        <p>All players start on field 00. In the baseline &quot;one roll per turn&quot; variant, each player rolls two dice once per round and moves by their sum. The &quot;Monopoly doubles&quot; variant adds extra rolls for doubles and sends a player to jail after three consecutive doubles.</p>
        <nav className="poly-footer-links" aria-label="Project links">
          <a href={repositoryUrl}>GitHub repository</a>
          <span className="poly-downloads">
            Simulation data (CSV)
            {csvFiles.map(({ label, games, file }) => (
              <a key={file} href={`${repositoryUrl}/blob/main/data/${file}`} aria-label={`Simulation data (CSV), ${games} games`}>{label}</a>
            ))}
          </span>
        </nav>
      </footer>
    </main>
  );
}
