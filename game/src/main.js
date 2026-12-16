// Salt & Pine entry point: wires the canvas, the rules, the renderer and the
// input together, and handles the ?shot= / ?selftest=1 staging modes used
// for screenshots and verification.

import { BEST_KEY, VIEW } from './config.js';
import { playHint, playHit, playMiss, playSceneClear, playWin } from './audio.js';
import { attachInput } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { SCREEN_WIN, createWorld, runSelftest } from './world.js';

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') ?? '7', 10) || 7;

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function readBest() {
  try {
    const value = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '', 10);
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function recordBest(ms) {
  try {
    const best = readBest();
    if (best === null || ms < best) window.localStorage.setItem(BEST_KEY, String(ms));
  } catch {
    // Storage may be unavailable (private mode); the game plays on without it.
  }
}

const world = createWorld(seed);
let bestMs = readBest();

function announce() {
  status.textContent =
    `${world.scene.title}: ${world.foundCount} of ${world.scene.diffs.length} differences found, ` +
    `${world.remaining} remaining, ${world.misses} misses.`;
}

function handleWin() {
  recordBest(world.totalTimeMs);
  bestMs = readBest();
  if (!world.muted) playWin();
  announce();
}

attachInput(canvas, world, {
  onButton(id) {
    if (id === 'hint' && world.useHint() && !world.muted) playHint();
    else if (id === 'restart') world.restartScene();
    else if (id === 'mute') world.toggleMute();
    announce();
  },
  onAdvance() {
    world.advance();
    announce();
  },
  onHit() {
    if (!world.muted) playHit();
    announce();
  },
  onMiss() {
    if (!world.muted) playMiss();
    announce();
  },
  onSceneClear() {
    if (!world.muted) playSceneClear();
    announce();
  },
  onWin: handleWin,
});

// Staging modes freeze on one deterministic frame instead of running the loop.
if (params.has('selftest')) {
  const result = runSelftest(seed);
  world.adopt(result.world);
  world.hideBest = true;
  status.textContent = result.line;
  document.title = result.line;
  window.__SELFTEST__ = result.line;
  draw(ctx, world, null, 0);
} else if (params.has('shot')) {
  const stagedBest = stageShot(params.get('shot'), world);
  announce();
  draw(ctx, world, stagedBest, 0);
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(100, now - last);
    last = now;
    world.tick(dt);
    draw(ctx, world, bestMs, now);
    requestAnimationFrame(frame);
  };
  announce();
  requestAnimationFrame(frame);
}

void SCREEN_WIN;
