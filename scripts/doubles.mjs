export const boardSize = 40;
export const jailField = 10;

export function takeDoublesTurn(player, firstRoll, rollAgain) {
  if (player.jailAttempts !== null) {
    if (!firstRoll.isDouble && player.jailAttempts < 2) {
      player.jailAttempts += 1;
      return null;
    }

    player.jailAttempts = null;
    player.position = (jailField + firstRoll.total) % boardSize;
    return player.position;
  }

  let roll = firstRoll;
  for (let doubles = 0; roll.isDouble; doubles += 1) {
    if (doubles === 2) {
      player.position = jailField;
      player.jailAttempts = 0;
      return jailField;
    }

    player.position = (player.position + roll.total) % boardSize;
    roll = rollAgain();
  }

  player.position = (player.position + roll.total) % boardSize;
  return player.position;
}
