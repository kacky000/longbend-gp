// Bakes a whole circuit into one big picture once: ground, run-off, barriers, tarmac, kerbs,
// the chequered finish line, grid boxes, a grandstand and scenery that suits the place.
import { WORLD_W, WORLD_H } from './tracks.js';
import { rng } from './util.js';
import { locate } from './track.js';

function strokeLoop(ctx, tr, offset) {
  ctx.beginPath();
  tr.pts.forEach((p, i) => {
    const x = p.x + p.nx * offset, y = p.y + p.ny * offset;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.stroke();
}

function noisePattern(doc, base, alpha, seed) {
  const c = doc.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d'), r = rng(seed);
  for (let i = 0; i < 900; i++) {
    const v = Math.floor(r() * 255);
    g.fillStyle = `rgba(${v},${v},${v},${alpha * r()})`;
    g.fillRect(Math.floor(r() * 96), Math.floor(r() * 96), 2, 2);
  }
  return g.createPattern(c, 'repeat');
}

export function paintTrack(doc, tr) {
  const c = doc.createElement('canvas');
  c.width = WORLD_W; c.height = WORLD_H;
  const ctx = c.getContext('2d');
  const th = tr.def.theme, r = rng(tr.def.id.length * 977 + 13);
  ctx.fillStyle = th.ground;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = th.speck;
    const s = 2 + r() * 5;
    ctx.fillRect(r() * WORLD_W, r() * WORLD_H, s, s);
  }
  if (tr.def.decor === 'harbor') paintWater(ctx);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const half = tr.half;
  ctx.strokeStyle = th.runoff; ctx.lineWidth = tr.def.width + 104; strokeLoop(ctx, tr, 0);
  // tyre / steel barriers on both sides
  for (const side of [-1, 1]) {
    ctx.strokeStyle = '#1b1c20'; ctx.lineWidth = 12; strokeLoop(ctx, tr, side * (half + 54));
    ctx.setLineDash([14, 14]); ctx.strokeStyle = th.barrier; ctx.lineWidth = 8; strokeLoop(ctx, tr, side * (half + 54)); ctx.setLineDash([]);
  }
  ctx.strokeStyle = th.asphalt; ctx.lineWidth = tr.def.width; strokeLoop(ctx, tr, 0);
  ctx.strokeStyle = noisePattern(doc, th.asphalt, 0.18, 99); ctx.lineWidth = tr.def.width; strokeLoop(ctx, tr, 0);
  // rubbered-in racing line
  ctx.strokeStyle = 'rgba(0,0,0,0.13)'; ctx.lineWidth = 30;
  ctx.beginPath();
  tr.pts.forEach((p, i) => { const x = p.x + p.nx * p.line, y = p.y + p.ny * p.line; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
  ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = th.edge; ctx.lineWidth = 3;
  strokeLoop(ctx, tr, half - 5); strokeLoop(ctx, tr, -half + 5);
  paintKerbs(ctx, tr);
  paintStart(ctx, tr);
  paintScenery(ctx, tr, r);
  // painted circuit name on the run-off before the line
  const p = tr.pts[Math.floor(tr.n * 0.93)];
  ctx.save();
  ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.ty, p.tx));
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.font = 'bold 40px Impact, "Arial Black", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(tr.def.name.toUpperCase(), 0, 0);
  ctx.restore();
  return c;
}

function paintWater(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 260);
  g.addColorStop(0, '#0f2a44'); g.addColorStop(1, '#1d4a6b');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 2720, 150);
  ctx.fillRect(0, 1880, 2720, 80);
  ctx.strokeStyle = 'rgba(160,210,255,0.18)'; ctx.lineWidth = 2;
  for (let y = 20; y < 150; y += 22) { ctx.beginPath(); for (let x = 0; x < 2720; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.02 + y) * 4); ctx.stroke(); }
  ctx.fillStyle = '#8b8f96'; ctx.fillRect(0, 150, 2720, 14);
}

function paintKerbs(ctx, tr) {
  const th = tr.def.theme, half = tr.half;
  for (let i = 0; i < tr.n; i++) {
    const p = tr.pts[i];
    if (Math.abs(p.ks) < 1 / 330) continue;
    const q = tr.pts[(i + 1) % tr.n];
    for (const side of [-1, 1]) {
      ctx.strokeStyle = Math.floor(i / 2) % 2 ? th.kerbA : th.kerbB;
      ctx.lineWidth = 11; ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(p.x + p.nx * side * (half + 1), p.y + p.ny * side * (half + 1));
      ctx.lineTo(q.x + q.nx * side * (half + 1), q.y + q.ny * side * (half + 1));
      ctx.stroke();
    }
  }
  ctx.lineCap = 'round';
}

