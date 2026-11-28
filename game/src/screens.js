// The full-screen layers over the scene: the title screen with instructions, the paused
// card, and the end screen (escaped or caught) with its stats and restart buttons. Button
// rectangles live here too, so drawing and click-testing always agree.

import { FIELD, GOAL_M } from './config.js';
import { PHASE_ESCAPED } from './world.js';
import { drawTurkey } from './art/turkey-art.js';
import { drawPlatter } from './art/platter-art.js';
import { button, keyChip, outlinedText, panel, plainText } from './art/text-art.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export const BUTTON_START = 'start';
export const BUTTON_RESTART = 'restart';
export const BUTTON_TITLE = 'title';
export const BUTTON_RESUME = 'resume';
export const BUTTON_MUTE = 'mute';

const MUTE_BUTTON = { id: BUTTON_MUTE, x: 904, y: 94, w: 44, h: 36, label: '', size: 16 };

/** The clickable buttons of a screen, in field coordinates. */
export function buttonsFor(screen) {
  const mute = MUTE_BUTTON;
  if (screen === SCREEN_TITLE) return [{ id: BUTTON_START, x: 480, y: 394, w: 300, h: 66, label: 'START RUN', primary: true, size: 32 }, { ...mute, y: 12 }];
  if (screen === SCREEN_OVER) {
    return [
      { id: BUTTON_RESTART, x: 252, y: 432, w: 240, h: 60, label: 'RUN AGAIN', primary: true, size: 28 },
      { id: BUTTON_TITLE, x: 508, y: 432, w: 200, h: 60, label: 'TITLE', size: 26 },
    ];
  }
  if (screen === SCREEN_PAUSED) return [{ id: BUTTON_RESUME, x: 340, y: 290, w: 280, h: 62, label: 'RESUME', primary: true, size: 30 }, { id: BUTTON_TITLE, x: 380, y: 366, w: 200, h: 50, label: 'QUIT', size: 22 }];
  return [mute];
}

export function buttonAt(screen, x, y) {
  for (const b of buttonsFor(screen)) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  return null;
}

