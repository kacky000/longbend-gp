// Rival drivers: follow the racing line, brake for what is coming, dodge the car in front.
import { clamp, wrapAngle } from './util.js';

export function aiDrive(car, race) {
  const tr = race.track, P = tr.pts, n = tr.n, sp = car.spec, dr = car.driver;
  const vf = Math.max(car.vf, 0);
  const look = Math.floor(9 + vf * 0.045);
  const j = (car.idx + look) % n;
  let off = P[j].line * (dr.line ?? 1) + (car.laneBias || 0);
  const ch = Math.cos(car.h), sh = Math.sin(car.h);
  for (const o of race.cars) {
    if (o === car) continue;
    const dx = o.x - car.x, dy = o.y - car.y;
    const ahead = dx * ch + dy * sh, side = -dx * sh + dy * ch;
    if (ahead > 0 && ahead < 95 && Math.abs(side) < 28) off += side > 0 ? -34 : 34;
  }
  off = clamp(off, -tr.half + 16, tr.half - 16);
  const tx = P[j].x + P[j].nx * off, ty = P[j].y + P[j].ny * off;
  const ang = wrapAngle(Math.atan2(ty - car.y, tx - car.x) - car.h);
  const steer = clamp(ang * 2.8, -1, 1);

  const lat = sp.grip * 42 * (dr.pace ?? 1.02) * race.band(car);
  let target = sp.top * race.band(car);
  for (let a = 3; a < 96; a += 3) {
    const k = Math.abs(P[(car.idx + a) % n].ks) + 1e-5;
    const vAllow = Math.sqrt(lat / k);
    const v = Math.sqrt(vAllow * vAllow + 2 * sp.brake * 0.72 * a * tr.step);
    if (v < target) target = v;
  }
  let thr = 1, brk = 0, hb = false;
  if (vf > target + 12) { thr = 0; brk = clamp((vf - target) / 60, 0.3, 1); }
  else if (vf > target - 6) thr = 0.55;
  if (dr.drifter && Math.abs(P[(car.idx + 10) % n].ks) > 1 / 190 && vf > target * 0.92 && vf > 200) hb = true;
  if (car.surface === 'grass') thr = Math.min(thr, 0.8);
  return { thr, brk, steer, hb };
}
