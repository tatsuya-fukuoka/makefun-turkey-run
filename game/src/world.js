// The simulation: the turkey's running, jumping, flapping and ducking, the course scrolling by,
// stumbles, pecked corn, the farmer closing in or falling back, and the two endings. It knows
// nothing about drawing or sound; each step returns EVENT_* flags that main.js turns into both.
// The state is plain data the renderer reads.

import { CORN, FARMER, FIELD, GOAL_PX, OBSTACLES, PHYSICS, PX_PER_M, RUN, STAGES, TURKEY, speedAt, stageAt } from './config.js';
import { KIND_CORN, KIND_FLYKNIFE, createCourse } from './course.js';
import { createRandom } from './random.js';

export const PHASE_RUN = 0;
export const PHASE_ESCAPED = 1;
export const PHASE_CAUGHT = 2;

export const EVENT_JUMP = 1;
export const EVENT_FLAP = 2;
export const EVENT_LAND = 4;
export const EVENT_CORN = 8;
export const EVENT_HIT = 16;
export const EVENT_WARN = 32;
export const EVENT_STAGE = 64;
export const EVENT_ESCAPED = 128;
export const EVENT_CAUGHT = 256;

/** How long the ending plays out (the escape, the grab) before the end screen may appear. */
const FINALE_SECONDS = 2.1;
const MAX_PARTICLES = 220;

function freshTurkey() {
  return { x: TURKEY.x, h: 0, vy: 0, ducking: false, flaps: 1, coyote: 0, buffer: 0, stun: 0, invulnerable: 0, anim: 0, peck: 0, flap: 0, grabbed: false };
}