function drawMute(ctx, b, muted, time) {
  button(ctx, { ...b, label: '' }, false, time);
  ctx.save();
  ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
  ctx.fillStyle = '#fff8e6';
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.lineTo(-5, -4);
  ctx.lineTo(1, -9);
  ctx.lineTo(1, 9);
  ctx.lineTo(-5, 4);
  ctx.lineTo(-10, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff8e6';
  ctx.lineWidth = 2.4;
  if (muted) {
    ctx.beginPath();
    ctx.moveTo(5, -6);
    ctx.lineTo(13, 6);
    ctx.moveTo(13, -6);
    ctx.lineTo(5, 6);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(2, 0, 7, -0.9, 0.9);
    ctx.arc(2, 0, 12, -0.9, 0.9);
    ctx.stroke();
  }
  ctx.restore();
}

function dim(ctx, alpha) {
  ctx.fillStyle = `rgba(30, 14, 4, ${alpha})`;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

function drawTitle(ctx, view) {
  const { time } = view;
  dim(ctx, 0.18);
  // Logo: two words side by side, centred as a pair.
  ctx.save();
  ctx.font = 'bold 70px "Trebuchet MS", "Segoe UI", Verdana, sans-serif';
  const first = ctx.measureText('GOBBLE ').width;
  const second = ctx.measureText('GETAWAY').width;
  const left = (FIELD.width - first - second) / 2;
  ctx.restore();
  ctx.save();
  ctx.translate(0, 76);
  ctx.rotate(Math.sin(time * 1.6) * 0.008);
  outlinedText(ctx, 'GOBBLE', left, 0, 70, '#ffb52e', 'left', '#3a1608');
  outlinedText(ctx, 'GETAWAY', left + first, 0, 70, '#ff6a2b', 'left', '#3a1608');
  ctx.restore();
  outlinedText(ctx, 'A Thanksgiving escape: outrun the farmer, dodge the dinner!', FIELD.width / 2, 134, 20, '#fff3d1', 'center');
  // Instruction card, to the right so the chase on the left stays in view.
  const x = 388;
  panel(ctx, x, 164, 552, 212);
  plainText(ctx, 'HOW TO ESCAPE', x + 276, 184, 16, '#f2b632', 'center');
  const rows = [
    { keys: ['W', 'UP', 'SPACE', 'CLICK'], text: 'JUMP over ovens and knife-stumps. Press again in the air to FLAP higher.' },
    { keys: ['S', 'DOWN', 'HOLD LOWER SCREEN'], text: 'DUCK under flying carving knives. In the air it dives.' },
  ];
  rows.forEach((row, i) => {
    const y = 214 + i * 48;
    let kx = x + 16;
    for (const key of row.keys) kx += keyChip(ctx, key, kx, y) + 6;
    plainText(ctx, row.text, x + 16, y + 24, 13, '#fff3d1', 'left', 'normal');
  });
  plainText(ctx, 'Peck CORN for points and to push the farmer back.', x + 276, 318, 15, '#ffe066', 'center');
  plainText(ctx, 'Every stumble lets him gain. If the meter fills, you are dinner.', x + 276, 340, 13, '#fff3d1', 'center', 'normal');
  plainText(ctx, `Reach the FREE RANGE fence ${GOAL_M} m away through three stages.`, x + 276, 360, 13, '#fff3d1', 'center', 'normal');
  if (view.best > 0) outlinedText(ctx, `Best score: ${view.best}`, 630, 494, 22, '#ffe066', 'center');
  plainText(ctx, 'Enter / Space to start  -  P pause  -  M mute', 630, view.best > 0 ? 520 : 500, 14, '#fff3d1', 'center', 'normal');
}

function drawPaused(ctx) {
  dim(ctx, 0.55);
  outlinedText(ctx, 'PAUSED', FIELD.width / 2, 210, 64, '#ffe066', 'center');
  plainText(ctx, 'Press P or Esc to resume', FIELD.width / 2, 262, 17, '#fff3d1', 'center');
}

function statRow(ctx, label, value, x, y) {
  plainText(ctx, label, x, y, 16, '#d9b98c', 'left', 'normal');
  outlinedText(ctx, String(value), x + 190, y, 22, '#fff8e6', 'right');
}

function drawOver(ctx, view) {
  const s = view.state;
  const escaped = s.phase === PHASE_ESCAPED;
  const { time } = view;
  dim(ctx, 0.58);
  panel(ctx, 200, 20, 560, 478, 'rgba(43, 22, 8, 0.92)', escaped ? '#6bbf59' : '#e8322a');
  outlinedText(ctx, escaped ? 'YOU ESCAPED!' : 'DINNER IS SERVED!', FIELD.width / 2, 70, escaped ? 54 : 46, escaped ? '#9be564' : '#ff6a4d', 'center');
  plainText(
    ctx,
    escaped ? 'Free range at last. The farmer bonked into the fence.' : `The farmer caught you ${Math.floor(s.distance / 50)} m from the fence.`,
    FIELD.width / 2,
    112,
    16,
    '#fff3d1',
    'center',
    'normal',
  );
  if (escaped) {
    drawTurkey(ctx, { x: 365, y: 300, t: time * 0.6, scale: 1.5, mood: 'happy' });
    const colours = ['#e07a1f', '#f2b632', '#b3401e', '#6bbf59', '#4aa3c9'];
    for (let i = 0; i < 18; i += 1) {
      const a = (i * 2.399 + time * (0.3 + (i % 3) * 0.1)) % 6.28;
      ctx.fillStyle = colours[i % 5];
      ctx.fillRect(365 + Math.cos(a) * (95 + (i % 4) * 12), 215 + Math.sin(a) * 62, 7, 7);
    }
  } else {
    drawPlatter(ctx, 365, 268, 0.9, time);
  }
  const x = 482;
  statRow(ctx, 'Score', s.score, x, 168);
  statRow(ctx, 'Distance', `${Math.floor(s.distance / 50)} m`, x, 204);
  statRow(ctx, 'Corn pecked', s.corn, x, 240);
  statRow(ctx, 'Stumbles', s.stumbles, x, 276);
  statRow(ctx, 'Best streak', s.bestCombo, x, 312);
  if (escaped) statRow(ctx, 'Escape bonus', `+${s.bonus}`, x, 348);
  outlinedText(ctx, `Best score: ${view.best}`, 365, 352, 22, '#ffe066', 'center');
  if (view.newBest) {
    ctx.save();
    ctx.translate(365, 388);
    ctx.rotate(-0.05);
    outlinedText(ctx, 'NEW BEST!', 0, 0, 30, '#9be564', 'center');
    ctx.restore();
  }
  plainText(ctx, escaped ? 'R / Enter / Space to run again' : 'Tip: peck corn to push the farmer back  -  R to run again', FIELD.width / 2, 416, 14, '#d9b98c', 'center', 'normal');
}

/** Draw the layer for `screen`; view = { state, best, newBest, muted, time }. */
export function drawScreen(ctx, screen, view) {
  if (screen === SCREEN_TITLE) drawTitle(ctx, view);
  else if (screen === SCREEN_PAUSED) drawPaused(ctx);
  else if (screen === SCREEN_OVER) drawOver(ctx, view);
  for (const b of buttonsFor(screen)) {
    if (b.id === BUTTON_MUTE) drawMute(ctx, b, view.muted, view.time);
    else button(ctx, b, view.hot === b.id, view.time);
  }
}
