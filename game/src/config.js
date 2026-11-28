// Every tunable number of Gobble Getaway in one place: the field, the turkey's physics, the farmer,
// the obstacle sizes, the run's length and the three stages. Distances are in canvas pixels
// (a 960 x 540 field), speeds in pixels per second, times in seconds.

export const FIELD = { width: 960, height: 540, ground: 452 };
export const STEP = 1 / 60;
export const BEST_KEY = 'gobble-getaway-best';

/** One metre on the HUD is this many pixels of ground. */
export const PX_PER_M = 50;
/** Reaching the fence this many metres from the start is an escape. */
export const GOAL_M = 800;
export const GOAL_PX = GOAL_M * PX_PER_M;

export const TURKEY = {
  x: 310, // where on screen the turkey runs
  scale: 1.3, // the art is drawn this much larger than its 60 px design
  width: 46,
  height: 76,
  duckHeight: 38,
  headReach: 96, // how far above the feet a peck reaches when standing
  pickupHalfWidth: 42,
};

export const PHYSICS = {
  gravity: 2700,
  jump: 900,
  flap: 650,
  jumpCut: 380, // upward speed a jump is trimmed to when the button is let go early
  fastFall: 3200, // extra pull while down is held in the air
  coyote: 0.09,
  buffer: 0.13,
};

export const RUN = {
  baseSpeed: 330,
  speedPerMetre: 0.3,
  stunSpeed: 0.5, // fraction of speed left while stumbling
  stunTime: 0.5,
  invulnerable: 1.4,
};

export const FARMER = {
  startGap: 270,
  maxGap: 300,
  catchGap: 70,
  stumbleCost: 60,
  cornGain: 8,
  creepBase: 1.6, // px/s the farmer gains at the start...
  creepPerMetre: 0.008, // ...and per metre run
  lungeFrom: 170,
};

/** Hitbox and drawing sizes (hit sizes are a little kinder than the art). */
export const OBSTACLES = {
  oven: { w: 78, h: 90, hitW: 60, hitH: 80, bottom: 0 },
  knife: { w: 48, h: 74, hitW: 24, hitH: 64, bottom: 0 },
  flyknife: { w: 82, h: 18, hitW: 66, hitH: 14, bottom: 52, extraSpeed: 130 },
};
export const CORN = { w: 20, h: 32 };

export const STAGES = [
  { name: 'The Farmyard', from: 0 },
  { name: 'Pumpkin Orchard', from: 260 },
  { name: 'The Kitchen Garden', from: 540 },
];

export function stageAt(metres) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) if (metres >= STAGES[i].from) index = i;
  return index;
}

export function speedAt(metres) {
  return RUN.baseSpeed + RUN.speedPerMetre * metres;
}
