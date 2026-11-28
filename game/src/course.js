// The course: which dangers and corn arrive, and when. Patterns are small hand-made layouts
// (an oven with a corn arc over it, a flying knife to duck, an oven-then-knife combo); a stage
// allows more and harder patterns than the one before, and the gaps between patterns are
// measured in seconds of running so they stay fair as the speed climbs.

import { FIELD, GOAL_PX, PX_PER_M, TURKEY } from './config.js';

export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_FLYKNIFE = 'flyknife';
export const KIND_CORN = 'corn';

/** Corn over a span: n cobs in an arc that peaks `peak` px above the ground, `step` px apart. */
function arc(centre, count, peak, step) {
  const cobs = [];
  for (let i = 0; i < count; i += 1) {
    const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
    cobs.push({ kind: KIND_CORN, dx: centre + (i - (count - 1) / 2) * step, h: 40 + (peak - 40) * (1 - u * u) });
  }
  return cobs;
}

function row(start, count, step, h) {
  const cobs = [];
  for (let i = 0; i < count; i += 1) cobs.push({ kind: KIND_CORN, dx: start + i * step, h });
  return cobs;
}

// Each builder gets the current running speed and returns { items, length } (length in px).
const PATTERNS = {
  knife: (v) => ({ items: [{ kind: KIND_KNIFE, dx: 0 }, ...arc(0, 3, 150, 40)], length: 60 + v * 0.1 }),
  oven: (v) => ({ items: [{ kind: KIND_OVEN, dx: 0 }, ...arc(0, 5, 160, 36)], length: 80 + v * 0.1 }),
  cornRow: () => ({ items: row(0, 6, 44, 34), length: 260 }),
  flyKnife: () => ({ items: [{ kind: KIND_FLYKNIFE, dx: 0 }, ...row(-30, 4, 46, 24)], length: 160 }),
  knifePair: (v) => ({ items: [{ kind: KIND_KNIFE, dx: 0 }, { kind: KIND_KNIFE, dx: 105 }, ...arc(52, 5, 165, 34)], length: 150 + v * 0.1 }),
  ovenThenKnife: (v) => {
    const gap = v * 0.9 + 90;
    return { items: [{ kind: KIND_OVEN, dx: 0 }, { kind: KIND_KNIFE, dx: gap }, ...arc(0, 3, 150, 36), ...arc(gap, 3, 150, 36)], length: gap + 70 };
  },
  duckThenJump: (v) => {
    const gap = v * 0.8 + 130;
    return { items: [{ kind: KIND_FLYKNIFE, dx: 0 }, { kind: KIND_OVEN, dx: gap }, ...row(-20, 3, 44, 24), ...arc(gap, 4, 160, 36)], length: gap + 80 };
  },
  twinOvens: (v) => ({ items: [{ kind: KIND_OVEN, dx: 0 }, { kind: KIND_OVEN, dx: 112 }, ...arc(56, 6, 172, 36)], length: 170 + v * 0.1 }),
  gauntlet: (v) => {
    const gap = v * 0.82 + 100;
    return {
      items: [{ kind: KIND_KNIFE, dx: 0 }, { kind: KIND_FLYKNIFE, dx: gap * 0.9 }, { kind: KIND_OVEN, dx: gap * 1.9 }, ...arc(0, 3, 150, 36), ...arc(gap * 1.9, 4, 160, 36)],
      length: gap * 1.9 + 80,
    };
  },
};

// Which patterns each stage may draw from, with weights; flying knives wait until 70 m.
const MENU = [
  { knife: 3, oven: 3, cornRow: 2, flyKnife: 2 },
  { knife: 2, oven: 2, cornRow: 1, flyKnife: 2, knifePair: 2, ovenThenKnife: 2, duckThenJump: 2 },
  { knife: 1, oven: 1, flyKnife: 1, knifePair: 2, ovenThenKnife: 2, duckThenJump: 2, twinOvens: 2, gauntlet: 3, cornRow: 1 },
];

export function createCourse(random) {
  let cursor = 0;
  let last = '';

  function pick(stage, metres) {
    const menu = MENU[Math.min(stage, MENU.length - 1)];
    let total = 0;
    const choices = [];
    for (const name of Object.keys(menu)) {
      if (name === last || (name === 'flyKnife' && metres < 70)) continue;
      choices.push(name);
      total += menu[name];
    }
    let roll = random() * total;
    for (const name of choices) {
      roll -= menu[name];
      if (roll <= 0) return name;
    }
    return choices[0];
  }

  return {
    reset() {
      cursor = 650; // a calm start: time to hear the farmer and get running
      last = '';
    },
    /**
     * Run the spawner for `dx` px of scrolling. New things are appended to `out` as
     * { kind, x } with x the screen position; returns whether a flying knife was added.
     */
    update(state, dx, out) {
      cursor -= dx;
      if (cursor > 0) return false;
      const metres = state.distance / PX_PER_M;
      const stage = state.stage;
      const name = pick(stage, metres);
      const built = PATTERNS[name](state.speed);
      const spawnX = FIELD.width + 70;
      const ground = state.distance + (spawnX - TURKEY.x);
      // Nothing may be placed near the fence: the last stretch is clear running.
      if (ground + built.length > GOAL_PX - 420) {
        cursor = 1e9;
        return false;
      }
      let warned = false;
      for (const item of built.items) {
        const extra = item.kind === KIND_FLYKNIFE ? 120 : 0;
        out.push({ kind: item.kind, x: spawnX + item.dx + extra, h: item.h });
        if (item.kind === KIND_FLYKNIFE) warned = true;
      }
      last = name;
      const seconds = 0.78 + random() * 0.36 - 0.07 * stage;
      cursor = built.length + state.speed * seconds + 60;
      return warned;
    },
  };
}
