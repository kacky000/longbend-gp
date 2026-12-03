// One race: the grid, the start lights, laps and lap times, the running order and the finish.
import { TRACKS } from './tracks.js';
import { CAR_ORDER, DRIVERS } from './cars.js';
import { buildTrack, locate, pointAt } from './track.js';
import { makeCar, stepCar, collideCars } from './physics.js';
import { aiDrive } from './ai.js';

export const DT = 1 / 120;
export const COUNTDOWN = 4;

export function createRace({ trackIndex, playerType, autopilot = false, laps }) {
  const def = TRACKS[trackIndex];
  const track = buildTrack(def);
  const rivals = CAR_ORDER.filter((t) => t !== playerType);
  const types = [rivals[0], rivals[1], playerType, rivals[0]];
  const order = [1, 2, 0, 3];
  const cars = order.map((di, slot) => {
    const car = makeCar(types[slot], DRIVERS[di], di === 0);
    const s = track.L - 46 - slot * 52;
    const p = pointAt(track, s, slot % 2 === 0 ? -track.half * 0.38 : track.half * 0.38);
    car.x = p.x; car.y = p.y; car.h = p.h; car.gridSlot = slot;
    const loc = locate(track, car.x, car.y);
    car.idx = loc.i; car.s = loc.s; car.d = loc.d;
    car.laneBias = (slot % 2 === 0 ? -1 : 1) * 6;
    return car;
  });
  const race = {
    trackIndex, def, track, cars, laps: laps ?? def.laps, time: -COUNTDOWN, phase: 'countdown',
    autopilot, finishOrder: [], player: cars.find((c) => c.isPlayer), afterFinish: 0, events: [],
    band: (car) => bandFor(race, car),
  };
  return race;
}

function progress(race, car) {
  if (car.finished) return 1e9 - car.place;
  return (car.lap - 1) * race.track.L + car.s;
}

function bandFor(race, car) {
  if (car.isPlayer || race.autopilot === 'all') return 1;
  const gap = progress(race, car) - progress(race, race.player);
  if (gap > 260) return 0.94;
  if (gap < -260) return 1.07;
  return 1;
}

export function standings(race) {
  return [...race.cars].sort((a, b) => progress(race, b) - progress(race, a));
}

export function lightsLit(race) {
  if (race.time >= 0) return 4;
  return Math.max(0, Math.min(3, Math.floor(race.time + COUNTDOWN)));
}

export function stepRace(race, playerCtrl, fx) {
  race.time += DT;
  const t = race.time;
  if (race.phase === 'countdown') {
    if (t >= 0) { race.phase = 'running'; race.events.push({ kind: 'go', t }); }
    for (const car of race.cars) car.ctrl = { thr: 0, brk: 1, steer: 0, hb: false };
    if (playerCtrl && !race.autopilot) race.player.rev = playerCtrl.thr;
    return;
  }
  for (const car of race.cars) {
    if (car.finished && car.coast === undefined) car.coast = 0;
    if (car.isPlayer && !race.autopilot && !car.finished) car.ctrl = playerCtrl;
    else car.ctrl = aiDrive(car, race);
    if (car.finished) { car.ctrl.thr = Math.min(car.ctrl.thr, 0.35); }
  }
  for (const car of race.cars) {
    const before = car.s;
    const loc = stepCar(car, race.track, DT, fx);
    car.s = loc.s;
    const L = race.track.L;
    if (before > L * 0.75 && car.s < L * 0.25) crossLine(race, car, t);
    else if (before < L * 0.25 && car.s > L * 0.75) car.lap--;
  }
  collideCars(race.cars, fx);
  if (race.player.finished) race.afterFinish += DT;
  if (race.phase === 'running' && (race.cars.every((c) => c.finished) || race.afterFinish > 7)) {
    race.phase = 'finished';
    for (const car of standings(race)) if (!car.finished) { car.place = race.finishOrder.length + 1; race.finishOrder.push(car); car.dnf = true; }
  }
}

function crossLine(race, car, t) {
  car.lap++;
  if (car.lap >= 2 && !car.finished) {
    const lt = t - car.lapStart;
    car.lapTimes.push(lt);
    if (lt < car.best) car.best = lt;
    if (car.isPlayer) race.events.push({ kind: 'lap', t, lap: car.lap, time: lt });
  }
  car.lapStart = t;
  if (car.lap > race.laps && !car.finished) {
    car.finished = true;
    car.finishTime = t;
    race.finishOrder.push(car);
    car.place = race.finishOrder.length;
    if (car.isPlayer) race.events.push({ kind: 'finish', t, place: car.place });
  } else if (car.isPlayer && car.lap === race.laps) race.events.push({ kind: 'final', t });
}

export function wrongWay(race) {
  const car = race.player, p = race.track.pts[car.idx];
  return car.speed > 60 && (car.vx * p.tx + car.vy * p.ty) < -40;
}
