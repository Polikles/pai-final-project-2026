import { writeFileSync } from 'node:fs';

const boardSize = 40;
const trials = 1_000;
const seed = 20_261_205;
const playerCounts = [2, 3, 4];
const horizons = [10, 20, 60, 80, 100];
const maxRounds = Math.max(...horizons);

// Park–Miller generator. Its nonzero states split evenly into six die faces.
const modulus = 2_147_483_647;
const statesPerFace = (modulus - 1) / 6;
let randomState = seed;

function rollDie() {
  randomState = (randomState * 48_271) % modulus;
  return 1 + Math.floor((randomState - 1) / statesPerFace);
}

function emptyCounts() {
  return {
    exactlyOne: Array(boardSize).fill(0),
    multiple: Array(boardSize).fill(0),
  };
}

function simulate(playerCount) {
  const countsByRound = Array.from({ length: maxRounds }, emptyCounts);
  const occupancy = new Uint8Array(boardSize);

  for (let trial = 0; trial < trials; trial += 1) {
    const positions = Array(playerCount).fill(0);

    for (const counts of countsByRound) {
      occupancy.fill(0);
      for (let player = 0; player < playerCount; player += 1) {
        const destination = (positions[player] + rollDie() + rollDie()) % boardSize;
        positions[player] = destination;
        occupancy[destination] += 1;
      }

      for (let field = 0; field < boardSize; field += 1) {
        if (occupancy[field] === 1) {
          counts.exactlyOne[field] += 1;
        } else if (occupancy[field] > 1) {
          counts.multiple[field] += 1;
        }
      }
    }
  }

  const totals = emptyCounts();
  const summaries = [];

  for (const [index, counts] of countsByRound.entries()) {
    for (let field = 0; field < boardSize; field += 1) {
      totals.exactlyOne[field] += counts.exactlyOne[field];
      totals.multiple[field] += counts.multiple[field];
    }

    const rounds = index + 1;
    if (horizons.includes(rounds)) {
      summaries.push({
        players: playerCount,
        rounds,
        allRounds: {
          exactlyOne: [...totals.exactlyOne],
          multiple: [...totals.multiple],
        },
        lastRound: counts,
      });
    }
  }

  return summaries;
}

const data = {
  boardSize,
  seed,
  trials,
  playerCounts,
  horizons,
  scenarios: playerCounts.flatMap(simulate),
};

writeFileSync(new URL('../app/simulation.json', import.meta.url), JSON.stringify(data) + '\n');
