// The race overlay, kept to the corners: lap counter, running order with gaps, lap times,
// speedometer, minimap, start lights and the banners for final lap and the finish.
import { standings, lightsLit, wrongWay } from './race.js';
import { drawMinimap } from './minimap.js';
import { fmtTime, clamp } from './util.js';

const FONT = 'Bahnschrift, "Arial Narrow", Arial, sans-serif';

export function drawHud(ctx, game, W, H) {
  const race = game.race, me = race.player;
  if (!game.attract) {
    lapPanel(ctx, race, me);
    tower(ctx, race);
    speedo(ctx, me, W - 128, H - 118);
    drawMinimap(ctx, race, W - 250, 26, 220, 150);
  }
  if (race.phase === 'countdown' || race.time < 1.2) lights(ctx, race, W);
  banners(ctx, game, W, H);
  if (!game.attract && race.phase === 'running' && wrongWay(race)) {
    ctx.fillStyle = 'rgba(200,20,20,0.85)'; ctx.fillRect(W / 2 - 150, 150, 300, 56);
    ctx.fillStyle = '#fff'; ctx.font = `bold 34px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('WRONG WAY', W / 2, 190);
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(8,10,16,0.66)'; ctx.fillRect(x, y, w, h);
}

function lapPanel(ctx, race, me) {
  panel(ctx, 20, 20, 236, 104);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9aa3b5'; ctx.font = `bold 15px ${FONT}`; ctx.fillText('LAP', 34, 44);
  const lap = clamp(me.lap, 1, race.laps);
  ctx.fillStyle = '#fff'; ctx.font = `bold 50px ${FONT}`; ctx.fillText(`${lap}`, 32, 94);
  const w = ctx.measureText(`${lap}`).width;
  ctx.fillStyle = '#9aa3b5'; ctx.font = `bold 28px ${FONT}`; ctx.fillText(`/${race.laps}`, 34 + w, 94);
  const cur = me.finished ? me.lapTimes[me.lapTimes.length - 1] : race.time - me.lapStart;
  ctx.font = `bold 15px ${FONT}`; ctx.fillStyle = '#9aa3b5';
  ctx.fillText('TIME', 124, 44); ctx.fillText('BEST', 124, 88);
  ctx.fillStyle = '#fff'; ctx.font = `bold 21px ${FONT}`;
  ctx.fillText(race.time > 0 ? fmtTime(cur) : '0:00.00', 124, 66);
  ctx.fillStyle = '#7cf29a'; ctx.fillText(fmtTime(me.best), 124, 110);
}

function tower(ctx, race) {
  const order = standings(race), me = race.player;
  const pref = me.finished ? 0 : (me.lap - 1) * race.track.L + me.s;
  panel(ctx, 20, 132, 236, 30 + order.length * 30);
  ctx.textAlign = 'left'; ctx.font = `bold 14px ${FONT}`; ctx.fillStyle = '#9aa3b5';
  ctx.fillText('POSITION', 34, 152);
  ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.font = `bold 15px ${FONT}`;
  ctx.fillText(`P${order.indexOf(me) + 1} OF ${order.length}`, 242, 152);
  order.forEach((car, i) => {
    const y = 164 + i * 30;
    if (car.isPlayer) { ctx.fillStyle = 'rgba(255,122,26,0.28)'; ctx.fillRect(22, y, 232, 28); }
    ctx.fillStyle = car.color; ctx.fillRect(26, y + 4, 5, 20);
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = `bold 17px ${FONT}`;
    ctx.fillText(`${i + 1}`, 38, y + 21);
    ctx.font = `15px ${FONT}`; ctx.fillText(car.isPlayer ? 'YOU' : car.name.toUpperCase(), 58, y + 20);
    ctx.textAlign = 'right';
    let gap = '';
    if (!car.isPlayer) {
      const prog = car.finished ? Infinity : (car.lap - 1) * race.track.L + car.s;
      if (car.finished) gap = 'FIN';
      else if (me.finished) gap = '';
      else { const g = (prog - pref) / 430; gap = `${g > 0 ? '+' : '−'}${Math.abs(g).toFixed(1)}s`; }
    } else gap = me.finished ? 'FIN' : '';
    ctx.fillStyle = gap.startsWith('+') ? '#ff8f7a' : '#8fe3ff';
    ctx.fillText(gap, 244, y + 20);
  });
}

function speedo(ctx, car, cx, cy) {
  const kmh = Math.round(car.speed * 0.5);
  const f = clamp(car.speed / (car.spec.top * 1.05), 0, 1);
  ctx.fillStyle = 'rgba(8,10,16,0.66)'; ctx.beginPath(); ctx.arc(cx, cy, 100, 0, 7); ctx.fill();
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
  ctx.lineWidth = 12; ctx.lineCap = 'butt';
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.arc(cx, cy, 80, a0, a1); ctx.stroke();
  const g = ctx.createLinearGradient(cx - 80, cy, cx + 80, cy);
  g.addColorStop(0, '#36d1dc'); g.addColorStop(0.6, '#ffd23f'); g.addColorStop(1, '#ff3d3d');
  ctx.strokeStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 80, a0, a0 + (a1 - a0) * f); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const a = a0 + (a1 - a0) * i / 10;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 64, cy + Math.sin(a) * 64); ctx.lineTo(cx + Math.cos(a) * 72, cy + Math.sin(a) * 72); ctx.stroke();
  }
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = `bold 46px ${FONT}`;
  ctx.fillText(String(kmh), cx, cy + 12);
  ctx.fillStyle = '#9aa3b5'; ctx.font = `bold 14px ${FONT}`; ctx.fillText('KM/H', cx, cy + 34);
  if (car.drift) { ctx.fillStyle = '#ffd23f'; ctx.font = `bold 15px ${FONT}`; ctx.fillText('DRIFT', cx, cy - 30); }
  else if (car.scrape > 0) { ctx.fillStyle = '#ff8f7a'; ctx.font = `bold 15px ${FONT}`; ctx.fillText('SCRAPE', cx, cy - 30); }
}

function lights(ctx, race, W) {
  const lit = lightsLit(race);
  const x0 = W / 2 - 132, y = 40;
  ctx.fillStyle = '#14161c'; ctx.fillRect(x0 - 14, y - 14, 292, 92);
  ctx.fillStyle = '#2a2e38'; ctx.fillRect(x0 - 14, y - 14, 292, 8);
  for (let i = 0; i < 4; i++) {
    const on = lit === 4 ? true : i < lit;
    const col = lit === 4 ? '#3dff6e' : '#ff2a2a';
    ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.arc(x0 + 32 + i * 66, y + 32, 27, 0, 7); ctx.fill();
    ctx.fillStyle = on && (lit === 4 || i < 3) ? col : '#3a1416';
    if (lit < 4 && i === 3) ctx.fillStyle = '#16301c';
    ctx.beginPath(); ctx.arc(x0 + 32 + i * 66, y + 32, 22, 0, 7); ctx.fill();
    if (on && (lit === 4 || i < 3)) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(x0 + 25 + i * 66, y + 25, 6, 0, 7); ctx.fill(); }
  }
  if (lit === 4) {
    ctx.fillStyle = '#3dff6e'; ctx.font = `italic bold 64px Impact, ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('GO!', W / 2, 190);
  }
}

