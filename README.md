# Longbend GP

[![Make the best racing game](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/c/best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/kacky000/longbend-gp/rank.svg)](https://make.fun/c/best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/kacky000/longbend-gp/reward.svg)](https://make.fun/c/best-racing-game-20261202-2000)

A top-down racing game for the desktop browser: three original circuits, three cars with their own
silhouettes and handling, three rival drivers who brake for corners and fight for position, start lights,
lap counter, lap times, a speedometer, a minimap and a chequered finish.

![cover](screenshots/01-cover.jpg)

## Play

Serve `game/` with any static server and open `index.html` (for example `npx serve game`).
No build step and no network requests.

| Key | Action |
| --- | --- |
| ↑ / W | throttle |
| ↓ / S | brake, then reverse |
| ← → / A D | steer |
| Space | handbrake (kick the tail out into a drift) |
| Esc | pause |
| R | restart |

## Circuits and cars

- **Saltpan Loop**: long straights and a hairpin on a dry lake.
- **Fernhollow**: fourteen corners through a pine forest.
- **Harbor Hook**: night on the docks, a fast hook and a chicane between containers.
- **Kestrel**: top speed, twitchy. **Brickhound**: sticky and heavy. **Pipit**: light, quick off corners, drifts.

## Source

| File | Job |
| --- | --- |
| `game/src/tracks.js` | circuit shapes and colour themes |
| `game/src/track.js` | spline geometry, curvature, racing line, position on track |
| `game/src/cars.js` | car types and drivers |
| `game/src/physics.js` | handling, grip and drift, grass, walls, car contact |
| `game/src/ai.js` | rival drivers |
| `game/src/race.js` | grid, start lights, laps, standings, finish |
| `game/src/paint-track.js` | bakes tarmac, kerbs, barriers, grandstand and scenery |
| `game/src/effects.js` | tyre marks, sparks, smoke, dust |
| `game/src/render-world.js`, `draw-car.js`, `camera.js` | drawing the world and the cars |
| `game/src/hud.js`, `minimap.js`, `screens.js` | overlay, menus and results |
| `game/src/input.js`, `audio.js`, `main.js` | keyboard and mouse, synthesised sound, the loop |
| `game/src/shots.js` | screenshot scenes played from the real race code |

`tools/sim.mjs` races every car on every circuit headless; `tools/shoot.sh` takes the screenshots.

MIT licensed.
