// Track geometry: a Catmull-Rom spline resampled every few pixels, with tangents, normals,
// signed curvature and a racing line, plus a fast "where am I on the track" query.
import { clamp } from './util.js';

const STEP = 8;

function cr(a, b, c, d, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
}

function smooth(values, radius) {
  const n = values.length, out = new Array(n);
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let o = -radius; o <= radius; o++) sum += values[(i + o + n) % n];
    out[i] = sum / (radius * 2 + 1);
  }
  return out;
}

export function buildTrack(def) {
  const P = def.points, n = P.length, dense = [];
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    for (let j = 0; j < 48; j++) {
      const t = j / 48;
      dense.push([cr(p0[0], p1[0], p2[0], p3[0], t), cr(p0[1], p1[1], p2[1], p3[1], t)]);
    }
  }
  const cum = [0];
  for (let i = 1; i <= dense.length; i++) {
    const a = dense[i - 1], b = dense[i % dense.length];
    cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = cum[dense.length];
  const count = Math.round(total / STEP);
  const step = total / count;
  const pts = [];
  let j = 0;
  for (let i = 0; i < count; i++) {
    const s = i * step;
    while (cum[j + 1] < s) j++;
    const a = dense[j], b = dense[(j + 1) % dense.length];
    const f = (s - cum[j]) / (cum[j + 1] - cum[j] || 1);
    pts.push({ x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, s });
  }
  for (let i = 0; i < count; i++) {
    const a = pts[(i - 1 + count) % count], b = pts[(i + 1) % count], p = pts[i];
    const tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
    p.tx = tx / l; p.ty = ty / l; p.nx = -p.ty; p.ny = p.tx;
  }
  const k = pts.map((p, i) => {
    const a = pts[(i - 1 + count) % count], b = pts[(i + 1) % count];
    return Math.atan2(a.tx * b.ty - a.ty * b.tx, a.tx * b.tx + a.ty * b.ty) / (2 * step);
  });
  const ks = smooth(k, 4);
  const kWide = smooth(k, 26);
  const half = def.width / 2;
  const line = smooth(kWide.map((v) => Math.sign(v) * half * 0.58 * clamp(Math.abs(v) * 260, 0, 1)), 10);
  pts.forEach((p, i) => { p.k = k[i]; p.ks = ks[i]; p.line = line[i]; });
  const corners = countCorners(ks);
  return { def, pts, L: total, step, n: count, half, corners };
}

function countCorners(ks) {
  let corners = 0, inCorner = false;
  for (const v of ks) {
    const hot = Math.abs(v) > 1 / 320;
    if (hot && !inCorner) corners++;
    inCorner = hot;
  }
  return corners;
}

// Nearest centre-line sample; a hint keeps the search local so crossing sections never confuse it.
export function locate(tr, x, y, hint = -1) {
  const P = tr.pts, n = tr.n;
  let best = 0, bd = Infinity;
  if (hint < 0) {
    for (let i = 0; i < n; i++) {
      const dx = x - P[i].x, dy = y - P[i].y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    }
  } else {
    for (let o = -40; o <= 40; o++) {
      const i = (hint + o + n) % n;
      const dx = x - P[i].x, dy = y - P[i].y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    }
  }
  const p = P[best], dx = x - p.x, dy = y - p.y;
  return { i: best, d: dx * p.nx + dy * p.ny, s: (p.s + dx * p.tx + dy * p.ty + tr.L) % tr.L, dist: Math.sqrt(bd) };
}

export function pointAt(tr, s, offset = 0) {
  const i = ((Math.round(s / tr.step) % tr.n) + tr.n) % tr.n;
  const p = tr.pts[i];
  return { x: p.x + p.nx * offset, y: p.y + p.ny * offset, h: Math.atan2(p.ty, p.tx), i };
}
