// Mouse and keyboard input. The canvas is letterboxed by CSS, so a click is
// mapped through getBoundingClientRect into the fixed 1280x800 logical
// space, then into panel-local coordinates for the rules in world.js.

import { BUTTONS, PANEL, VIEW } from './config.js';
import { SCREEN_BETWEEN, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

export function attachInput(canvas, world, hooks) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toLogical(event);
    for (const button of BUTTONS) {
      if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) {
        hooks.onButton(button.id);
        return;
      }
    }
    if (world.screen !== SCREEN_PLAY) {
      hooks.onAdvance();
      return;
    }
    const panelX = x >= PANEL.leftX && x < PANEL.leftX + PANEL.width
      ? PANEL.leftX
      : x >= PANEL.rightX && x < PANEL.rightX + PANEL.width
        ? PANEL.rightX
        : null;
    if (panelX === null || y < PANEL.top || y >= PANEL.top + PANEL.height) return;
    const before = world.screen;
    const result = world.click(x - panelX, y - PANEL.top);
    if (result === 'hit') {
      if (world.screen === SCREEN_WIN) hooks.onWin();
      else if (world.screen === SCREEN_BETWEEN) hooks.onSceneClear();
      else hooks.onHit();
    } else if (result === 'miss') {
      hooks.onMiss();
    }
    void before;
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'h') hooks.onButton('hint');
    else if (key === 'r') hooks.onButton('restart');
    else if (key === 'm') hooks.onButton('mute');
    else if (key === 'enter' || key === ' ') {
      if (world.screen === SCREEN_TITLE || world.screen === SCREEN_BETWEEN || world.screen === SCREEN_WIN) {
        event.preventDefault();
        hooks.onAdvance();
      }
    }
  });
}
