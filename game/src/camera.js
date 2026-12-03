// A chase camera that looks ahead of the car and pulls back as the speed climbs.
import { lerp, clamp } from './util.js';

export function createCamera() {
  return { x: 0, y: 0, z: 1.15, shake: 0 };
}

export function snapCamera(cam, car) {
  cam.x = car.x + car.vx * 0.35;
  cam.y = car.y + car.vy * 0.35;
  cam.z = targetZoom(car);
}

function targetZoom(car) {
  return 1.42 - 0.32 * clamp(car.speed / car.spec.top, 0, 1);
}

export function followCamera(cam, car, dt) {
  const k = Math.min(1, dt * 4);
  cam.x = lerp(cam.x, car.x + car.vx * 0.35, k);
  cam.y = lerp(cam.y, car.y + car.vy * 0.35, k);
  cam.z = lerp(cam.z, targetZoom(car), Math.min(1, dt * 1.5));
  cam.shake = Math.max(0, cam.shake - dt * 3);
  if (car.scrape > 0.2) cam.shake = Math.min(1, cam.shake + 0.08);
}

export function applyCamera(ctx, cam, W, H) {
  const sx = cam.shake ? (Math.sin(performance.now() * 0.09) * 3 * cam.shake) : 0;
  ctx.setTransform(cam.z, 0, 0, cam.z, W / 2 - cam.x * cam.z + sx, H / 2 - cam.y * cam.z);
}