export function createWorld(seed) {
  let random = createRandom(seed);
  let course = createCourse(random);
  let state = null;
  const spawned = [];

  /** Start a fresh run; a seed makes the course (and every random flourish) repeat exactly. */
  function reset(newSeed) {
    if (newSeed !== undefined) {
      random = createRandom(newSeed);
      course = createCourse(random);
    }
    course.reset();
    state = {
      time: 0,
      phase: PHASE_RUN,
      finale: 0,
      finaleDone: false,
      distance: 0,
      speed: speedAt(0),
      stage: 0,
      turkey: freshTurkey(),
      farmer: { gap: FARMER.startGap, shownGap: FARMER.startGap, anim: 0, lunge: 0, bonk: 0 },
      items: [],
      particles: [],
      popups: [],
      banner: { text: STAGES[0].name, age: 0 },
      shout: { text: 'GET BACK HERE, DINNER!', age: 0 },
      score: 0,
      cornScore: 0,
      corn: 0,
      combo: 0,
      bestCombo: 0,
      stumbles: 0,
      bonus: 0,
      shake: 0,
      flash: 0,
      warn: 0,
    };
    return state;
  }

  function addParticle(kind, x, y, vx, vy, life, size, color) {
    if (state.particles.length >= MAX_PARTICLES) state.particles.shift();
    state.particles.push({ kind, x, y, vx, vy, life, age: 0, size, color, rot: random() * 6.28, spin: (random() - 0.5) * 9 });
  }

  function popup(text, x, y, color, size = 22) {
    state.popups.push({ text, x, y, color, size, age: 0, life: 0.9 });
  }

  function burst(kind, x, y, count, speed, life, size, colors) {
    for (let i = 0; i < count; i += 1) {
      const angle = random() * 6.28;
      const power = speed * (0.35 + random() * 0.65);
      addParticle(kind, x, y, Math.cos(angle) * power, Math.sin(angle) * power + speed * 0.3, life * (0.6 + random() * 0.6), size * (0.7 + random() * 0.6), colors[Math.floor(random() * colors.length)]);
    }
  }

  const FEATHERS = ['#b3401e', '#e07a1f', '#f2b632', '#7b4a27'];

  function jumpNow(t, events) {
    t.vy = PHYSICS.jump;
    t.coyote = 0;
    t.buffer = 0;
    t.flaps = 1;
    events.flags |= EVENT_JUMP;
    for (let i = 0; i < 5; i += 1) addParticle('dust', t.x - 10, FIELD.ground, -60 - random() * 120, 30 + random() * 60, 0.45, 7, '#e2c38f');
  }

  function stepTurkey(dt, held, events) {
    const t = state.turkey;
    t.anim += dt * (state.speed / 300);
    t.stun = Math.max(0, t.stun - dt);
    t.invulnerable = Math.max(0, t.invulnerable - dt);
    t.buffer = Math.max(0, t.buffer - dt);
    t.peck = Math.max(0, t.peck - dt);
    t.flap = Math.max(0, t.flap - dt);
    const onGround = t.h <= 0 && t.vy <= 0;
    t.coyote = onGround ? PHYSICS.coyote : Math.max(0, t.coyote - dt);
    t.ducking = held.duck && onGround && t.stun <= 0;
    if (t.buffer > 0 && t.stun <= 0) {
      if (t.coyote > 0) jumpNow(t, events);
      else if (t.flaps > 0 && t.h > 28) {
        t.flaps -= 1;
        t.vy = PHYSICS.flap;
        t.buffer = 0;
        t.flap = 0.3;
        events.flags |= EVENT_FLAP;
        for (let i = 0; i < 4; i += 1) addParticle('feather', t.x - 14, FIELD.ground - t.h - 30, -80 - random() * 90, 40 + random() * 70, 0.7, 9, FEATHERS[i % 4]);
      }
    }
    if (t.vy > PHYSICS.jumpCut && !held.jump && t.flap <= 0) t.vy = PHYSICS.jumpCut;
    let pull = PHYSICS.gravity;
    if (held.duck && t.h > 0) pull += PHYSICS.fastFall;
    const wasAir = t.h > 0;
    t.vy -= pull * dt;
    t.h += t.vy * dt;
    if (t.h <= 0) {
      if (wasAir && t.vy < -250) {
        events.flags |= EVENT_LAND;
        for (let i = 0; i < 6; i += 1) addParticle('dust', t.x, FIELD.ground, (random() - 0.5) * 220 - 80, 20 + random() * 70, 0.5, 8, '#e2c38f');
      }
      t.h = 0;
      t.vy = 0;
      t.flaps = 1;
    }
    if (onGround && !t.ducking && state.speed > 0 && random() < dt * 14) addParticle('dust', t.x - 14, FIELD.ground, -state.speed * 0.5, 20 + random() * 30, 0.4, 6, '#e2c38f');
  }

  function turkeyBox() {
    const t = state.turkey;
    const height = t.ducking ? TURKEY.duckHeight : TURKEY.height;
    return { left: t.x - TURKEY.width / 2, right: t.x + TURKEY.width / 2, bottom: t.h + 4, top: t.h + height };
  }

  function hurt(item) {
    const t = state.turkey;
    const f = state.farmer;
    item.hit = true;
    t.stun = RUN.stunTime;
    t.invulnerable = RUN.invulnerable;
    state.stumbles += 1;
    state.combo = 0;
    state.shake = 0.4;
    state.flash = 0.35;
    f.gap -= FARMER.stumbleCost;
    burst('feather', t.x, FIELD.ground - t.h - 46, 14, 360, 1.1, 11, FEATHERS);
    burst('spark', item.x, FIELD.ground - item.bottom - item.hitH / 2, 8, 280, 0.4, 5, ['#ffd166', '#fff3b0']);
    popup(item.kind === KIND_FLYKNIFE ? 'SLICE!' : 'OUCH!', t.x, FIELD.ground - t.h - 130, '#ff5a3c', 30);
    return EVENT_HIT;
  }

  function collide(events) {
    const box = turkeyBox();
    const t = state.turkey;
    for (const item of state.items) {
      if (item.kind === KIND_CORN) {
        if (item.got) continue;
        const reach = t.ducking ? 40 : TURKEY.headReach;
        const itemY = item.h;
        if (Math.abs(item.x - t.x - 8) < TURKEY.pickupHalfWidth && itemY + CORN.h / 2 > t.h && itemY - CORN.h / 2 < t.h + reach) {
          item.got = true;
          state.combo += 1;
          state.bestCombo = Math.max(state.bestCombo, state.combo);
          const worth = 10 * Math.min(4, 1 + Math.floor((state.combo - 1) / 6));
          state.corn += 1;
          state.cornScore += worth;
          state.farmer.gap = Math.min(FARMER.maxGap, state.farmer.gap + FARMER.cornGain);
          t.peck = 0.18;
          popup(`+${worth}`, item.x, FIELD.ground - item.h - 30, '#ffe066', 20);
          burst('spark', item.x, FIELD.ground - item.h, 6, 170, 0.35, 4, ['#ffe066', '#fff7c2']);
          events.flags |= EVENT_CORN;
        }
        continue;
      }
      if (item.hit || t.invulnerable > 0) continue;
      const half = item.hitW / 2;
      if (item.x + half > box.left && item.x - half < box.right && item.bottom + item.hitH > box.bottom && item.bottom < box.top) events.flags |= hurt(item);
    }
  }

  function spawnItems(dx, events) {
    spawned.length = 0;
    if (course.update(state, dx, spawned)) {
      events.flags |= EVENT_WARN;
      state.warn = 0.9;
    }
    for (const entry of spawned) {
      if (entry.kind === KIND_CORN) state.items.push({ kind: KIND_CORN, x: entry.x, h: entry.h, got: false });
      else {
        const size = OBSTACLES[entry.kind];
        state.items.push({ kind: entry.kind, x: entry.x, w: size.w, h: size.h, hitW: size.hitW, hitH: size.hitH, bottom: size.bottom, extra: size.extraSpeed ?? 0, hit: false, seed: random() });
      }
    }
  }

  function stepRun(dt, held, events) {
    const f = state.farmer;
    const t = state.turkey;
    const metres = state.distance / PX_PER_M;
    const wanted = speedAt(metres) * (t.stun > 0 ? RUN.stunSpeed : 1);
    state.speed += (wanted - state.speed) * Math.min(1, dt * (t.stun > 0 ? 14 : 3));
    const dx = state.speed * dt;
    state.distance += dx;
    const stage = stageAt(state.distance / PX_PER_M);
    if (stage !== state.stage) {
      state.stage = stage;
      state.banner = { text: STAGES[stage].name, age: 0 };
      events.flags |= EVENT_STAGE;
    }
    stepTurkey(dt, held, events);
    spawnItems(dx, events);
    for (const item of state.items) item.x -= dx + (item.extra ?? 0) * dt;
    state.items = state.items.filter((item) => item.x > -140 && !item.got);
    collide(events);

    f.gap -= (FARMER.creepBase + FARMER.creepPerMetre * metres * (1 + state.stage * 0.25)) * dt;
    f.gap = Math.min(f.gap, FARMER.maxGap);
    if (f.gap <= FARMER.catchGap) {
      f.gap = FARMER.catchGap;
      state.phase = PHASE_CAUGHT;
      state.finale = 0;
      events.flags |= EVENT_CAUGHT;
      popup('GOTCHA!', t.x - 20, FIELD.ground - 150, '#ff3b2f', 44);
    } else if (state.distance >= GOAL_PX - 8) {
      state.phase = PHASE_ESCAPED;
      state.finale = 0;
      state.distance = GOAL_PX - 8;
      state.bonus = 500 + (state.stumbles === 0 ? 300 : 0) + Math.round((f.gap - FARMER.catchGap) * 2);
      events.flags |= EVENT_ESCAPED;
      popup('FREE!', t.x + 40, FIELD.ground - 160, '#ffe066', 48);
      burst('confetti', t.x + 30, FIELD.ground - 120, 70, 520, 2, 9, ['#e07a1f', '#f2b632', '#b3401e', '#6bbf59', '#4aa3c9']);
    }
  }

  function stepFinale(dt) {
    const f = state.farmer;
    const t = state.turkey;
    state.finale += dt;
    state.speed *= Math.max(0, 1 - dt * 6);
    for (const item of state.items) item.x -= state.speed * dt;
    if (state.phase === PHASE_ESCAPED) {
      t.anim += dt * 2.4;
      if (t.h <= 0) t.vy = state.finale < 0.1 ? 560 : 0;
      t.vy -= PHYSICS.gravity * 0.6 * dt;
      t.h = Math.max(0, t.h + t.vy * dt);
      t.x += (260 + state.finale * 160) * dt;
      f.bonk = Math.min(1, f.bonk + dt * 2);
      // The farmer runs at the fence and stops against it (the turkey's door is turkey-sized).
      f.gap = Math.max(20, f.gap - 240 * dt);
    } else {
      t.grabbed = f.gap <= 52;
      f.gap = Math.max(46, f.gap - 140 * dt);
      f.lunge = 1;
      if (t.grabbed) {
        t.h = 50 + Math.sin(state.finale * 22) * 4;
        t.anim += dt * 6;
      }
    }
    f.anim += dt * 8;
    if (state.finale >= FINALE_SECONDS) state.finaleDone = true;
  }

  function stepEffects(dt) {
    const s = state;
    s.shake = Math.max(0, s.shake - dt);
    s.flash = Math.max(0, s.flash - dt);
    s.warn = Math.max(0, s.warn - dt);
    s.banner.age += dt;
    s.shout.age += dt;
    for (const p of s.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt * -1;
      if (p.kind === 'feather' || p.kind === 'confetti') {
        p.vy -= 520 * dt;
        p.vx *= 1 - dt * 1.2;
      } else if (p.kind !== 'spark') p.vy += 30 * dt;
      p.rot += p.spin * dt;
    }
    s.particles = s.particles.filter((p) => p.age < p.life);
    for (const p of s.popups) p.age += dt;
    s.popups = s.popups.filter((p) => p.age < p.life);
  }

  return {
    get state() {
      return state;
    },
    reset,
    /** Queue a jump press: it fires at once on the ground, or becomes a flap in the air. */
    pressJump() {
      if (state && state.phase === PHASE_RUN) state.turkey.buffer = PHYSICS.buffer;
    },
    /** Advance one fixed step with the held controls { jump, duck }; returns EVENT_* flags. */
    step(dt, held) {
      const events = { flags: 0 };
      state.time += dt;
      const f = state.farmer;
      if (state.phase === PHASE_RUN) {
        stepRun(dt, held, events);
        f.anim += dt * (state.speed / 40);
      } else stepFinale(dt);
      f.shownGap += (f.gap - f.shownGap) * Math.min(1, dt * 7);
      f.lunge += ((state.phase === PHASE_RUN && f.gap < FARMER.lungeFrom ? 1 : 0) - f.lunge) * Math.min(1, dt * 8);
      stepEffects(dt);
      state.score = Math.floor(state.distance / PX_PER_M) * 2 + state.cornScore + (state.phase === PHASE_ESCAPED ? state.bonus : 0);
      return events.flags;
    },
    /** Let the clock and the particles run on (the end screen's steam and confetti). */
    tick(dt) {
      state.time += dt;
      stepEffects(dt);
    },
    /** Title-screen attract mode: the turkey trots and the scenery scrolls; nothing else happens. */
    idle(dt) {
      const t = state.turkey;
      state.time += dt;
      state.speed = 260;
      state.distance += state.speed * dt;
      t.anim += dt * 0.9;
      state.farmer.anim += dt * 6.5;
      state.farmer.shownGap = state.farmer.gap = FARMER.startGap - 40;
      state.shout.age += dt;
      if (state.shout.age > 5) state.shout.age = 0;
      stepEffects(dt);
    },
  };
}
