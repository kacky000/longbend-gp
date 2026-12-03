// Top-down car bodies. Each type has its own silhouette so the field reads at a glance.
function wheels(ctx, car, len, wid, out) {
  ctx.fillStyle = '#121316';
  const steer = car.steerVis * 0.45;
  for (const [x, y, front] of [[len * 0.3, -wid / 2 - out, 1], [len * 0.3, wid / 2 + out, 1], [-len * 0.32, -wid / 2 - out, 0], [-len * 0.32, wid / 2 + out, 0]]) {
    ctx.save(); ctx.translate(x, y); if (front) ctx.rotate(steer);
    ctx.fillRect(-5, -3, 10, 6); ctx.restore();
  }
}

function needle(ctx, car) {
  wheels(ctx, car, 34, 12, 2);
  ctx.fillStyle = car.color;
  ctx.beginPath();
  ctx.moveTo(24, 0); ctx.lineTo(10, -6); ctx.lineTo(-12, -8); ctx.lineTo(-17, -6); ctx.lineTo(-17, 6); ctx.lineTo(-12, 8); ctx.lineTo(10, 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = car.trim; ctx.fillRect(-22, -11, 5, 22); // rear wing
  ctx.fillRect(16, -9, 3, 18); // front wing
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(-2, 0, 6, 4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-2, 0, 2.6, 0, 7); ctx.fill();
}

function brick(ctx, car) {
  wheels(ctx, car, 34, 18, -1);
  ctx.fillStyle = car.color;
  roundRect(ctx, -18, -11, 37, 22, 4); ctx.fill();
  ctx.fillStyle = car.trim; roundRect(ctx, -9, -8, 16, 16, 2); ctx.fill();
  ctx.fillStyle = 'rgba(180,220,255,0.75)'; ctx.fillRect(7, -8, 4, 16); // windscreen
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(-18, -2, 37, 4); // centre stripe
}

function buggy(ctx, car) {
  wheels(ctx, car, 30, 14, 4);
  ctx.fillStyle = car.color;
  ctx.beginPath(); ctx.ellipse(0, 0, 15, 9, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = car.trim; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(6, -8); ctx.lineTo(6, 8); ctx.lineTo(-8, 8); ctx.closePath(); ctx.stroke(); // roll cage
  ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(6, 8); ctx.moveTo(-8, 8); ctx.lineTo(6, -8); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-1, 0, 3, 0, 7); ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}

export function drawCar(ctx, car, scale = 1) {
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.h);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath(); ctx.ellipse(4, 5, 21, 12, 0, 0, 7); ctx.fill();
  if (car.spec.shape === 'needle') needle(ctx, car);
  else if (car.spec.shape === 'brick') brick(ctx, car);
  else buggy(ctx, car);
  // brake lights
  ctx.fillStyle = car.braking ? '#ff2a2a' : 'rgba(120,20,20,0.9)';
  const back = car.spec.shape === 'needle' ? -17 : car.spec.shape === 'brick' ? -18 : -15;
  ctx.fillRect(back - 1, -6, 2, 3); ctx.fillRect(back - 1, 3, 2, 3);
  if (car.braking) { ctx.fillStyle = 'rgba(255,40,40,0.25)'; ctx.beginPath(); ctx.arc(back - 4, 0, 10, 0, 7); ctx.fill(); }
  ctx.restore();
}

// A larger, standalone silhouette for menus.
export function drawCarIcon(ctx, type, color, trim, x, y, scale) {
  const fake = { x, y, h: -Math.PI / 2, spec: { shape: type.shape }, color, trim, steerVis: 0, braking: false };
  drawCar(ctx, fake, scale);
}
