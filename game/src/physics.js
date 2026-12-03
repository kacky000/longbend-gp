// Top-down car handling: throttle, brakes, grip that lets go into a drift, grass, and the walls.
import { CAR_TYPES } from './cars.js';
import { locate } from './track.js';

export function makeCar(typeId, driver, isPlayer) {
  return {
    type: typeId, spec: CAR_TYPES[typeId], driver, name: driver.name, color: driver.color, trim: driver.trim, number: driver.number,
    isPlayer, x: 0, y: 0, h: 0, vx: 0, vy: 0, vf: 0, vl: 0, speed: 0, steerVis: 0,
    idx: -1, d: 0, s: 0, lap: 0, lapStart: 0, lapTimes: [], best: Infinity, finished: false, finishTime: 0, place: 0,
    drift: false, scrape: 0, braking: false, surface: 'road', rear: null, boost: 1,
    ctrl: { thr: 0, brk: 0, steer: 0, hb: false },
  };
}

export function stepCar(car, tr, dt, fx) {
  const sp = car.spec, c = car.ctrl;
  const fx_ = Math.cos(car.h), fy = Math.sin(car.h), rx = -fy, ry = fx_;
  let vf = car.vx * fx_ + car.vy * fy;
  let vl = car.vx * rx + car.vy * ry;
  const grass = car.surface === 'grass';
  const top = sp.top * (grass ? sp.grass : 1) * car.boost;

  if (c.thr > 0) vf += sp.accel * c.thr * Math.max(0, 1 - vf / top) * dt;
  if (c.brk > 0) {
    if (vf > 5) vf -= sp.brake * c.brk * dt;
    else vf = Math.max(vf - 170 * c.brk * dt, -130);
  }
  vf -= vf * (grass ? 1.1 : 0.1) * dt;
  if (c.thr === 0 && c.brk === 0) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 45 * dt);

  let g = sp.grip * (grass ? 0.55 : 1);
  const slip = Math.abs(vl) / Math.max(Math.abs(vf), 40);
  if (c.hb) { g *= 0.2; vf -= vf * 0.55 * dt; }
  else if (slip > 0.3) g *= 0.62;
  vl *= Math.exp(-g * dt);

  const grab = Math.min(1, Math.abs(vf) / 140);
  const rate = sp.steer * c.steer * grab * (1 - 0.38 * Math.min(1, Math.abs(vf) / sp.top)) * (c.hb ? 1.4 : 1) * (vf < -2 ? -1 : 1);
  car.vx = fx_ * vf + rx * vl;
  car.vy = fy * vf + ry * vl;
  car.h += rate * dt;
  car.steerVis += (c.steer - car.steerVis) * Math.min(1, dt * 12);
  car.x += car.vx * dt;
  car.y += car.vy * dt;

  const loc = locate(tr, car.x, car.y, car.idx);
  car.idx = loc.i; car.d = loc.d;
  car.surface = Math.abs(loc.d) > tr.half + 6 ? 'grass' : 'road';
  const wall = tr.half + 42;
  car.scrape = Math.max(0, car.scrape - dt);
  if (Math.abs(loc.d) > wall) {
    const p = tr.pts[loc.i], sg = Math.sign(loc.d), over = Math.abs(loc.d) - wall;
    car.x -= p.nx * sg * over; car.y -= p.ny * sg * over;
    const vn = car.vx * p.nx + car.vy * p.ny;
    if (vn * sg > 0) {
      car.vx -= p.nx * vn * (1 + 0.45 / sp.mass);
      car.vy -= p.ny * vn * (1 + 0.45 / sp.mass);
      if (Math.abs(vn) > 40 && fx) fx.sparks(car.x + p.nx * sg * 10, car.y + p.ny * sg * 10, Math.min(18, Math.abs(vn) / 12), car.vx, car.vy);
    }
    car.vx *= 0.985; car.vy *= 0.985;
    car.scrape = 0.3;
    if (fx && car.speed > 120) fx.sparks(car.x + p.nx * sg * 10, car.y + p.ny * sg * 10, 1, car.vx, car.vy);
  }
  car.vf = vf; car.vl = vl;
  car.speed = Math.hypot(car.vx, car.vy);
  car.drift = Math.abs(vl) > 55 && Math.abs(vf) > 90;
  car.braking = c.brk > 0.2 && vf > 20;
  if (fx) fx.trail(car);
  return loc;
}

// Car-to-car contact: circles that push apart and trade momentum, heavier cars shove harder.
export function collideCars(cars, fx) {
  for (let i = 0; i < cars.length; i++) {
    for (let j = i + 1; j < cars.length; j++) {
      const a = cars[i], b = cars[j];
      const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy);
      if (dist > 0 && dist < 30) {
        const nx = dx / dist, ny = dy / dist, push = (30 - dist) / 2;
        const wa = b.spec.mass / (a.spec.mass + b.spec.mass), wb = 1 - wa;
        a.x -= nx * push * 2 * wa; a.y -= ny * push * 2 * wa;
        b.x += nx * push * 2 * wb; b.y += ny * push * 2 * wb;
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rel < 0) {
          const imp = -rel * 0.8;
          a.vx -= nx * imp * wa; a.vy -= ny * imp * wa;
          b.vx += nx * imp * wb; b.vy += ny * imp * wb;
          if (fx && -rel > 50) fx.sparks((a.x + b.x) / 2, (a.y + b.y) / 2, 6, (a.vx + b.vx) / 2, (a.vy + b.vy) / 2);
        }
      }
    }
  }
}
