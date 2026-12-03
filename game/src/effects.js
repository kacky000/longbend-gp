// Things the cars leave behind: tyre marks baked into the road, sparks off walls, smoke and dust.
import { WORLD_W, WORLD_H } from './tracks.js';

export function createEffects(doc) {
  const marks = doc ? doc.createElement('canvas') : null;
  if (marks) { marks.width = WORLD_W; marks.height = WORLD_H; }
  const mctx = marks ? marks.getContext('2d') : null;
  const parts = [];
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  function sparks(x, y, count, vx, vy) {
    for (let i = 0; i < count; i++) {
      const a = rnd() * Math.PI * 2, s = 60 + rnd() * 220;
      parts.push({ kind: 'spark', x, y, vx: vx * 0.4 + Math.cos(a) * s, vy: vy * 0.4 + Math.sin(a) * s, life: 0, max: 0.25 + rnd() * 0.3 });
    }
  }
  function puff(kind, x, y, vx, vy) {
    parts.push({ kind, x, y, vx: vx * 0.2 + (rnd() - 0.5) * 30, vy: vy * 0.2 + (rnd() - 0.5) * 30, life: 0, max: kind === 'smoke' ? 0.9 : 0.6, r: 6 + rnd() * 5 });
  }
  function trail(car) {
    const c = Math.cos(car.h), s = Math.sin(car.h);
    const bx = car.x - c * 12, by = car.y - s * 12;
    const rear = [[bx - s * 8, by + c * 8], [bx + s * 8, by - c * 8]];
    const marking = car.drift || car.ctrl.hb || (car.braking && car.vf > 260) || car.surface === 'grass';
    if (marking && car.rear && mctx) {
      mctx.strokeStyle = car.surface === 'grass' ? 'rgba(70,48,20,0.30)' : 'rgba(16,16,18,0.34)';
      mctx.lineWidth = 4;
      mctx.lineCap = 'round';
      mctx.beginPath();
      for (let w = 0; w < 2; w++) { mctx.moveTo(car.rear[w][0], car.rear[w][1]); mctx.lineTo(rear[w][0], rear[w][1]); }
      mctx.stroke();
    }
    car.rear = rear;
    car.smokeT = (car.smokeT || 0) + 1;
    if (car.smokeT % 5 === 0) {
      if (car.surface === 'grass' && car.speed > 80) puff('dust', bx, by, car.vx, car.vy);
      else if (car.drift || (car.ctrl.hb && car.speed > 120)) puff('smoke', bx, by, car.vx, car.vy);
    }
  }
  function update(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= 0.94; p.vy *= 0.94;
      if (p.life > p.max) parts.splice(i, 1);
    }
  }
  function clearMarks() { if (mctx) mctx.clearRect(0, 0, WORLD_W, WORLD_H); parts.length = 0; }
  return { marks, parts, sparks, puff, trail, update, clearMarks };
}
