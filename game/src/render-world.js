// Draws the moving world: baked track, tyre marks, smoke, sparks, cars, and speed streaks.
import { drawCar } from './draw-car.js';
import { applyCamera } from './camera.js';
import { clamp } from './util.js';

export function renderWorld(ctx, game, W, H) {
  const { race, cam, fx } = game;
  ctx.fillStyle = race.def.theme.ground;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  applyCamera(ctx, cam, W, H);
  ctx.drawImage(game.trackArt, 0, 0);
  if (fx.marks) ctx.drawImage(fx.marks, 0, 0);
  for (const p of fx.parts) {
    if (p.kind === 'spark') continue;
    const a = 1 - p.life / p.max;
    ctx.fillStyle = p.kind === 'smoke' ? `rgba(230,230,235,${0.42 * a})` : `rgba(150,120,70,${0.4 * a})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + p.life * 2.2), 0, 7); ctx.fill();
  }
  const cars = [...race.cars].sort((a, b) => (a.isPlayer ? 1 : 0) - (b.isPlayer ? 1 : 0));
  for (const car of cars) drawCar(ctx, car);
  for (const car of race.cars) if (!car.isPlayer) nameTag(ctx, car, cam.z);
  ctx.lineCap = 'round';
  for (const p of fx.parts) {
    if (p.kind !== 'spark') continue;
    const a = 1 - p.life / p.max;
    ctx.strokeStyle = `rgba(255,${180 + Math.floor(60 * a)},80,${a})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke();
  }
  ctx.restore();
  if (race.def.theme.tint) { ctx.fillStyle = race.def.theme.tint; ctx.fillRect(0, 0, W, H); lamps(ctx, game, W, H); }
  speedStreaks(ctx, race.player, W, H, game.clock);
}

function nameTag(ctx, car, z) {
  ctx.save();
  ctx.translate(car.x, car.y - 30);
  ctx.scale(1 / z, 1 / z);
  ctx.font = 'bold 13px Bahnschrift, Arial, sans-serif';
  ctx.textAlign = 'center';
  const label = car.name.split(' ')[0].toUpperCase();
  const w = ctx.measureText(label).width + 12;
  ctx.fillStyle = 'rgba(10,12,18,0.7)'; ctx.fillRect(-w / 2, -10, w, 17);
  ctx.fillStyle = car.color; ctx.fillRect(-w / 2, -10, 3, 17);
  ctx.fillStyle = '#fff'; ctx.fillText(label, 1, 3);
  ctx.restore();
}

function lamps(ctx, game, W, H) {
  const { cam } = game;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const car of game.race.cars) {
    const x = (car.x - cam.x) * cam.z + W / 2, y = (car.y - cam.y) * cam.z + H / 2;
    const hx = x + Math.cos(car.h) * 70 * cam.z, hy = y + Math.sin(car.h) * 70 * cam.z;
    const g = ctx.createRadialGradient(hx, hy, 4, hx, hy, 70 * cam.z);
    g.addColorStop(0, 'rgba(255,240,190,0.22)'); g.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 70 * cam.z, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function speedStreaks(ctx, car, W, H, clock) {
  const f = clamp((car.speed - car.spec.top * 0.55) / (car.spec.top * 0.45), 0, 1);
  if (f <= 0) return;
  const ang = Math.atan2(car.vy, car.vx);
  ctx.save();
  ctx.strokeStyle = `rgba(255,255,255,${0.16 * f})`;
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const seed = (i * 7919 + Math.floor(clock * 30) * 104729) % 1000 / 1000;
    const side = i % 2 ? 1 : -1;
    const across = (0.3 + seed * 0.2) * side;
    const along = ((i * 0.137 + clock * 2.3) % 1) * 2 - 1;
    const cx = W / 2 + Math.cos(ang) * along * W * 0.5 - Math.sin(ang) * across * H;
    const cy = H / 2 + Math.sin(ang) * along * H * 0.6 + Math.cos(ang) * across * H;
    const len = 60 + 120 * f;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - Math.cos(ang) * len, cy - Math.sin(ang) * len); ctx.stroke();
  }
  ctx.restore();
}
