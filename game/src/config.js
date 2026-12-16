// Salt & Pine — shared layout and tuning constants.
// The logical canvas is 1280x800. Two picture panels sit side by side under a
// slim HUD; every scene is drawn in panel-local coordinates (600x664) and then
// stamped into the left and right panel, so a difference has one coordinate
// pair that is valid on both sides.

export const VIEW = { width: 1280, height: 800 };

export const PANEL = {
  width: 600,
  height: 664,
  top: 112,
  leftX: 24,
  rightX: 656,
};

export const HUD = { height: 96 };

// Clickable HUD buttons, in canvas coordinates. input.js hit-tests these
// before it treats a click as a guess inside a panel.
export const BUTTONS = [
  { id: 'hint', x: 992, y: 52, w: 84, h: 34, label: 'Hint (H)' },
  { id: 'restart', x: 1084, y: 52, w: 90, h: 34, label: 'Restart (R)' },
  { id: 'mute', x: 1182, y: 52, w: 74, h: 34, label: 'Mute (M)' },
];

export const HINTS_PER_SCENE = 3;
export const MISS_PENALTY_MS = 5000;
export const HINT_RING_RADIUS = 70;
export const HINT_LIFE_MS = 2500;

export const COLOURS = {
  backdrop: '#0e1f1c',
  hudBand: '#122a26',
  cream: '#f4ead2',
  muted: '#a8b8a4',
  gold: '#f2c14e',
  goldDeep: '#c98f1d',
  pine: '#2e6b57',
  salt: '#eef3ec',
  danger: '#e4572e',
};

export const FONT = '"Avenir Next", "Segoe UI", system-ui, -apple-system, sans-serif';
export const SERIF = 'Georgia, "Times New Roman", serif';

export const BEST_KEY = 'salt-and-pine.best-ms';
