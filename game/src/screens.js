// Title, track-and-car selection, pause and the results table.
import { TRACKS } from './tracks.js';
import { CAR_TYPES, CAR_ORDER, DRIVERS } from './cars.js';
import { trackShape } from './minimap.js';
import { drawCarIcon } from './draw-car.js';
import { chequer } from './hud.js';
import { fmtTime } from './util.js';

const FONT = 'Bahnschrift, "Arial Narrow", Arial, sans-serif';

export function drawTitle(ctx, game, W, H) {
  ctx.fillStyle = 'rgba(6,8,14,0.55)'; ctx.fillRect(0, 0, W, H);
  chequer(ctx, 0, 0, W, 20); chequer(ctx, 0, H - 20, W, 20);
  ctx.save();
  ctx.translate(W / 2, 250); ctx.transform(1, 0, -0.18, 1, 0, 0);
  ctx.textAlign = 'center';
  ctx.font = `bold 150px Impact, ${FONT}`;
  ctx.fillStyle = '#ff7a1a'; ctx.fillText('LONGBEND', 8, 8);
  ctx.fillStyle = '#fff'; ctx.fillText('LONGBEND', 0, 0);
  ctx.fillStyle = '#19b3a6'; ctx.fillRect(-300, 26, 600, 12);
  ctx.font = `bold 64px Impact, ${FONT}`; ctx.fillStyle = '#ffd23f'; ctx.fillText('G P', 0, 104);
  ctx.restore();
  ctx.textAlign = 'center'; ctx.fillStyle = '#d6dbe6'; ctx.font = `20px ${FONT}`;
  ctx.fillText('Three circuits · three cars · four drivers · three laps to settle it', W / 2, 400);
  const blink = Math.floor(game.clock * 2) % 2 === 0;
  ctx.fillStyle = blink ? '#fff' : '#ffd23f'; ctx.font = `bold 30px ${FONT}`;
  ctx.fillText('PRESS ENTER OR CLICK TO RACE', W / 2, 480);
  controlsCard(ctx, W / 2 - 300, 530, 600);
}

export function controlsCard(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(8,10,16,0.75)'; ctx.fillRect(x, y, w, 120);
  ctx.textAlign = 'left'; ctx.font = `bold 15px ${FONT}`; ctx.fillStyle = '#9aa3b5';
  ctx.fillText('HOW TO DRIVE', x + 20, y + 26);
  const rows = [['↑ / W', 'throttle'], ['↓ / S', 'brake, then reverse'], ['← → / A D', 'steer'], ['SPACE', 'handbrake: kick the tail out'], ['ESC', 'pause'], ['R', 'restart race']];
  rows.forEach(([k, v], i) => {
    const cx = x + 20 + (i % 2) * (w / 2), cy = y + 54 + Math.floor(i / 2) * 26;
    ctx.fillStyle = '#ffd23f'; ctx.font = `bold 16px ${FONT}`; ctx.fillText(k, cx, cy);
    ctx.fillStyle = '#e6e9f0'; ctx.font = `16px ${FONT}`; ctx.fillText(v, cx + 104, cy);
  });
}

export function selectLayout(W) {
  const tracks = TRACKS.map((_, i) => ({ x: 70 + i * 390, y: 104, w: 360, h: 230 }));
  const cars = CAR_ORDER.map((_, i) => ({ x: 70 + i * 390, y: 398, w: 360, h: 210 }));
  const go = { x: W - 330, y: 632, w: 260, h: 64 };
  return { tracks, cars, go };
}

export function drawSelect(ctx, game, W, H) {
  ctx.fillStyle = 'rgba(6,8,14,0.82)'; ctx.fillRect(0, 0, W, H);
  const L = selectLayout(W), sel = game.sel;
  heading(ctx, 'CHOOSE A CIRCUIT', 70, 86, sel.row === 0);
  TRACKS.forEach((def, i) => {
    const r = L.tracks[i], on = sel.track === i, tr = game.trackCache[i];
    card(ctx, r, on, def.theme.ground);
    trackShape(ctx, tr, r.x + 20, r.y + 18, 150, 120, 7, on ? '#fff' : 'rgba(255,255,255,0.55)');
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = `bold 26px ${FONT}`; ctx.fillText(def.name, r.x + 186, r.y + 44);
    ctx.fillStyle = '#9aa3b5'; ctx.font = `bold 14px ${FONT}`;
    ctx.fillText(`${(tr.L / 1000).toFixed(1)} KM · ${tr.corners} CORNERS`, r.x + 186, r.y + 68);
    ctx.fillText(`${def.laps} LAPS · ${def.decor.toUpperCase()}`, r.x + 186, r.y + 88);
    wrap(ctx, def.blurb, r.x + 20, r.y + 172, r.w - 40, 20, '#d6dbe6', `15px ${FONT}`);
  });
  heading(ctx, 'CHOOSE A CAR', 70, 380, sel.row === 1);
  CAR_ORDER.forEach((id, i) => {
    const r = L.cars[i], on = sel.car === i, t = CAR_TYPES[id];
    card(ctx, r, on, '#232733');
    drawCarIcon(ctx, t, DRIVERS[0].color, DRIVERS[0].trim, r.x + 66, r.y + 104, 2.6);
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = `bold 26px ${FONT}`; ctx.fillText(t.name, r.x + 130, r.y + 40);
    const stats = [['SPEED', t.top / 560], ['PUNCH', t.accel / 470], ['GRIP', t.grip / 9.4], ['TURN', t.steer / 3.1]];
    stats.forEach(([name, v], k) => {
      const y = r.y + 62 + k * 24;
      ctx.fillStyle = '#9aa3b5'; ctx.font = `bold 13px ${FONT}`; ctx.fillText(name, r.x + 130, y + 11);
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(r.x + 190, y, 150, 12);
      ctx.fillStyle = on ? '#ffd23f' : '#7c8496'; ctx.fillRect(r.x + 190, y, 150 * v, 12);
    });
    wrap(ctx, t.blurb, r.x + 20, r.y + 178, r.w - 40, 19, '#d6dbe6', `15px ${FONT}`);
  });
  const g = L.go;
  ctx.fillStyle = sel.row === 2 ? '#ffd23f' : '#ff7a1a'; ctx.fillRect(g.x, g.y, g.w, g.h);
  ctx.fillStyle = '#141414'; ctx.textAlign = 'center'; ctx.font = `italic bold 36px Impact, ${FONT}`; ctx.fillText('RACE ▶', g.x + g.w / 2, g.y + 46);
  ctx.fillStyle = '#9aa3b5'; ctx.font = `15px ${FONT}`; ctx.textAlign = 'left';
  ctx.fillText('Click a card, or ← → to pick and ↑ ↓ to move between rows · ENTER to race', 70, 668);
}

