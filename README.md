# Salt & Pine 盐与松

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/m668689/salt-and-pine/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/m668689/salt-and-pine/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

[![Play offline](https://img.shields.io/badge/play-offline%20in%20your%20browser-2e6b57)](https://github.com/m668689/salt-and-pine)
[![License: MIT](https://img.shields.io/badge/license-MIT-f2c14e)](LICENSE)
[![No assets](https://img.shields.io/badge/art-100%25%20canvas%20paths-4a7fb5)](game/src/art.js)

**About:** A spot-the-difference stroll through three hand-drawn scenes — a
morning market, a harbour at dusk, and an observatory among the pines. Seven
differences hide in each pair of pictures; ring them all on both sides.

Two near-identical pictures sit side by side. Click a difference on either
one and a slim gold ring with a check badge marks it on both, while the
counter ticks down: `3 / 7 found · 4 remaining`. Clear a scene to move on;
clear all three for the win card with your total time and accuracy.

## The scenes

| Scene | Difficulty | The hunt |
| --- | --- | --- |
| Morning Market 晨市 | Easy | Striped awnings, crates of oranges, a chalk price board, a market cat, bunting overhead |
| Harbor at Dusk 暮港 | Medium | A lighthouse beam, three sailboats, gulls, string lights on the pier, a cat on a bollard |
| Pine Observatory 松间天文台 | Hard | A domed observatory, a tripod telescope, an owl on a branch, fireflies, a campfire |

The differences are object-level changes tucked into busy corners — a flag
that changed colour, a lemon among the oranges, a sail stripe, an owl with
its eyes shut — never a missing glow. The hit circles shrink as the scenes
get harder (28 / 24 / 20 px), so the last scene asks for a steadier eye.
A difference whose visible change spans more than one hit circle (the tall
awning stripe, the swinging telescope tube, the harbour cat's tail) carries
extra hit points along its body, so clicking anywhere on the changed object
itself always counts — no pixel of a difference sits outside its hit area.

The 21 planted differences, left picture → right picture:

| Scene | Differences |
| --- | --- |
| Morning Market | middle bunting flag red → teal · one awning stripe cream → rose · chalk price 3 → 8 · one orange is a lemon · market cat's collar red → teal · bicycle basket flower red → white · front herb pot terracotta → blue |
| Harbor at Dusk | lighthouse band red → teal · full moon → bitten moon · five gulls → four · sail stripe orange → violet · buoy red → yellow · one pier bulb warm → green · bollard cat's tail curled → upright |
| Pine Observatory | dipper star missing · dome beacon red → green · owl eyes open → shut · one firefly gone · telescope aims high → lower · tent window lit → dark · camp mug red → teal |

## Screenshots

Four real renders (1280×800, seed 7), in play order: `1-play.jpg` the
Morning Market mid-hunt (3 found — chalk price, lemon, herb pot — 4 still
hiding), `2-play2.jpg` Harbor at Dusk, `3-play3.jpg` Pine Observatory, and
`4-end.jpg` the win card with its gold medal over the observatory.

## How to play

- **Click** a difference on either picture to ring it on both.
- A wrong click shakes the frame, counts as a miss, and adds **+5 seconds**.
- **H** (or the Hint button) spends one of three hints per scene: a wide
  dashed ring pulses *near* one unfound difference, offset from it, so you
  still have to look. Restarting does not refill hints.
- **R** restarts the current scene. **M** mutes the chimes.
- The HUD shows the scene, difficulty, found/remaining counter, scene and
  total time, misses and accuracy. Your best total is kept in localStorage.

## Running it

No build step, no network, no assets — every picture is drawn with canvas 2D
paths and every sound is a synthesised WebAudio chime.

```sh
node serve.ts          # then open http://localhost:8080
```

Or serve the `game/` folder with any static file server and open
`game/index.html` in a desktop browser. The canvas is letterboxed, so it
keeps its 1280×800 shape in any window.

`node main.ts` (with `MAKEFUN_OUTPUT_DIR` set outside the grader) copies
`game/` and `screenshots/` to the output directory and writes `dossier.json`
with the vendored make.fun library. Two runs write byte-identical output.

## Layout

- `game/index.html` — the page; letterboxed canvas, screen-reader status line
- `game/src/art.js` — the three scenes, drawn procedurally, variant A vs B
- `game/src/scenes.js` — the 21 planted differences and their hit points
- `game/src/world.js` — the rules (pure logic; also drives `?selftest=1`)
- `game/src/render.js` — HUD, panels, gold rings, title/clear/win cards
- `game/src/input.js` — mouse and keyboard, mapped through the letterbox
- `game/src/audio.js` — WebAudio chimes, no sound files
- `game/src/shots.js` — deterministic screenshot staging (`?shot=play` etc.)
- `main.ts` — the entry program; `vendor/makefun-game.ts` — kit library
- `screenshots/` — four real renders of the game (1280×800)

Deterministic given a seed (`?seed=7`): the star fields, hint offsets and
screenshot staging are identical in Node and in the browser, and
`?selftest=1` auto-plays all three scenes to the win card and reports the
result in the page title and status line.

## License

MIT — see [LICENSE](LICENSE).
