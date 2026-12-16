// Salt & Pine rendering: the HUD band, the two framed panels with their gold
// rings, and the title / scene-clear / win cards drawn over the pictures.

import { BUTTONS, COLOURS, FONT, PANEL, SERIF, VIEW } from './config.js';
import { drawScene } from './art.js';
import { SCENES } from './scenes.js';
import { SCREEN_BETWEEN, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, formatTime } from './world.js';

function text(ctx, value, x, y, font, colour, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function drawHud(ctx, world) {
  ctx.fillStyle = COLOURS.hudBand;
  ctx.fillRect(0, 0, VIEW.width, 96);
  ctx.fillStyle = COLOURS.gold;
  ctx.fillRect(0, 96, VIEW.width, 3);

  text(ctx, 'Salt & Pine', 24, 30, `700 30px ${SERIF}`, COLOURS.cream);
  const scene = world.scene;
  text(
    ctx,
    `Scene ${world.sceneIndex + 1} of ${SCENES.length} · ${scene.title} · ${scene.difficulty}`,
    24, 68, `500 18.5px ${FONT}`, COLOURS.muted,
  );

  // The counter the whole game turns on, big in the middle.
  text(
    ctx,
    `${world.foundCount} / ${scene.diffs.length} found · ${world.remaining} remaining`,
    VIEW.width / 2, 34, `700 28px ${FONT}`, COLOURS.cream, 'center',
  );
  text(
    ctx,
    `Time ${formatTime(world.sceneTimeMs)} · Total ${formatTime(world.totalTimeMs)} · ` +
      `Misses ${world.misses} (+5s) · Accuracy ${world.accuracy}%`,
    VIEW.width / 2, 70, `500 18px ${FONT}`, COLOURS.muted, 'center',
  );

  text(ctx, `Hints left: ${world.hintsLeft}`, 1256, 30, `600 18px ${FONT}`, COLOURS.gold, 'right');
  for (const button of BUTTONS) {
    const label = button.id === 'mute' && world.muted ? 'Unmute (M)' : button.label;
    ctx.beginPath();
    ctx.roundRect(button.x, button.y, button.w, button.h, 8);
    ctx.fillStyle = '#1d4038';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242,193,78,0.55)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    text(ctx, label, button.x + button.w / 2, button.y + button.h / 2 + 1, `600 15px ${FONT}`, COLOURS.cream, 'center');
  }
}