function heading(ctx, text, x, y, on) {
  ctx.textAlign = 'left'; ctx.fillStyle = on ? '#ffd23f' : '#fff'; ctx.font = `italic bold 30px Impact, ${FONT}`; ctx.fillText(text, x, y);
}

function card(ctx, r, on, tint) {
  ctx.fillStyle = 'rgba(20,23,31,0.95)'; ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.fillStyle = tint; ctx.globalAlpha = 0.35; ctx.fillRect(r.x, r.y, r.w, 150); ctx.globalAlpha = 1;
  ctx.strokeStyle = on ? '#ffd23f' : 'rgba(255,255,255,0.15)'; ctx.lineWidth = on ? 4 : 2;
  ctx.strokeRect(r.x, r.y, r.w, r.h);
}

function wrap(ctx, text, x, y, w, lh, color, font) {
  ctx.fillStyle = color; ctx.font = font; ctx.textAlign = 'left';
  let line = '';
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w && line) { ctx.fillText(line, x, y); line = word; y += lh; } else line = test;
  }
  if (line) ctx.fillText(line, x, y);
}

export function drawPause(ctx, W, H) {
  ctx.fillStyle = 'rgba(6,8,14,0.6)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = `italic bold 72px Impact, ${FONT}`; ctx.fillText('PAUSED', W / 2, 250);
  ctx.font = `20px ${FONT}`; ctx.fillStyle = '#d6dbe6';
  ctx.fillText('ESC resume · R restart · M menu', W / 2, 300);
  controlsCard(ctx, W / 2 - 300, 360, 600);
}

export function drawResults(ctx, game, W, H) {
  const race = game.race;
  ctx.fillStyle = 'rgba(6,8,14,0.55)'; ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 360, y = 120, w = 720;
  chequer(ctx, x, y - 28, w, 28);
  ctx.fillStyle = 'rgba(14,16,24,0.95)'; ctx.fillRect(x, y, w, 96 + race.finishOrder.length * 52 + 70);
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = `italic bold 44px Impact, ${FONT}`;
  const me = race.player;
  ctx.fillText(me.place === 1 ? 'VICTORY AT ' + race.def.name.toUpperCase() : `P${me.place} AT ${race.def.name.toUpperCase()}`, W / 2, y + 56);
  ctx.font = `bold 14px ${FONT}`; ctx.fillStyle = '#9aa3b5'; ctx.textAlign = 'left';
  const cols = [x + 30, x + 90, x + 330, x + 470, x + 600];
  ['POS', 'DRIVER', 'CAR', 'TOTAL', 'BEST LAP'].forEach((t, i) => ctx.fillText(t, cols[i], y + 92));
  const winner = race.finishOrder[0];
  race.finishOrder.forEach((car, i) => {
    const ry = y + 104 + i * 52;
    if (car.isPlayer) { ctx.fillStyle = 'rgba(255,122,26,0.25)'; ctx.fillRect(x + 12, ry, w - 24, 46); }
    ctx.fillStyle = car.color; ctx.fillRect(x + 16, ry + 8, 6, 30);
    ctx.fillStyle = i === 0 ? '#ffd23f' : '#fff'; ctx.font = `bold 26px ${FONT}`; ctx.fillText(`${i + 1}`, cols[0], ry + 33);
    ctx.fillStyle = '#fff'; ctx.font = `bold 20px ${FONT}`; ctx.fillText(car.isPlayer ? 'YOU' : car.name, cols[1], ry + 31);
    ctx.font = `18px ${FONT}`; ctx.fillStyle = '#d6dbe6'; ctx.fillText(car.spec.name, cols[2], ry + 31);
    const total = car.dnf ? 'running' : i === 0 ? fmtTime(car.finishTime) : `+${(car.finishTime - winner.finishTime).toFixed(2)}s`;
    ctx.fillText(total, cols[3], ry + 31);
    ctx.fillStyle = '#7cf29a'; ctx.fillText(fmtTime(car.best), cols[4], ry + 31);
  });
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd23f'; ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('ENTER race again · M back to menu', W / 2, y + 104 + race.finishOrder.length * 52 + 44);
}
