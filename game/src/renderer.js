// Paints one frame: the parallax backdrop, the course (ovens, knife stumps, flying knives,
// corn), the farmer and the turkey, particles and score popups, screen shake, the red hit flash
// and danger vignette, then the HUD and whichever full-screen layer is up. It also fits the
// 960 x 540 field to the window.

import { FIELD, GOAL_PX, TURKEY } from './config.js';
import { KIND_CORN, KIND_FLYKNIFE, KIND_KNIFE, KIND_OVEN } from './course.js';
import { PHASE_CAUGHT, PHASE_ESCAPED, PHASE_RUN } from './world.js';
import { drawBackdrop, drawBackdropFront, drawGoalFence } from './art/backdrop-art.js';
import { drawFarmer, drawBubble } from './art/farmer-art.js';
import { drawCorn, drawFlyingKnife, drawKnifeInPumpkin, drawOven, drawWarning } from './art/prop-art.js';
import { drawTurkey } from './art/turkey-art.js';
import { outlinedText } from './art/text-art.js';
import { drawHud } from './hud.js';
import { SCREEN_PAUSED, SCREEN_PLAY, drawScreen } from './screens.js';

function drawItems(ctx, s) {
  for (const item of s.items) {
    const y = FIELD.ground;
    if (item.kind === KIND_CORN) {
      drawCorn(ctx, item.x, y - item.h, s.time, item.x * 0.05);
    } else if (item.kind === KIND_OVEN) {
      ctx.save();
      if (item.hit) ctx.globalAlpha = 0.6;
      drawOven(ctx, item.x, y + 2, s.time, item.seed);
      ctx.restore();
    } else if (item.kind === KIND_KNIFE) {
      ctx.save();
      if (item.hit) ctx.globalAlpha = 0.6;
      drawKnifeInPumpkin(ctx, item.x, y + 2);
      ctx.restore();
    } else if (item.kind === KIND_FLYKNIFE) {
      if (item.x > FIELD.width + 40) drawWarning(ctx, FIELD.width - 34, y - item.bottom - 8, s.time);
      else drawFlyingKnife(ctx, item.x, y - item.bottom - 8, s.time, item.seed);
    }
  }
}

function drawParticles(ctx, s) {
  for (const p of s.particles) {
    const life = 1 - p.age / p.life;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, Math.min(1, life * 1.6));
    ctx.fillStyle = p.color;
    if (p.kind === 'feather') {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'confetti') {
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    } else if (p.kind === 'spark') {
      ctx.beginPath();
      for (let i = 0; i < 4; i += 1) {
        ctx.rotate(Math.PI / 2);
        ctx.moveTo(0, 0);
        ctx.lineTo(p.size * 0.35, p.size * 0.35);
        ctx.lineTo(0, p.size * 1.5);
        ctx.lineTo(-p.size * 0.35, p.size * 0.35);
      }
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * (0.6 + (1 - life) * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawPopups(ctx, s) {
  for (const p of s.popups) {
    const u = p.age / p.life;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - u) * 2);
    const pop = u < 0.15 ? 0.6 + (u / 0.15) * 0.6 : 1.2 - u * 0.2;
    ctx.translate(p.x, p.y - u * 46);
    ctx.scale(pop, pop);
    outlinedText(ctx, p.text, 0, 0, p.size, p.color, 'center');
    ctx.restore();
  }
}

function drawSpeedLines(ctx, s) {
  if (s.speed < 420 || s.phase !== PHASE_RUN) return;
  const strength = Math.min(1, (s.speed - 420) / 220);
  ctx.strokeStyle = `rgba(255, 255, 255, ${0.18 * strength})`;
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const y = 120 + ((i * 97.3) % 300);
    const x = ((i * 211 - s.time * (1400 + i * 60)) % 1100 + 1100) % 1100 - 100;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 70 + strength * 60, y);
    ctx.stroke();
  }
}

