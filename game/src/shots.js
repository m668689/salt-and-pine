// Screenshot staging behind ?shot=play|play2|play3|end|start. Each shot
// drives the real rules — scripted clicks on real differences, a real miss,
// the real clock — so every frame is a state a player could actually reach,
// and the same seed always stages the same frame.

import { SCENES } from './scenes.js';
import { SCREEN_BETWEEN, runSelftest } from './world.js';

function clickDiffs(world, indexes) {
  for (const i of indexes) {
    const diff = world.scene.diffs[i];
    world.click(diff.x, diff.y);
  }
}

function clearScene(world, durationMs) {
  world.click(8, 656); // one honest miss, +5 s included in the duration
  world.tick(durationMs - 5000);
  clickDiffs(world, world.scene.diffs.map((_, i) => i));
  if (world.screen === SCREEN_BETWEEN) world.advance();
}

/**
 * Stage `name` on a fresh world. Returns the best-time value to display
 * (null hides the line, so a staged win never shows a stale record).
 */
export function stageShot(name, world) {
  if (name === 'end') {
    const { world: finished } = runSelftest(world.seed);
    world.adopt(finished);
    world.hideBest = true;
    return null;
  }
  world.start();
  if (name === 'start') {
    world.screen = 'title';
    return null;
  }
  if (name === 'play2') {
    clearScene(world, 84000);
    world.tick(42000);
    clickDiffs(world, [0, 3]); // lighthouse band, sail stripe
    world.click(596, 30); // one miss on the way, its cross faded by shot time
    world.tick(1000);
    return null;
  }
  if (name === 'play3') {
    clearScene(world, 84000);
    clearScene(world, 107000);
    world.tick(67000);
    clickDiffs(world, [2, 4, 5]); // owl eyes, telescope angle, tent window
    world.click(596, 30);
    world.tick(1000);
    return null;
  }
  // 'play' (the cover): Morning Market, three rung, four still hiding.
  // The rung three are the chalk price, the lemon and the herb pot, so the
  // rose awning stripe, the bunting flag, the cat collar and the bicycle
  // flower are still there for a viewer to spot at a glance.
  world.tick(46000);
  clickDiffs(world, [2, 3, 6]); // chalk price, lemon, herb pot
  world.click(596, 30);
  world.tick(1000);
  return null;
}

export const SHOT_NAMES = ['play', 'play2', 'play3', 'end', 'start'];
void SCENES;
