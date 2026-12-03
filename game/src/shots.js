// Screenshot scenes: each one plays the real race code forward under autopilot, then freezes a frame.
// Open index.html?shot=cover (or start, finish, select) and wait for the title "shot-ready".
import { stepRace, standings, DT } from './race.js';
import { snapCamera } from './camera.js';

function run(game, seconds) {
  const race = game.race;
  const steps = Math.round(seconds / DT);
  for (let i = 0; i < steps; i++) { stepRace(race, null, game.fx); game.fx.update(DT); }
}

function closeField(race) {
  const me = race.player;
  return race.cars.filter((c) => !c.isPlayer && Math.hypot(c.x - me.x, c.y - me.y) < 230).length;
}

export function stageShot(name, game, api) {
  if (name === 'cover') {
    // pass 1: scan lap 2 for the frame with a drift, a close pack and the player near the front
    api.startRace(1, 0, { autopilot: true, drifter: true });
    let best = -1, bestT = 30, t = 18;
    run(game, t);
    while (t < 40) {
      run(game, DT * 6); t += DT * 6;
      const me = game.race.player;
      const score = (me.drift ? 3 : 0) + closeField(game.race) * 2 + (standings(game.race).indexOf(me) <= 1 ? 2 : 0) + (me.speed > 250 ? 1 : 0);
      if (score > best) { best = score; bestT = t; }
    }
    // pass 2: replay the same race to that moment
    api.startRace(1, 0, { autopilot: true, drifter: true });
    run(game, bestT);
  } else if (name === 'start') {
    api.startRace(2, 1, { autopilot: true });
    run(game, 3.4);
  } else if (name === 'finish') {
    api.startRace(0, 0, { autopilot: true, drifter: true });
    game.race.player.driver.pace = 1.08;
    for (let i = 0; i < 40000 && !game.race.player.finished; i++) run(game, DT);
    run(game, 0.3);
  } else if (name === 'select') {
    api.startAttract(0);
    run(game, 20);
    game.state = 'select';
    game.sel = { track: 1, car: 2, row: 1 };
  }
  game.clock = 3.3;
  snapCamera(game.cam, game.race.player);
  if (name === 'select') snapCamera(game.cam, game.race.cars[0]);
}