function drawDanger(ctx, s) {
  const level = s.phase === PHASE_RUN ? Math.max(0, (180 - s.farmer.gap) / 110) : 0;
  const hit = s.flash / 0.35;
  const amount = Math.min(1, Math.max(level, hit));
  if (amount <= 0) return;
  const pulse = level > 0 ? 0.75 + Math.sin(s.time * 12) * 0.25 : 1;
  const gradient = ctx.createRadialGradient(FIELD.width / 2, FIELD.height / 2, 220, FIELD.width / 2, FIELD.height / 2, 600);
  gradient.addColorStop(0, 'rgba(220, 20, 10, 0)');
  gradient.addColorStop(1, `rgba(220, 20, 10, ${0.5 * amount * pulse})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

function drawActors(ctx, s) {
  const t = s.turkey;
  const f = s.farmer;
  const farmerX = TURKEY.x - f.shownGap;
  const finale = s.phase !== PHASE_RUN;
  drawFarmer(ctx, { x: farmerX, y: FIELD.ground + 6, t: f.anim, lunge: f.lunge, bonk: s.phase === PHASE_ESCAPED ? f.bonk : 0, scale: 0.92 });
  const blinking = t.invulnerable > 0 && t.stun <= 0 && Math.floor(s.time * 16) % 2 === 0 && s.phase === PHASE_RUN;
  if (!blinking) {
    const mood = s.phase === PHASE_ESCAPED ? 'happy' : f.gap < 180 || t.stun > 0 || s.phase === PHASE_CAUGHT ? 'scared' : 'run';
    drawTurkey(ctx, {
      x: t.x,
      y: FIELD.ground - t.h,
      t: t.anim,
      air: t.h > 2,
      vy: t.vy,
      duck: t.ducking ? 1 : 0,
      stun: t.stun,
      peck: t.peck > 0 ? 1 - t.peck / 0.18 : 0,
      flap: t.flap > 0 ? 1 : 0,
      mood,
      grabbed: t.grabbed,
      scale: TURKEY.scale,
    });
  }
  if (t.stun > 0) {
    for (let i = 0; i < 3; i += 1) {
      const a = s.time * 9 + (i * Math.PI * 2) / 3;
      outlinedText(ctx, '*', t.x + 30 + Math.cos(a) * 24, FIELD.ground - t.h - 118 + Math.sin(a) * 6, 24, '#ffe066', 'center');
    }
  }
  if (s.phase === PHASE_ESCAPED && f.bonk > 0.8) outlinedText(ctx, 'BONK!', farmerX + 80, FIELD.ground - 215, 34, '#ffe066', 'center');
  if (!finale && s.shout.age < 2.6) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (2.6 - s.shout.age) / 0.5);
    drawBubble(ctx, s.shout.text, Math.max(farmerX + 30, 22), FIELD.ground - 214, 17);
    ctx.restore();
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height) || 1;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
    canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
    canvas.width = Math.round(FIELD.width * scale * ratio);
    canvas.height = Math.round(FIELD.height * scale * ratio);
  }
  resize();
  window.addEventListener('resize', resize);

  return {
    /** Paint the world as `screen` ('title', 'play', 'paused' or 'over'); view = { best, newBest, muted, hot }. */
    draw(s, screen, view) {
      const k = canvas.width / FIELD.width;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.save();
      if (s.shake > 0) ctx.translate((Math.random() - 0.5) * s.shake * 22, (Math.random() - 0.5) * s.shake * 22);
      drawBackdrop(ctx, s.distance, s.time);
      drawGoalFence(ctx, TURKEY.x + (GOAL_PX - s.distance), s.time);
      drawItems(ctx, s);
      drawActors(ctx, s);
      drawParticles(ctx, s);
      drawBackdropFront(ctx, s.distance, s.time);
      drawSpeedLines(ctx, s);
      drawPopups(ctx, s);
      ctx.restore();
      drawDanger(ctx, s);
      if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(ctx, s);
      drawScreen(ctx, screen, { ...view, state: s, time: s.time });
    },
  };
}