function drawRing(ctx, x, y, radius) {
  // A slim gold ring with a small check badge at two o'clock, so the
  // difference itself stays visible inside the ring. A dark under-stroke
  // keeps the thin gold readable on pale sky and at thumbnail size without
  // making the ring itself heavier; the badge is small and the glow soft.
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(58,38,4,0.85)';
  ctx.lineWidth = 5.4;
  ctx.stroke();
  ctx.save();
  ctx.shadowColor = 'rgba(242,193,78,0.55)';
  ctx.shadowBlur = 3.5;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = COLOURS.gold;
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.restore();
  const badgeX = x + radius * 0.72;
  const badgeY = y - radius * 0.72;
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, 8.6, 0, Math.PI * 2);
  ctx.fillStyle = COLOURS.gold;
  ctx.fill();
  ctx.strokeStyle = '#7a5510';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(badgeX - 4, badgeY + 0.3);
  ctx.lineTo(badgeX - 1.2, badgeY + 3.2);
  ctx.lineTo(badgeX + 4.3, badgeY - 3.2);
  ctx.strokeStyle = '#3a2a08';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function drawPanel(ctx, world, panelX, variant, nowMs) {
  ctx.save();
  ctx.translate(panelX, PANEL.top);
  ctx.beginPath();
  ctx.roundRect(0, 0, PANEL.width, PANEL.height, 14);
  ctx.clip();
  drawScene(ctx, world.scene.id, variant, world.seed);

  // found differences, ringed on both panels
  world.scene.diffs.forEach((diff, i) => {
    if (world.found[i]) drawRing(ctx, diff.x, diff.y, world.scene.ringRadius);
  });

  // hint pulse: a wide ring offset from one unfound difference
  if (world.hint && world.screen === SCREEN_PLAY) {
    const pulse = 0.55 + 0.45 * Math.sin(nowMs / 160);
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.45 * pulse;
    ctx.beginPath();
    ctx.arc(world.hint.x, world.hint.y, world.hint.radius * (0.94 + 0.06 * pulse), 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.4;
    ctx.setLineDash([10, 8]);
    ctx.stroke();
    ctx.restore();
  }

  // a fading red cross where the last wrong guess landed
  if (world.lastMiss) {
    const { x, y, lifeMs } = world.lastMiss;
    ctx.save();
    ctx.globalAlpha = Math.min(1, lifeMs / 500);
    ctx.strokeStyle = COLOURS.danger;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 11);
    ctx.lineTo(x + 11, y + 11);
    ctx.moveTo(x + 11, y - 11);
    ctx.lineTo(x - 11, y + 11);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  ctx.beginPath();
  ctx.roundRect(panelX, PANEL.top, PANEL.width, PANEL.height, 14);
  ctx.strokeStyle = 'rgba(244,234,210,0.5)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
}

function drawDivider(ctx, world) {
  const cx = VIEW.width / 2;
  // progress dots down the gap, centred on the panels
  const total = world.scene.diffs.length;
  for (let i = 0; i < total; i += 1) {
    const y = PANEL.top + PANEL.height / 2 + (i - (total - 1) / 2) * 54;
    ctx.beginPath();
    ctx.arc(cx, y, 6, 0, Math.PI * 2);
    if (world.found[i]) {
      ctx.fillStyle = COLOURS.gold;
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(168,184,164,0.7)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }
}

function card(ctx, w, h, dimAlpha) {
  ctx.fillStyle = `rgba(8,20,18,${dimAlpha})`;
  ctx.fillRect(0, 96, VIEW.width, VIEW.height - 96);
  const x = (VIEW.width - w) / 2;
  const y = 96 + (VIEW.height - 96 - h) / 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 20);
  ctx.fillStyle = 'rgba(18,42,38,0.96)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,193,78,0.75)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  return { x, y, w, h };
}

function drawTitle(ctx) {
  const { y } = card(ctx, 660, 392, 0.38);
  const cx = VIEW.width / 2;
  text(ctx, 'Salt & Pine', cx, y + 64, `700 54px ${SERIF}`, COLOURS.cream, 'center');
  text(ctx, '盐与松 · a spot-the-difference stroll', cx, y + 112, `italic 500 19px ${SERIF}`, COLOURS.gold, 'center');
  const lines = [
    'Three hand-drawn scenes — a morning market, a harbour at dusk,',
    'and an observatory among the pines. Each hides 7 differences.',
    '',
    'Click a difference on either picture to ring it on both.',
    'A wrong click costs +5 seconds. Hints (H) pulse near a hiding spot,',
    'three per scene. R restarts the scene, M mutes the chimes.',
  ];
  lines.forEach((lineText, i) => {
    text(ctx, lineText, cx, y + 156 + i * 27, `500 17.5px ${FONT}`, COLOURS.cream, 'center');
  });
  text(ctx, 'Click anywhere to begin', cx, y + 352, `700 20px ${FONT}`, COLOURS.gold, 'center');
}

function drawBetween(ctx, world) {
  const { y } = card(ctx, 560, 252, 0.35);
  const cx = VIEW.width / 2;
  const cleared = SCENES[world.sceneIndex];
  text(ctx, `${cleared.title} cleared!`, cx, y + 58, `700 34px ${SERIF}`, COLOURS.cream, 'center');
  text(ctx, `✓ 7 / 7 found in ${formatTime(world.sceneTimesMs[world.sceneIndex])}`,
    cx, y + 108, `600 20px ${FONT}`, COLOURS.gold, 'center');
  const next = SCENES[world.sceneIndex + 1];
  text(ctx, `Next: ${next.title} · ${next.difficulty} — the rings get less forgiving.`,
    cx, y + 150, `500 17px ${FONT}`, COLOURS.muted, 'center');
  text(ctx, 'Click to continue', cx, y + 206, `700 19px ${FONT}`, COLOURS.gold, 'center');
}

function drawMedal(ctx, cx, cy) {
  // A small gold completion medal — ribbons, a struck disc and a star —
  // so finishing all three scenes feels like an occasion, not a dialog.
  ctx.beginPath();
  ctx.moveTo(cx - 15, cy + 14);
  ctx.lineTo(cx - 26, cy + 42);
  ctx.lineTo(cx - 12, cy + 37);
  ctx.lineTo(cx - 5, cy + 46);
  ctx.lineTo(cx - 2, cy + 18);
  ctx.closePath();
  ctx.fillStyle = '#b23a2e';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 15, cy + 14);
  ctx.lineTo(cx + 26, cy + 42);
  ctx.lineTo(cx + 12, cy + 37);
  ctx.lineTo(cx + 5, cy + 46);
  ctx.lineTo(cx + 2, cy + 18);
  ctx.closePath();
  ctx.fillStyle = '#2e6b57';
  ctx.fill();
  ctx.save();
  ctx.shadowColor = 'rgba(242,193,78,0.6)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 25, 0, Math.PI * 2);
  ctx.fillStyle = COLOURS.gold;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, 25, 0, Math.PI * 2);
  ctx.strokeStyle = COLOURS.goldDeep;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 19, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(122,85,16,0.75)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 ? 6.4 : 13.5;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#8a5f10';
  ctx.fill();
}

