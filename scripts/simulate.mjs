import { writeFileSync } from 'node:fs';
import { boardSize, jailField, takeDoublesTurn } from './doubles.mjs';

const trials = 1_000;
const seed = 20_261_205;
const extraRollSeed = 167_911_429;
const playerCounts = [2, 3, 4];
const horizons = [10, 20, 60, 80, 100];
const maxRounds = Math.max(...horizons);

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
    sharedTurns: 0,
  };
}

function countLandings(counts, occupancy) {
  for (const [field, players] of occupancy.entries()) {
    if (players === 1) {
      counts.exactlyOne[field] += 1;
    } else if (players > 1) {
      counts.multiple[field] += 1;
      counts.sharedTurns += players;
    }
  }
}

function summarize(countsByRound) {
  const totals = emptyCounts();
  const summaries = [];

  for (const [index, counts] of countsByRound.entries()) {
    totals.sharedTurns += counts.sharedTurns;
    for (let field = 0; field < boardSize; field += 1) {
      totals.exactlyOne[field] += counts.exactlyOne[field];
      totals.multiple[field] += counts.multiple[field];
    }

    const rounds = index + 1;
    if (horizons.includes(rounds)) {
      summaries.push({
        allRounds: {
          exactlyOne: [...totals.exactlyOne],
          multiple: [...totals.multiple],
          sharedTurns: totals.sharedTurns,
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

  for (let trial = 0; trial < trials; trial += 1) {
    const positions = Array(playerCount).fill(0);
    const doublesPlayers = Array.from({ length: playerCount }, () => ({ position: 0, jailAttempts: null }));

    for (let round = 0; round < maxRounds; round += 1) {
      baselineOccupancy.fill(0);
      doublesOccupancy.fill(0);

      for (let player = 0; player < playerCount; player += 1) {
        const roll = firstRoll();
        const baselineDestination = (positions[player] + roll.total) % boardSize;
        positions[player] = baselineDestination;
        baselineOccupancy[baselineDestination] += 1;

        const doublesDestination = takeDoublesTurn(doublesPlayers[player], roll, extraRoll);
        if (doublesDestination !== null) {
          doublesOccupancy[doublesDestination] += 1;
        }
      }

      countLandings(baselineRounds[round], baselineOccupancy);
      countLandings(doublesRounds[round], doublesOccupancy);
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

const firstRoll = diceRoller(seed);
const extraRoll = diceRoller(extraRollSeed);
const data = {
  boardSize,
  jailField,
  seed,
  extraRollSeed,
  trials,
  playerCounts,
  horizons,
  scenarios: playerCounts.flatMap((players) => simulate(players, firstRoll, extraRoll)),
};

writeFileSync(new URL('../app/simulation.json', import.meta.url), JSON.stringify(data) + '\n');