function paintStart(ctx, tr) {
  const p = tr.pts[0], half = tr.half;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(Math.atan2(p.ty, p.tx));
  const sq = 10;
  for (let row = 0; row < 3; row++) {
    for (let k = -half; k < half; k += sq) {
      ctx.fillStyle = (Math.floor((k + half) / sq) + row) % 2 ? '#111' : '#fafafa';
      ctx.fillRect(-15 + row * sq, k, sq, Math.min(sq, half - k));
    }
  }
  // gantry over the line
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-4, -half - 60, 22, half * 2 + 120);
  ctx.fillStyle = '#2b2e35'; ctx.fillRect(-10, -half - 64, 20, half * 2 + 128);
  ctx.fillStyle = '#e8e8e8'; ctx.font = 'bold 13px Bahnschrift, Arial, sans-serif'; ctx.textAlign = 'center';
  ctx.save(); ctx.rotate(Math.PI / 2); ctx.fillText('FINISH', 0, 5); ctx.restore();
  // grid boxes behind the line
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
  for (let slot = 0; slot < 4; slot++) {
    const x = -46 - slot * 52, y = slot % 2 === 0 ? -half * 0.38 : half * 0.38;
    ctx.beginPath(); ctx.moveTo(x + 22, y - 14); ctx.lineTo(x + 28, y - 14); ctx.lineTo(x + 28, y + 14); ctx.lineTo(x + 22, y + 14); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = 'bold 12px Bahnschrift, Arial'; ctx.fillText(String(slot + 1), x + 40, y + 4);
  }
  // grandstand on the outside of the main straight
  ctx.translate(-90, -half - 150);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-160, -40, 340, 92);
  ctx.fillStyle = '#3a3f4a'; ctx.fillRect(-170, -50, 340, 90);
  const crowd = ['#e94e3c', '#f7c548', '#3fa7d6', '#f2f2f2', '#7ac74f', '#d16ba5'];
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = crowd[(i * 7 + (i >> 3)) % crowd.length];
    ctx.beginPath(); ctx.arc(-162 + (i % 52) * 6.4, -40 + Math.floor(i / 52) * 15 + (i % 3), 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#d8dde6'; ctx.fillRect(-176, 30, 352, 12);
  ctx.restore();
}

function paintScenery(ctx, tr, r) {
  const kind = tr.def.decor;
  let placed = 0;
  for (let tries = 0; tries < 2600 && placed < 230; tries++) {
    const x = 40 + r() * 2640, y = 40 + r() * 1880;
    if (kind === 'harbor' && (y < 200 || y > 1850)) continue;
    const loc = locate(tr, x, y);
    if (loc.dist < tr.half + 120) continue;
    placed++;
    if (kind === 'forest') tree(ctx, x, y, 20 + r() * 26, r);
    else if (kind === 'desert') { if (r() < 0.45) cactus(ctx, x, y, r); else rock(ctx, x, y, 8 + r() * 18); }
    else { if (r() < 0.75) container(ctx, x, y, r); else bollard(ctx, x, y); }
  }
  if (kind === 'harbor') { crane(ctx, 1220, 640); crane(ctx, 760, 1180); }
}

function tree(ctx, x, y, s, r) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(x + s * 0.35, y + s * 0.4, s, 0, 7); ctx.fill();
  ctx.fillStyle = r() < 0.5 ? '#1f4d24' : '#245a2a'; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
  ctx.fillStyle = '#2f6e33'; ctx.beginPath(); ctx.arc(x - s * 0.25, y - s * 0.25, s * 0.6, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(160,220,120,0.25)'; ctx.beginPath(); ctx.arc(x - s * 0.35, y - s * 0.4, s * 0.25, 0, 7); ctx.fill();
}
function cactus(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(x + 8, y + 8, 16, 7, 0.6, 0, 7); ctx.fill();
  ctx.fillStyle = '#4f7d3a'; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#679b4b'; for (const [dx, dy] of [[-12, -3], [11, 4]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, 5, 0, 7); ctx.fill(); }
  if (r() < 0.4) { ctx.fillStyle = '#e46a8f'; ctx.beginPath(); ctx.arc(x, y - 2, 3, 0, 7); ctx.fill(); }
}
function rock(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(x + 5, y + 5, s, s * 0.7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#a88c66'; ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.72, 0.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#bfa47c'; ctx.beginPath(); ctx.ellipse(x - s * 0.2, y - s * 0.2, s * 0.5, s * 0.35, 0.4, 0, 7); ctx.fill();
}
function container(ctx, x, y, r) {
  const cols = ['#c0392b', '#2e86c1', '#d68910', '#1e8449', '#7d3c98', '#5d6d7e'];
  const col = cols[Math.floor(r() * cols.length)], rot = r() < 0.5 ? 0 : Math.PI / 2;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-28, -10, 64, 28);
  ctx.fillStyle = col; ctx.fillRect(-32, -13, 64, 26);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5;
  for (let i = -28; i < 32; i += 6) { ctx.beginPath(); ctx.moveTo(i, -13); ctx.lineTo(i, 13); ctx.stroke(); }
  ctx.restore();
}
function bollard(ctx, x, y) {
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
  ctx.fillStyle = '#f5b400'; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill();
}
function crane(ctx, x, y) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x - 30, y + 10, 260, 26);
  ctx.fillStyle = '#e67e22'; ctx.fillRect(x - 40, y - 4, 260, 22);
  ctx.strokeStyle = '#8e4a12'; ctx.lineWidth = 2;
  for (let i = 0; i < 260; i += 16) { ctx.beginPath(); ctx.moveTo(x - 40 + i, y - 4); ctx.lineTo(x - 32 + i, y + 18); ctx.stroke(); }
  ctx.fillStyle = '#2c3e50'; ctx.fillRect(x - 50, y - 16, 34, 46);
}
