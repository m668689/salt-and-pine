// Salt & Pine game rules, free of any DOM or canvas code so the exact same
// logic runs in the browser, in the Node test and in the ?selftest=1 replay.
//
// Screens: 'title' -> 'play' -> 'between' (scene cleared) -> 'play' ... -> 'win'.
// A click is given in panel-local coordinates; which panel was clicked does
// not matter, because both panels share one coordinate system.

import { HINTS_PER_SCENE, HINT_LIFE_MS, HINT_RING_RADIUS, MISS_PENALTY_MS } from './config.js';
import { streamRng } from './random.js';
import { SCENES, TOTAL_DIFFS } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BETWEEN = 'between';
export const SCREEN_WIN = 'win';

export function createWorld(seed = 7) {
  const world = {
    seed,
    screen: SCREEN_TITLE,
    sceneIndex: 0,
    found: SCENES[0].diffs.map(() => false),
    hintsLeft: HINTS_PER_SCENE,
    hintsUsed: 0,
    hits: 0,
    misses: 0,
    sceneTimeMs: 0,
    sceneTimesMs: [],
    hint: null, // { x, y, radius, lifeMs } — a ring offset from a real difference
    lastMiss: null, // { x, y, lifeMs }
    shakeMs: 0,
    muted: false,
    hideBest: false,
    rng: streamRng(seed, 'hints'),

    get scene() {
      return SCENES[this.sceneIndex];
    },
    get foundCount() {
      return this.found.filter(Boolean).length;
    },
    get remaining() {
      return this.scene.diffs.length - this.foundCount;
    },
    get totalTimeMs() {
      const done = this.sceneTimesMs.reduce((sum, ms) => sum + ms, 0);
      return this.screen === SCREEN_WIN ? done : done + this.sceneTimeMs;
    },
    get accuracy() {
      const clicks = this.hits + this.misses;
      return clicks === 0 ? 100 : Math.round((this.hits / clicks) * 100);
    },

    start() {
      this.screen = SCREEN_PLAY;
      this.sceneIndex = 0;
      this.found = SCENES[0].diffs.map(() => false);
      this.hintsLeft = HINTS_PER_SCENE;
      this.hintsUsed = 0;
      this.hits = 0;
      this.misses = 0;
      this.sceneTimeMs = 0;
      this.sceneTimesMs = [];
      this.hint = null;
      this.lastMiss = null;
      this.shakeMs = 0;
      this.rng = streamRng(this.seed, 'hints');
    },

    /** Advance the clocks. Only the play screen runs the timer. */
    tick(dtMs) {
      if (this.screen !== SCREEN_PLAY) return;
      this.sceneTimeMs += dtMs;
      if (this.hint) {
        this.hint.lifeMs -= dtMs;
        if (this.hint.lifeMs <= 0) this.hint = null;
      }
      if (this.lastMiss) {
        this.lastMiss.lifeMs -= dtMs;
        if (this.lastMiss.lifeMs <= 0) this.lastMiss = null;
      }
      if (this.shakeMs > 0) this.shakeMs = Math.max(0, this.shakeMs - dtMs);
    },

    /**
     * A guess at panel-local (x, y). Returns 'hit', 'miss' or 'ignored'.
     * Clicking an already-found difference counts as a miss, and every miss
     * adds five seconds to the scene clock.
     */
    click(x, y) {
      if (this.screen === SCREEN_TITLE || this.screen === SCREEN_BETWEEN) {
        this.advance();
        return 'ignored';
      }
      if (this.screen !== SCREEN_PLAY) return 'ignored';
      const radius = this.scene.hitRadius;
      for (let i = 0; i < this.scene.diffs.length; i += 1) {
        const diff = this.scene.diffs[i];
        // The centre plus any extra points along a large-span difference:
        // a click anywhere on the changed body itself is a hit.
        const points = diff.points ? [[diff.x, diff.y], ...diff.points] : [[diff.x, diff.y]];
        if (points.some(([px, py]) => Math.hypot(x - px, y - py) <= radius)) {
          if (this.found[i]) return this.registerMiss(x, y);
          this.found[i] = true;
          this.hits += 1;
          if (this.hint && this.hint.diffIndex === i) this.hint = null;
          if (this.remaining === 0) this.completeScene();
          return 'hit';
        }
      }
      return this.registerMiss(x, y);
    },

    registerMiss(x, y) {
      this.misses += 1;
      this.sceneTimeMs += MISS_PENALTY_MS;
      this.lastMiss = { x, y, lifeMs: 900 };
      this.shakeMs = 260;
      return 'miss';
    },

    completeScene() {
      this.sceneTimesMs.push(this.sceneTimeMs);
      this.hint = null;
      this.screen = this.sceneIndex === SCENES.length - 1 ? SCREEN_WIN : SCREEN_BETWEEN;
    },

    /** Title -> first scene; between -> next scene; win -> a fresh game. */
    advance() {
      if (this.screen === SCREEN_TITLE || this.screen === SCREEN_WIN) {
        this.start();
        return;
      }
      if (this.screen !== SCREEN_BETWEEN) return;
      this.sceneIndex += 1;
      this.found = this.scene.diffs.map(() => false);
      this.hintsLeft = HINTS_PER_SCENE;
      this.sceneTimeMs = 0;
      this.hint = null;
      this.lastMiss = null;
      this.screen = SCREEN_PLAY;
    },

    /**
     * Spend a hint: a large ring pulses near one unfound difference, offset
     * from it so the player still has to look. Three per scene, and
     * restarting the scene does not refill them.
     */
    useHint() {
      if (this.screen !== SCREEN_PLAY || this.hintsLeft <= 0) return false;
      const open = [];
      for (let i = 0; i < this.found.length; i += 1) if (!this.found[i]) open.push(i);
      if (open.length === 0) return false;
      const diffIndex = open[Math.floor(this.rng() * open.length)];
      const diff = this.scene.diffs[diffIndex];
      const angle = this.rng() * Math.PI * 2;
      const offset = 18 + this.rng() * 14; // 18-32 px from the difference
      this.hintsLeft -= 1;
      this.hintsUsed += 1;
      this.hint = {
        diffIndex,
        x: diff.x + Math.cos(angle) * offset,
        y: diff.y + Math.sin(angle) * offset,
        offset,
        radius: HINT_RING_RADIUS,
        lifeMs: HINT_LIFE_MS,
      };
      return true;
    },

    /** Restart the current scene. Hints already spent stay spent. */
    restartScene() {
      if (this.screen !== SCREEN_PLAY) return;
      this.hits -= this.foundCount;
      this.found = this.scene.diffs.map(() => false);
      this.sceneTimeMs = 0;
      this.hint = null;
      this.lastMiss = null;
      this.shakeMs = 0;
    },

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    },

    /** Take over another world's state (used to stage the finished selftest). */
    adopt(other) {
      for (const key of Object.keys(other)) {
        const descriptor = Object.getOwnPropertyDescriptor(other, key);
        if (descriptor && 'value' in descriptor) this[key] = other[key];
      }
      return this;
    },
  };
  return world;
}

