import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { boardSize, jailField, takeDoublesTurn } from './doubles.mjs';

const [mode, requestedTrials, ...extraArguments] = process.argv.slice(2);
const supplemental = mode === '--games';
const primaryTrials = 100_000;
const trials = supplemental ? Number(requestedTrials) : primaryTrials;
const seed = 20_261_205;
const extraRollSeed = 167_911_429;
const playerCounts = [2, 3, 4];
const horizons = [10, 20, 60, 80, 100];
const maxRounds = Math.max(...horizons);
const rules = ['baseline', 'doubles'];
const roundWindows = ['allRounds', 'lastRound'];
const csvHeader = 'players,rounds,rule_set,round_window,space,sampled_rounds,exactly_one_rounds,multiple_rounds,shared_turns';

if (
  extraArguments.length || (supplemental ? !/^\d+$/.test(requestedTrials) : requestedTrials !== undefined)
  || (mode !== undefined && mode !== '--from-csv' && !supplemental)
  || trials < 1 || !Number.isSafeInteger(trials * maxRounds * Math.max(...playerCounts))
) {
  throw new Error('Use node scripts/simulate.mjs [--from-csv | --games <positive integer>].');
}

// Park–Miller generator. Its nonzero states split evenly into six die faces.
const modulus = 2_147_483_647;
const statesPerFace = (modulus - 1) / 6;
function diceRoller(initialState) {
  let state = initialState;

  function rollDie() {
    state = (state * 48_271) % modulus;
    return 1 + Math.floor((state - 1) / statesPerFace);
  }

  return () => {
    const first = rollDie();
    const second = rollDie();
    return { total: first + second, isDouble: first === second };
  };
}

function emptyCounts() {
  return {
    exactlyOne: Array(boardSize).fill(0),
    multiple: Array(boardSize).fill(0),
    sharedTurns: Array(boardSize).fill(0),
  };
}

function recordLanding(occupancy, fields, field) {
  if (occupancy[field] === 0) fields.push(field);
  occupancy[field] += 1;
}

function countLandings(counts, occupancy, fields) {
  for (const field of fields) {
    const players = occupancy[field];
    if (players === 1) {
      counts.exactlyOne[field] += 1;
    } else if (players > 1) {
      counts.multiple[field] += 1;
      counts.sharedTurns[field] += players;
    }
    occupancy[field] = 0;
  }
  fields.length = 0;
}

function summarize(countsByRound) {
  const totals = emptyCounts();
  const summaries = [];

  for (const [index, counts] of countsByRound.entries()) {
    for (let field = 0; field < boardSize; field += 1) {
      totals.exactlyOne[field] += counts.exactlyOne[field];
      totals.multiple[field] += counts.multiple[field];
      totals.sharedTurns[field] += counts.sharedTurns[field];
    }

    const rounds = index + 1;
    if (horizons.includes(rounds)) {
      summaries.push({
        allRounds: {
          exactlyOne: [...totals.exactlyOne],
          multiple: [...totals.multiple],
          sharedTurns: [...totals.sharedTurns],
        },
        lastRound: counts,
      });
    }
  }

  return summaries;
}

function simulate(playerCount, firstRoll, extraRoll) {
  const baselineRounds = Array.from({ length: maxRounds }, emptyCounts);
  const doublesRounds = Array.from({ length: maxRounds }, emptyCounts);
  const baselineOccupancy = new Uint8Array(boardSize);
  const doublesOccupancy = new Uint8Array(boardSize);
  const baselineFields = [];
  const doublesFields = [];

  for (let trial = 0; trial < trials; trial += 1) {
    const positions = Array(playerCount).fill(0);
    const doublesPlayers = Array.from({ length: playerCount }, () => ({ position: 0, jailAttempts: null }));

    for (let round = 0; round < maxRounds; round += 1) {
      for (let player = 0; player < playerCount; player += 1) {
        const roll = firstRoll();
        const baselineDestination = (positions[player] + roll.total) % boardSize;
        positions[player] = baselineDestination;
        recordLanding(baselineOccupancy, baselineFields, baselineDestination);

        const doublesDestination = takeDoublesTurn(doublesPlayers[player], roll, extraRoll);
        if (doublesDestination !== null) {
          recordLanding(doublesOccupancy, doublesFields, doublesDestination);
        }
      }

      countLandings(baselineRounds[round], baselineOccupancy, baselineFields);
      countLandings(doublesRounds[round], doublesOccupancy, doublesFields);
    }
  }

  const baseline = summarize(baselineRounds);
  const doubles = summarize(doublesRounds);

  return horizons.map((rounds, index) => ({
    players: playerCount,
    rounds,
    baseline: baseline[index],
    doubles: doubles[index],
  }));
}

