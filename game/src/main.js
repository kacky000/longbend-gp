// Longbend GP: the loop that ties screens, race simulation, camera, sound and drawing together.
import { TRACKS } from './tracks.js';
import { CAR_ORDER, DRIVERS } from './cars.js';
import { buildTrack } from './track.js';
import { paintTrack } from './paint-track.js';
import { createRace, stepRace, lightsLit, DT } from './race.js';
import { createEffects } from './effects.js';
import { createCamera, followCamera, snapCamera } from './camera.js';
import { renderWorld } from './render-world.js';
import { drawHud } from './hud.js';
import { drawTitle, drawSelect, drawPause, drawResults, selectLayout } from './screens.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const input = createInput(canvas);
const audio = createAudio();
const art = [];

const game = {
  state: 'title', sel: { track: 0, car: 0, row: 0 }, race: null, attract: true,
  cam: createCamera(), fx: createEffects(document), trackArt: null, clock: 0,
  trackCache: TRACKS.map((def) => buildTrack(def)),
};

function trackArt(i) {
  if (!art[i]) art[i] = paintTrack(document, game.trackCache[i]);
  return art[i];
}

function startRace(trackIndex, carIndex, opts = {}) {
  game.fx.clearMarks();
  game.race = createRace({ trackIndex, playerType: CAR_ORDER[carIndex], autopilot: opts.autopilot ?? false });
  if (opts.drifter) game.race.player.driver = { ...DRIVERS[0], drifter: true, pace: 1.03 };
  game.trackArt = trackArt(trackIndex);
  game.attract = false;
  game.state = 'race';
  game.lastLit = -1;
  snapCamera(game.cam, game.race.player);
}

function startAttract(trackIndex) {
  startRace(trackIndex, 0, { autopilot: 'all' });
  game.race.time = 0; game.race.phase = 'running';
  game.attract = true;
  game.state = 'title';
}

function handleMenus() {
  const keys = input.takeKeys(), clicks = input.takeClicks();
  if (keys.length || clicks.length) audio.start();
  const s = game.state, sel = game.sel;
  if (s === 'title') {
    if (keys.includes('Enter') || keys.includes(' ') || clicks.length) game.state = 'select';
    return;
  }
  if (s === 'select') {
    const L = selectLayout(W);
    for (const [x, y] of clicks) {
      const hit = (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
      L.tracks.forEach((r, i) => { if (hit(r)) { sel.track = i; sel.row = 0; } });
      L.cars.forEach((r, i) => { if (hit(r)) { sel.car = i; sel.row = 1; } });
      if (hit(L.go)) startRace(sel.track, sel.car);
    }
    for (const k of keys) {
      if (k === 'ArrowUp') sel.row = Math.max(0, sel.row - 1);
      else if (k === 'ArrowDown' || k === 'Tab') sel.row = Math.min(2, sel.row + 1);
      else if (k === 'ArrowLeft' || k === 'ArrowRight') {
        const d = k === 'ArrowLeft' ? -1 : 1;
        if (sel.row === 0) sel.track = (sel.track + d + 3) % 3;
        if (sel.row === 1) sel.car = (sel.car + d + 3) % 3;
      } else if (k === 'Enter') startRace(sel.track, sel.car);
      else if (k === 'Escape') startAttract(1);
    }
    return;
  }
  if (s === 'race') {
    for (const k of keys) {
      if (k === 'Escape') game.state = 'paused';
      if (k === 'r' || k === 'R') startRace(game.race.trackIndex, sel.car);
    }
  } else if (s === 'paused') {
    for (const k of keys) {
      if (k === 'Escape') game.state = 'race';
      if (k === 'r' || k === 'R') startRace(game.race.trackIndex, sel.car);
      if (k === 'm' || k === 'M') { startAttract(1); game.state = 'select'; }
    }
  } else if (s === 'results') {
    for (const k of keys) {
      if (k === 'Enter' || k === 'r' || k === 'R') startRace(game.race.trackIndex, sel.car);
      if (k === 'm' || k === 'M' || k === 'Escape') { startAttract(1); game.state = 'select'; }
    }
  }
}

let acc = 0, last = 0;
function frame(now) {
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
  last = now;
  game.clock += dt;
  handleMenus();
  const race = game.race;
  const live = game.state === 'race' || game.state === 'results' || game.attract;
  if (live) {
    acc += dt;
    while (acc >= DT) {
      stepRace(race, input.drive(DT), game.fx);
      acc -= DT;
    }
    game.fx.update(dt);
    followCamera(game.cam, game.attract ? race.cars[0] : race.player, dt);
    const lit = lightsLit(race);
    if (!game.attract && lit !== game.lastLit) { if (lit > 0 && lit < 4) audio.beep(440); if (lit === 4) audio.beep(880, 0.4); game.lastLit = lit; }
    if (game.state === 'race' && race.phase === 'finished') game.state = 'results';
  }
  audio.update(race.player, game.state === 'race' && !game.attract);
  draw();
  requestAnimationFrame(frame);
}

function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  renderWorld(ctx, game, W, H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (game.state === 'title') drawTitle(ctx, game, W, H);
  else if (game.state === 'select') drawSelect(ctx, game, W, H);
  else {
    drawHud(ctx, game, W, H);
    if (game.state === 'paused') drawPause(ctx, W, H);
    if (game.state === 'results') drawResults(ctx, game, W, H);
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  document.body.classList.add('shot');
  stageShot(shot, game, { startRace, startAttract });
  draw();
  document.title = 'shot-ready';
} else {
  startAttract(1);
  requestAnimationFrame(frame);
}
