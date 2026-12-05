import assert from 'node:assert/strict';
import { test } from 'node:test';
import { jailField, takeDoublesTurn } from '../scripts/doubles.mjs';

function roll(first, second) {
  return { total: first + second, isDouble: first === second };
}

function unexpectedRoll() {
  assert.fail('The turn should have ended before an extra roll.');
}

test('one double earns an extra roll and wraps around the board', () => {
  const player = { position: 36, jailAttempts: null };
  assert.equal(takeDoublesTurn(player, roll(3, 3), () => roll(2, 5)), 9);
  assert.equal(player.jailAttempts, null);
});

test('two doubles still allow an ordinary third roll', () => {
  const player = { position: 0, jailAttempts: null };
  const extraRolls = [roll(2, 2), roll(1, 6)];
  assert.equal(takeDoublesTurn(player, roll(1, 1), () => extraRolls.shift()), 13);
  assert.equal(extraRolls.length, 0);
  assert.equal(player.jailAttempts, null);
});

test('three doubles send the player directly to jail', () => {
  const player = { position: 0, jailAttempts: null };
  const extraRolls = [roll(2, 2), roll(3, 3)];
  assert.equal(takeDoublesTurn(player, roll(1, 1), () => extraRolls.shift()), jailField);
  assert.equal(extraRolls.length, 0);
  assert.deepEqual(player, { position: jailField, jailAttempts: 0 });
});

test('landing normally on the jail space is a visit', () => {
  const player = { position: 3, jailAttempts: null };
  assert.equal(takeDoublesTurn(player, roll(2, 5), unexpectedRoll), jailField);
  assert.equal(player.jailAttempts, null);
});

test('a double releases the player without earning another roll', () => {
  const player = { position: jailField, jailAttempts: 1 };
  assert.equal(takeDoublesTurn(player, roll(3, 3), unexpectedRoll), jailField + 6);
  assert.equal(player.jailAttempts, null);
});

test('two failed attempts produce no landing and the third roll moves the player', () => {
  const player = { position: jailField, jailAttempts: 0 };
  assert.equal(takeDoublesTurn(player, roll(2, 5), unexpectedRoll), null);
  assert.equal(takeDoublesTurn(player, roll(1, 2), unexpectedRoll), null);
  assert.equal(player.position, jailField);
  assert.equal(player.jailAttempts, 2);
  assert.equal(takeDoublesTurn(player, roll(3, 5), unexpectedRoll), jailField + 8);
  assert.equal(player.jailAttempts, null);
});