function simulateCsv() {
  const firstRoll = diceRoller(seed);
  const extraRoll = diceRoller(extraRollSeed);
  const lines = [csvHeader];

  for (const players of playerCounts) {
    for (const scenario of simulate(players, firstRoll, extraRoll)) {
      for (const rule of rules) {
        for (const window of roundWindows) {
          const counts = scenario[rule][window];
          const sampledRounds = trials * (window === 'allRounds' ? scenario.rounds : 1);
          for (let space = 0; space < boardSize; space += 1) {
            lines.push([
              players, scenario.rounds, rule, window, space, sampledRounds,
              counts.exactlyOne[space], counts.multiple[space], counts.sharedTurns[space],
            ].join(','));
          }
        }
      }
    }
  }

  return lines.join('\n') + '\n';
}

function scenariosFromCsv(csv, csvName) {
  const [header, ...lines] = csv.trimEnd().split(/\r?\n/);
  const expectedRows = playerCounts.length * horizons.length * rules.length * roundWindows.length * boardSize;
  if (header !== csvHeader || lines.length !== expectedRows) {
    throw new Error(`Unexpected columns or number of rows in ${csvName}.`);
  }

  const scenarios = new Map();
  for (const [index, line] of lines.entries()) {
    const columns = line.split(',');
    const [, , rule, window] = columns;
    const numericColumns = [...columns.slice(0, 2), ...columns.slice(4)];
    const [players, rounds, space, sampledRounds, exactlyOne, multiple, sharedTurns] = numericColumns.map(Number);
    const expectedSample = trials * (window === 'allRounds' ? rounds : 1);

    if (
      columns.length !== 9 || numericColumns.some((value) => !/^\d+$/.test(value))
      || !playerCounts.includes(players) || !horizons.includes(rounds)
      || !rules.includes(rule) || !roundWindows.includes(window) || space >= boardSize
      || sampledRounds !== expectedSample || exactlyOne + multiple > sampledRounds
      || sharedTurns < 2 * multiple || sharedTurns > players * multiple
    ) {
      throw new Error(`Invalid data in ${csvName} on line ${index + 2}.`);
    }

    const key = `${players},${rounds}`;
    if (!scenarios.has(key)) scenarios.set(key, { players, rounds, baseline: {}, doubles: {} });
    const scenario = scenarios.get(key);
    const counts = scenario[rule][window] ??= { exactlyOne: [], multiple: [], sharedTurns: 0 };

    if (counts.exactlyOne[space] !== undefined) {
      throw new Error(`Duplicate space in ${csvName} on line ${index + 2}.`);
    }

    counts.exactlyOne[space] = exactlyOne;
    counts.multiple[space] = multiple;
    counts.sharedTurns += sharedTurns;
  }

  return playerCounts.flatMap((players) => horizons.map((rounds) => scenarios.get(`${players},${rounds}`)));
}

const csvName = trials === 1_000 ? 'simulation.csv' : `simulation-${trials}.csv`;
const csvPath = new URL(`../data/${csvName}`, import.meta.url);
const fromCsv = process.argv[2] === '--from-csv';
const csv = fromCsv ? readFileSync(csvPath, 'utf8') : simulateCsv();
const data = {
  boardSize,
  jailField,
  seed,
  extraRollSeed,
  trials,
  playerCounts,
  horizons,
  scenarios: scenariosFromCsv(csv, csvName),
};

if (!fromCsv) {
  mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
  writeFileSync(csvPath, csv);
}
if (trials === primaryTrials) {
  writeFileSync(new URL('../app/simulation.json', import.meta.url), JSON.stringify(data) + '\n');
}