function drawWin(ctx, world, bestMs) {
  const showBest = bestMs !== null && !world.hideBest;
  const { y } = card(ctx, 640, showBest ? 404 : 368, 0.35);
  const cx = VIEW.width / 2;
  drawMedal(ctx, cx, y + 46);
  text(ctx, 'All 21 found!', cx, y + 118, `700 42px ${SERIF}`, COLOURS.cream, 'center');
  text(ctx, '21 / 21 DIFFERENCES FOUND', cx, y + 154, `700 16px ${FONT}`, COLOURS.gold, 'center');
  SCENES.forEach((scene, i) => {
    text(ctx, `✓ ${scene.title}`, cx - 190, y + 192 + i * 32, `600 19px ${FONT}`, COLOURS.cream);
    text(ctx, formatTime(world.sceneTimesMs[i] ?? 0), cx + 190, y + 192 + i * 32,
      `600 19px ${FONT}`, COLOURS.cream, 'right');
  });
  text(
    ctx,
    `Total ${formatTime(world.totalTimeMs)} · Accuracy ${world.accuracy}% (${world.hits} hits · ${world.misses} misses)`,
    cx, y + 292, `700 20px ${FONT}`, COLOURS.cream, 'center',
  );
  let cursor = y + 330;
  if (showBest) {
    text(ctx, `Best time on this browser: ${formatTime(bestMs)}`, cx, cursor, `500 16px ${FONT}`, COLOURS.muted, 'center');
    cursor += 38;
  }
  text(ctx, 'Click to play again', cx, cursor, `700 19px ${FONT}`, COLOURS.gold, 'center');
}

export function draw(ctx, world, bestMs = null, nowMs = 0) {
  ctx.fillStyle = COLOURS.backdrop;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.save();
  if (world.shakeMs > 0) {
    const decay = world.shakeMs / 260;
    ctx.translate(Math.sin(nowMs / 18) * 5 * decay, 0);
  }
  drawPanel(ctx, world, PANEL.leftX, 'a', nowMs);
  drawPanel(ctx, world, PANEL.rightX, 'b', nowMs);
  drawDivider(ctx, world);
  ctx.restore();
  drawHud(ctx, world);
  if (world.screen === SCREEN_TITLE) drawTitle(ctx);
  else if (world.screen === SCREEN_BETWEEN) drawBetween(ctx, world);
  else if (world.screen === SCREEN_WIN) drawWin(ctx, world, bestMs);
}