function banners(ctx, game, W, H) {
  const race = game.race;
  const ev = [...race.events].reverse().find((e) => race.time - e.t < 2.6 && e.kind !== 'go');
  if (!ev || game.attract) return;
  let text = '', sub = '';
  if (ev.kind === 'final') { text = 'FINAL LAP'; sub = 'Bring it home'; }
  else if (ev.kind === 'lap') { text = `LAP ${fmtTime(ev.time)}`; sub = ev.time <= race.player.best + 1e-9 ? 'Personal best' : ''; }
  else if (ev.kind === 'finish') { text = `FINISHED  P${ev.place}`; sub = ev.place === 1 ? 'Chequered flag. You win!' : 'Chequered flag'; }
  ctx.save();
  ctx.textAlign = 'center';
  if (ev.kind === 'finish') chequer(ctx, W / 2 - 320, 92, 640, 22);
  ctx.fillStyle = 'rgba(8,10,16,0.72)'; ctx.fillRect(W / 2 - 320, 114, 640, 84);
  ctx.fillStyle = ev.kind === 'final' ? '#ffd23f' : '#fff';
  ctx.font = `italic bold 50px Impact, ${FONT}`; ctx.fillText(text, W / 2, 164);
  ctx.fillStyle = '#9aa3b5'; ctx.font = `bold 17px ${FONT}`; ctx.fillText(sub, W / 2, 188);
  ctx.restore();
}

export function chequer(ctx, x, y, w, h) {
  const sq = h / 2;
  for (let i = 0; i * sq < w; i++) for (let r = 0; r < 2; r++) {
    ctx.fillStyle = (i + r) % 2 ? '#111' : '#f4f4f4';
    ctx.fillRect(x + i * sq, y + r * sq, Math.min(sq, w - i * sq), sq);
  }
}
