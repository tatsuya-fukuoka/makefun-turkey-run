// The screenshot scenes behind ?shot=start|play|end|escaped. Each one plays the real rules
// forward from a fresh world, steered by a small autopilot (the pilot reads the course ahead and
// jumps, flaps or ducks like a player would), so the frame is what a real run looks like and the
// same seed always gives the same frame. A "clumsy" pilot misses some dangers, which is how the
// caught ending is staged; a careful one reaches the fence.

import { PX_PER_M, STEP, TURKEY } from './config.js';
import { KIND_CORN, KIND_FLYKNIFE, KIND_OVEN } from './course.js';
import { createRandom } from './random.js';
import { PHASE_RUN } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './screens.js';

const TITLE_SECONDS = 3;
const LIMIT_SECONDS = 400;

/** A pilot: call decide(state) every step; it returns the held controls and presses the jump itself. */
function createPilot(world, seed, clumsiness) {
  const random = createRandom(seed + 77);
  const ignored = new WeakSet();
  const trigger = new WeakMap();

  return function decide(state) {
    const t = state.turkey;
    const held = { jump: t.vy >= 0, duck: false };
    const front = t.x + TURKEY.width / 2;
    const rear = t.x - TURKEY.width / 2;
    for (const item of state.items) {
      if (item.kind === KIND_CORN || item.hit) continue;
      const left = item.x - item.hitW / 2;
      const right = item.x + item.hitW / 2;
      if (right < rear - 4) continue;
      if (!trigger.has(item)) {
        trigger.set(item, (random() - 0.5) * 0.05);
        if (state.distance / PX_PER_M > 40 && random() < clumsiness) ignored.add(item);
      }
      if (ignored.has(item)) continue;
      const closing = state.speed + (item.extra ?? 0);
      const gap = (left - front) / closing;
      if (item.kind === KIND_FLYKNIFE) {
        if (gap < 0.12) held.duck = true;
        continue;
      }
      const span = item.hitW + TURKEY.width;
      const window = 0.47 - span / state.speed;
      const lead = 0.1 + Math.max(0, window) / 2 + trigger.get(item);
      if (t.h <= 0 && gap > 0 && gap < lead) world.pressJump();
      else if (t.h > 0 && gap < 0.06 && right > rear && t.h < item.bottom + item.hitH + 8 && t.vy < 300 && t.flaps > 0) world.pressJump();
      if (gap > 0.6) break;
    }
    return held;
  };
}

function run(world, pilot, until) {
  for (let i = 0; i < LIMIT_SECONDS / STEP; i += 1) {
    world.step(STEP, pilot(world.state));
    if (until(world.state)) return true;
  }
  return false;
}

/** How photogenic a moment of a run is: mid-air in the orchard with dangers and corn ahead and the farmer close behind. */
function appeal(state) {
  const metres = state.distance / PX_PER_M;
  if (state.phase !== PHASE_RUN || metres < 280 || metres > 540) return 0;
  let points = 1;
  if (state.turkey.h > 50) points += 3;
  if (state.turkey.stun <= 0) points += 1;
  if (state.combo >= 2) points += 1;
  if (state.farmer.gap > 100 && state.farmer.gap < 275) points += 3;
  const dangers = state.items.filter((item) => item.kind !== KIND_CORN && item.x > 420 && item.x < 900);
  points += Math.min(2, dangers.length) * 2 + dangers.filter((item) => item.kind === KIND_OVEN).length * 3;
  if (state.items.filter((item) => item.kind === KIND_CORN && item.x > 330 && item.x < 900).length >= 3) points += 2;
  return points;
}

/**
 * Play the course once to find the most photogenic step, then play it again to that step: the
 * run is deterministic for a seed, so the second pass lands on the same frame.
 */
function playToBestMoment(world, seed, makePilot) {
  let bestStep = 0;
  let bestAppeal = -1;
  const steps = (LIMIT_SECONDS / STEP) | 0;
  let pilot = makePilot();
  for (let i = 0; i < steps; i += 1) {
    world.step(STEP, pilot(world.state));
    const points = appeal(world.state);
    if (points > bestAppeal) {
      bestAppeal = points;
      bestStep = i;
    }
    if (world.state.phase !== PHASE_RUN || world.state.distance / PX_PER_M > 540) break;
  }
  world.reset(seed);
  pilot = makePilot();
  for (let i = 0; i <= bestStep; i += 1) world.step(STEP, pilot(world.state));
}

/**
 * Set `world` to the named scene (start, play, end or escaped; any other name is start) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world, seed) {
  world.reset(seed);
  if (name === 'play') {
    playToBestMoment(world, seed, () => createPilot(world, seed, 0.25));
    return { screen: SCREEN_PLAY, best: 0, newBest: false };
  }
  if (name === 'end' || name === 'escaped') {
    run(world, createPilot(world, seed, name === 'end' ? 0.3 : 0), (state) => state.finaleDone);
    const state = world.state;
    return { screen: SCREEN_OVER, best: state.score, newBest: true };
  }
  for (let i = 0; i < TITLE_SECONDS / STEP; i += 1) world.idle(STEP);
  return { screen: SCREEN_TITLE, best: 0, newBest: false };
}
