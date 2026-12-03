// The circuit outline in a corner with every car as a dot, plus a mini shape for menu cards.
export function trackShape(ctx, tr, x, y, w, h, lineWidth, color) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of tr.pts) { minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); }
  const sc = Math.min(w / (maxX - minX), h / (maxY - minY));
  const ox = x + (w - (maxX - minX) * sc) / 2 - minX * sc, oy = y + (h - (maxY - minY) * sc) / 2 - minY * sc;
  ctx.strokeStyle = color; ctx.lineWidth = lineWidth; ctx.lineJoin = 'round';
  ctx.beginPath();
  tr.pts.forEach((p, i) => (i ? ctx.lineTo(p.x * sc + ox, p.y * sc + oy) : ctx.moveTo(p.x * sc + ox, p.y * sc + oy)));
  ctx.closePath(); ctx.stroke();
  const s = tr.pts[0];
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(s.x * sc + ox - s.nx * 8, s.y * sc + oy - s.ny * 8); ctx.lineTo(s.x * sc + ox + s.nx * 8, s.y * sc + oy + s.ny * 8); ctx.stroke();
  return (px, py) => [px * sc + ox, py * sc + oy];
}

export function drawMinimap(ctx, race, x, y, w, h) {
  ctx.fillStyle = 'rgba(8,10,16,0.62)';
  ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
  const map = trackShape(ctx, race.track, x, y, w, h, 6, 'rgba(255,255,255,0.32)');
  for (const car of [...race.cars].sort((a) => (a.isPlayer ? 1 : -1))) {
    const [mx, my] = map(car.x, car.y);
    ctx.fillStyle = '#0b0d12'; ctx.beginPath(); ctx.arc(mx, my, car.isPlayer ? 7 : 5.5, 0, 7); ctx.fill();
    ctx.fillStyle = car.color; ctx.beginPath(); ctx.arc(mx, my, car.isPlayer ? 5 : 4, 0, 7); ctx.fill();
  }
}
