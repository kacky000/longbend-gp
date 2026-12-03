// Runs whole races headless (no canvas) on every track and car, and prints the results:
// lap times, finishing order, gaps, time spent on grass and wall scrapes.
import { createRace, stepRace, DT } from '../game/src/race.js';
import { CAR_ORDER } from '../game/src/cars.js';

const fx = { sparks() {}, trail() {}, update() {} };
for (let t = 0; t < 3; t++) {
  for (let c = 0; c < 3; c++) {
    const race = createRace({ trackIndex: t, playerType: CAR_ORDER[c], autopilot: true });
    const stats = new Map(race.cars.map((car) => [car, { grass: 0, scrape: 0 }]));
    let steps = 0;
    while (race.phase !== 'finished' && steps < 120 * 400) {
      stepRace(race, null, fx);
      for (const car of race.cars) { const s = stats.get(car); if (car.surface === 'grass') s.grass += DT; if (car.scrape >= 0.3) s.scrape++; }
      steps++;
    }
    const line = race.finishOrder.map((car) => {
      const s = stats.get(car);
      return `${car.isPlayer ? '*' : ''}${car.name.split(' ')[0]}/${car.type} ${car.finishTime.toFixed(1)}s best ${car.best.toFixed(1)} grass ${s.grass.toFixed(1)} walls ${s.scrape}`;
    });
    console.log(`${race.def.name} player=${CAR_ORDER[c]} L=${race.track.L.toFixed(0)} corners=${race.track.corners}\n  ${line.join('\n  ')}`);
  }
}
