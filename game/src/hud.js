// The heads-up display while running: score and corn at top left, the distance track to the
// fence with the stage name at top centre, and the caught meter (how close the farmer is) at
// top right, plus the control hint for the first seconds of a run.

import { FARMER, FIELD, GOAL_M, PX_PER_M, STAGES } from './config.js';
import { keyChip, outlinedText, panel, plainText } from './art/text-art.js';
import { drawCorn } from './art/prop-art.js';

/** How caught the turkey is, 0 (far ahead) to 1 (the farmer has a hand on it). */
export function caughtLevel(gap) {
  return Math.max(0, Math.min(1, 1 - (gap - FARMER.catchGap) / (FARMER.maxGap - FARMER.catchGap)));
}

function drawScore(ctx, s) {
  panel(ctx, 12, 10, 236, 70);
  plainText(ctx, 'SCORE', 26, 27, 13, '#f2b632', 'left');
  outlinedText(ctx, String(s.score), 26, 55, 34, '#fff8e6');
  drawCorn(ctx, 188, 53, s.time);
  outlinedText(ctx, `x${s.corn}`, 208, 56, 20, '#ffe066');
  if (s.combo >= 3) {
    const pulse = 1 + Math.sin(s.time * 14) * 0.05;
    ctx.save();
    ctx.translate(26, 96);
    ctx.scale(pulse, pulse);
    outlinedText(ctx, `${s.combo} CORN STREAK!`, 0, 0, 16, '#ffe066');
    ctx.restore();
  }
}

function drawProgress(ctx, s) {
  const x = 288;
  const width = 384;
  const y = 52;
  const metres = Math.min(GOAL_M, s.distance / PX_PER_M);
  panel(ctx, x - 20, 10, width + 40, 70);
  outlinedText(ctx, STAGES[s.stage].name, x + width / 2, 24, 16, '#ffd98a', 'center');
  ctx.fillStyle = '#5f3a1c';
  ctx.beginPath();
  ctx.roundRect(x, y - 6, width, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#f6b233';
  ctx.beginPath();
  ctx.roundRect(x, y - 6, Math.max(12, (width * metres) / GOAL_M), 12, 6);
  ctx.fill();
  ctx.fillStyle = '#fff3d1';
  for (const stage of STAGES.slice(1)) ctx.fillRect(x + (width * stage.from) / GOAL_M - 1, y - 8, 3, 16);
  // Fence flag at the end, turkey marker at the front of the fill.
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(x + width - 3, y - 18, 4, 30);
  ctx.fillStyle = '#6bbf59';
  ctx.beginPath();
  ctx.moveTo(x + width + 1, y - 18);
  ctx.lineTo(x + width + 17, y - 12);
  ctx.lineTo(x + width + 1, y - 6);
  ctx.fill();
  const marker = x + (width * metres) / GOAL_M;
  ctx.fillStyle = '#8a4f27';
  ctx.strokeStyle = '#2b1608';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(marker, y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d62828';
  ctx.beginPath();
  ctx.arc(marker + 5, y + 2, 3, 0, Math.PI * 2);
  ctx.fill();
  outlinedText(ctx, `${Math.floor(metres)} / ${GOAL_M} m`, x + width / 2, 72, 14, '#fff8e6', 'center');
}

function drawCaughtMeter(ctx, s) {
  const x = 700;
  const width = 244;
  const level = caughtLevel(s.farmer.gap);
  const alarm = level > 0.78;
  panel(ctx, x - 12, 10, width + 24, 70, 'rgba(43, 22, 8, 0.78)', alarm && Math.sin(s.time * 16) > 0 ? '#ff3b2f' : '#f2b632');
  plainText(ctx, 'CAUGHT METER', x, 27, 13, '#f2b632', 'left');
  plainText(ctx, alarm ? 'DANGER!' : level > 0.5 ? 'He is close!' : 'Safe for now', x + width, 27, 13, alarm ? '#ff7a66' : '#fff3d1', 'right');
  ctx.fillStyle = '#3a1d0c';
  ctx.beginPath();
  ctx.roundRect(x, 38, width, 22, 11);
  ctx.fill();
  const gradient = ctx.createLinearGradient(x, 0, x + width, 0);
  gradient.addColorStop(0, '#7bd44a');
  gradient.addColorStop(0.55, '#f6c33b');
  gradient.addColorStop(1, '#e8322a');
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, 38, Math.max(22, width * level), 22, 11);
  ctx.clip();
  ctx.fillStyle = gradient;
  ctx.fillRect(x, 38, width, 22);
  ctx.restore();
  // The farmer's hat rides the end of the fill.
  const hat = x + Math.max(14, Math.min(width - 14, width * level - 2));
  ctx.fillStyle = '#e5c76b';
  ctx.strokeStyle = '#2b1608';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(hat, 52, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(hat, 46, 8, 7, 0, Math.PI, 0);
  ctx.fill();
  ctx.stroke();
  plainText(ctx, `Stumbles: ${s.stumbles}`, x, 70, 12, '#fff3d1', 'left');
  plainText(ctx, 'Peck corn to gain ground', x + width, 70, 12, '#ffe066', 'right');
}

function drawHint(ctx, s) {
  if (s.time > 8) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, (8 - s.time) / 1.2);
  panel(ctx, 214, 494, 532, 36);
  let x = 228;
  x += keyChip(ctx, 'W / UP / SPACE / CLICK', x, 512) + 8;
  plainText(ctx, 'jump (again = flap)', x, 513, 14, '#fff3d1', 'left');
  x += 168;
  x += keyChip(ctx, 'S / DOWN', x, 512) + 8;
  plainText(ctx, 'duck', x, 513, 14, '#fff3d1', 'left');
  ctx.restore();
}

function drawBanner(ctx, s) {
  if (s.banner.age >= 2.4 || s.phase !== 0) return;
  const age = s.banner.age;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, age / 0.3, (2.4 - age) / 0.5));
  const opening = s.stage === 0 && s.distance < 400;
  outlinedText(ctx, opening ? 'RUN!' : `STAGE ${s.stage + 1}`, FIELD.width / 2, 138, 50, '#ffe066', 'center');
  outlinedText(ctx, STAGES[s.stage].name, FIELD.width / 2, 182, 28, '#fff8e6', 'center');
  ctx.restore();
}

export function drawHud(ctx, s) {
  drawScore(ctx, s);
  drawProgress(ctx, s);
  drawCaughtMeter(ctx, s);
  drawHint(ctx, s);
  drawBanner(ctx, s);
}
