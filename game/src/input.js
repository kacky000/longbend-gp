// Keyboard state turned into smooth driving controls, plus mouse clicks in canvas pixels.
export function createInput(canvas) {
  const down = new Set();
  const pressed = [];
  const clicks = [];
  let steer = 0;
  addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (!down.has(e.key)) pressed.push(e.key);
    down.add(e.key);
  });
  addEventListener('keyup', (e) => down.delete(e.key));
  addEventListener('blur', () => down.clear());
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    clicks.push([(e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height]);
  });
  const any = (...k) => k.some((x) => down.has(x));
  return {
    drive(dt) {
      const target = (any('ArrowRight', 'd', 'D') ? 1 : 0) - (any('ArrowLeft', 'a', 'A') ? 1 : 0);
      const rate = target === 0 ? 8 : 5;
      steer += Math.max(-rate * dt, Math.min(rate * dt, target - steer));
      return { thr: any('ArrowUp', 'w', 'W') ? 1 : 0, brk: any('ArrowDown', 's', 'S') ? 1 : 0, steer, hb: any(' ') };
    },
    takeKeys() { return pressed.splice(0); },
    takeClicks() { return clicks.splice(0); },
  };
}