/**
 * The deterministic self-play used by ?selftest=1 and the Node test: one
 * deliberate miss per scene, then every difference clicked in order, with
 * realistic scene times (84 s / 107 s / 125 s, the miss penalty included).
 * Returns the summary line both environments must agree on.
 */
export function runSelftest(seed = 7) {
  const world = createWorld(seed);
  const sceneDurations = [84000, 107000, 125000];
  world.start();
  for (let s = 0; s < SCENES.length; s += 1) {
    // A corner far from every planted difference: a guaranteed miss.
    world.click(8, 656);
    world.tick(sceneDurations[s] - MISS_PENALTY_MS);
    for (const diff of SCENES[s].diffs) world.click(diff.x, diff.y);
    if (world.screen === SCREEN_BETWEEN) world.advance();
  }
  const found = world.hits;
  const pass = world.screen === SCREEN_WIN && found === TOTAL_DIFFS;
  return {
    world,
    pass,
    line:
      `SELFTEST ${pass ? 'PASS' : 'FAIL'} scenes=${world.sceneTimesMs.length}/${SCENES.length} ` +
      `found=${found}/${TOTAL_DIFFS} misses=${world.misses} acc=${world.accuracy}% ` +
      `total=${world.totalTimeMs} sceneTimes=${world.sceneTimesMs.join(',')}`,
  };
}

export function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
