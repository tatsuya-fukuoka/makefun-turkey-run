// The parallax farm behind the run, from far to near: sky and sun, clouds, rolling hills, a row
// of farm buildings (a red barn and silo, then a pumpkin patch with a windmill, then the
// farmhouse kitchen with lit windows), autumn trees, a fence, the dirt track and drifting
// leaves. Each layer scrolls with the distance run at its own rate; what stands in a tile is
// decided by the stage the player will be in when it reaches them, so the scene changes as it
// scrolls in. The goal fence is drawn by drawGoalFence.

import { FIELD, GOAL_PX, PX_PER_M, TURKEY, stageAt } from '../config.js';

const W = FIELD.width;
const H = FIELD.height;
const HORIZON = 398;
const GRASS_TOP = 404;
const TRACK_TOP = 436;

// Sky colours as the player runs: [metres, top, bottom].
const SKY = [
  [0, [138, 200, 232], [255, 232, 176]],
  [220, [138, 200, 232], [255, 232, 176]],
  [310, [232, 160, 100], [255, 214, 150]],
  [500, [232, 160, 100], [255, 214, 150]],
  [590, [96, 72, 130], [250, 150, 84]],
  [800, [96, 72, 130], [250, 150, 84]],
];

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

const mix = (a, b, u) => a.map((v, i) => Math.round(v + (b[i] - v) * u));
const rgb = (c) => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
const smooth = (u) => u * u * (3 - 2 * u);

function skyAt(metres) {
  for (let i = 0; i < SKY.length - 1; i += 1) {
    const [m0, t0, b0] = SKY[i];
    const [m1, t1, b1] = SKY[i + 1];
    if (metres <= m1) {
      const u = smooth(Math.max(0, Math.min(1, (metres - m0) / (m1 - m0))));
      return { top: mix(t0, t1, u), bottom: mix(b0, b1, u), dusk: i >= 3 ? 1 : i === 2 ? u : 0 };
    }
  }
  const last = SKY[SKY.length - 1];
  return { top: last[1], bottom: last[2], dusk: 1 };
}

/** Call fn(k, screenX) for each tile of a layer that is on (or near) the screen. */
function eachTile(distance, factor, period, fn) {
  const shift = distance * factor;
  const first = Math.floor((shift - period) / period);
  for (let k = first; k <= first + Math.ceil((W + 2 * period) / period); k += 1) fn(k, k * period - shift);
}

/** The stage a tile of a layer belongs to: where in the run it reaches the turkey. */
function tileStage(k, period, factor) {
  const metres = (k * period - TURKEY.x) / factor / PX_PER_M;
  return metres > GOAL_PX / PX_PER_M ? 3 : stageAt(Math.max(0, metres));
}

function drawSky(ctx, sky, metres) {
  const gradient = ctx.createLinearGradient(0, 0, 0, HORIZON);
  gradient.addColorStop(0, rgb(sky.top));
  gradient.addColorStop(1, rgb(sky.bottom));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, HORIZON + 4);
  const progress = Math.min(1, metres / 800);
  const sunY = 120 + progress * 210;
  const glow = ctx.createRadialGradient(700, sunY, 10, 700, sunY, 150);
  glow.addColorStop(0, 'rgba(255, 244, 200, 0.9)');
  glow.addColorStop(1, 'rgba(255, 244, 200, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(500, sunY - 160, 400, 320);
  ctx.fillStyle = sky.dusk > 0.5 ? '#ffd78a' : '#fff6cf';
  ctx.beginPath();
  ctx.arc(700, sunY, 40 + progress * 14, 0, Math.PI * 2);
  ctx.fill();
}

function drawClouds(ctx, distance, sky) {
  ctx.fillStyle = `rgba(255, 255, 255, ${0.8 - sky.dusk * 0.35})`;
  eachTile(distance, 0.05, 430, (k, x) => {
    const y = 60 + hash(k) * 110;
    const size = 0.8 + hash(k + 9) * 0.7;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x + i * 26 * size, y + (i % 2) * 6, 34 * size, 15 * size, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function drawHills(ctx, distance, sky) {
  const far = mix(sky.bottom, [150, 120, 110], 0.55);
  const near = mix(sky.bottom, [120, 100, 60], 0.65);
  [[0.1, 0.0035, 38, far, 0], [0.18, 0.006, 26, near, 40]].forEach(([factor, freq, amp, colour, lift], layer) => {
    ctx.fillStyle = rgb(colour);
    ctx.beginPath();
    ctx.moveTo(0, HORIZON + 8);
    for (let x = 0; x <= W; x += 20) {
      const wx = x + distance * factor;
      ctx.lineTo(x, HORIZON - 34 - lift + Math.sin(wx * freq + layer * 2) * amp + Math.sin(wx * freq * 2.3) * amp * 0.35);
    }
    ctx.lineTo(W, HORIZON + 8);
    ctx.closePath();
    ctx.fill();
  });
}

function drawBarn(ctx, x, base) {
  ctx.fillStyle = '#9b2f27';
  ctx.fillRect(x, base - 82, 150, 82);
  ctx.fillStyle = '#6b221d';
  ctx.beginPath();
  ctx.moveTo(x - 10, base - 80);
  ctx.lineTo(x + 20, base - 118);
  ctx.lineTo(x + 130, base - 118);
  ctx.lineTo(x + 160, base - 80);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5ead0';
  ctx.fillRect(x + 50, base - 54, 50, 54);
  ctx.strokeStyle = '#9b2f27';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 50, base - 54, 50, 54);
  ctx.beginPath();
  ctx.moveTo(x + 50, base - 54);
  ctx.lineTo(x + 100, base);
  ctx.moveTo(x + 100, base - 54);
  ctx.lineTo(x + 50, base);
  ctx.stroke();
  ctx.fillStyle = '#f5ead0';
  ctx.fillRect(x + 66, base - 100, 18, 14);
  // Silo.
  ctx.fillStyle = '#b8bcc2';
  ctx.fillRect(x + 168, base - 112, 36, 112);
  ctx.fillStyle = '#8d939b';
  ctx.beginPath();
  ctx.ellipse(x + 186, base - 112, 18, 12, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x + 192, base - 108, 6, 108);
}

function drawPumpkinPatch(ctx, x, base, time) {
  // Windmill.
  ctx.fillStyle = '#8c5a38';
  ctx.beginPath();
  ctx.moveTo(x + 30, base);
  ctx.lineTo(x + 54, base);
  ctx.lineTo(x + 49, base - 86);
  ctx.lineTo(x + 35, base - 86);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(x + 42, base - 88);
  ctx.rotate(time * 0.8);
  ctx.fillStyle = '#f0e2c0';
  for (let i = 0; i < 4; i += 1) {
    ctx.rotate(Math.PI / 2);
    ctx.fillRect(-3, -50, 7, 50);
  }
  ctx.restore();
  // Scarecrow.
  ctx.strokeStyle = '#6b4a2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 130, base);
  ctx.lineTo(x + 130, base - 70);
  ctx.moveTo(x + 105, base - 56);
  ctx.lineTo(x + 155, base - 56);
  ctx.stroke();
  ctx.fillStyle = '#b3401e';
  ctx.fillRect(x + 114, base - 62, 32, 26);
  ctx.fillStyle = '#e8c58a';
  ctx.beginPath();
  ctx.arc(x + 130, base - 76, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3320';
  ctx.fillRect(x + 118, base - 86, 24, 4);
  ctx.fillRect(x + 123, base - 98, 14, 12);
  // Pumpkins and hay.
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i % 2 ? '#e8741c' : '#f08f35';
    ctx.beginPath();
    ctx.ellipse(x + 190 + i * 24, base - 9 - (i % 3) * 3, 14, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#d9b54e';
  ctx.beginPath();
  ctx.roundRect(x + 330, base - 36, 56, 36, 10);
  ctx.fill();
}

function drawFarmhouse(ctx, x, base, time, k) {
  ctx.fillStyle = '#f0e0bd';
  ctx.fillRect(x, base - 90, 190, 90);
  ctx.fillStyle = '#5a3426';
  ctx.beginPath();
  ctx.moveTo(x - 14, base - 88);
  ctx.lineTo(x + 95, base - 150);
  ctx.lineTo(x + 204, base - 88);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a4a36';
  ctx.fillRect(x + 150, base - 146, 18, 40);
  for (let i = 0; i < 3; i += 1) {
    const age = (time * 0.4 + i / 3 + k * 0.17) % 1;
    ctx.fillStyle = `rgba(230, 230, 235, ${0.65 * (1 - age)})`;
    ctx.beginPath();
    ctx.arc(x + 159 + age * 40, base - 150 - age * 60, 8 + age * 14, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const wx of [20, 125]) {
    ctx.fillStyle = '#ffcf5c';
    ctx.fillRect(x + wx, base - 70, 40, 34);
    ctx.fillStyle = '#6a4a3a';
    ctx.fillRect(x + wx + 19, base - 70, 3, 34);
    ctx.fillRect(x + wx, base - 54, 40, 3);
  }
  ctx.fillStyle = '#7a4a36';
  ctx.fillRect(x + 78, base - 56, 34, 56);
  ctx.fillStyle = '#ffcf5c';
  ctx.beginPath();
  ctx.arc(x + 105, base - 28, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // A glowing "kitchen" sign over the door.
  ctx.fillStyle = '#b3401e';
  ctx.fillRect(x + 72, base - 74, 46, 13);
  ctx.fillStyle = '#fff2c9';
  ctx.font = 'bold 10px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KITCHEN', x + 95, base - 64);
}

function drawTrees(ctx, distance) {
  const palette = ['#d9602b', '#e8a33d', '#b8421f', '#c9892f', '#8c9a3b'];
  eachTile(distance, 0.42, 300, (k, x) => {
    const r = hash(k * 3.1);
    if (r < 0.25) return;
    const base = GRASS_TOP + 18;
    const size = 0.8 + hash(k + 4) * 0.5;
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(x - 5 * size, base - 56 * size, 10 * size, 56 * size);
    const colour = palette[Math.floor(hash(k * 7.7) * palette.length)];
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(x, base - 76 * size, 38 * size, 0, Math.PI * 2);
    ctx.arc(x - 26 * size, base - 58 * size, 26 * size, 0, Math.PI * 2);
    ctx.arc(x + 26 * size, base - 58 * size, 26 * size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 220, 140, 0.25)';
    ctx.beginPath();
    ctx.arc(x - 10 * size, base - 86 * size, 18 * size, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawFence(ctx, distance) {
  const base = TRACK_TOP + 2;
  ctx.fillStyle = '#9a6b3f';
  eachTile(distance, 0.7, 100, (k, x) => {
    ctx.fillRect(x - 5, base - 44, 10, 44);
  });
  eachTile(distance, 0.7, 100, (k, x) => {
    ctx.fillRect(x, base - 36, 100, 6);
    ctx.fillRect(x, base - 18, 100, 6);
  });
}

function drawGround(ctx, distance, sky) {
  const grass = ctx.createLinearGradient(0, GRASS_TOP, 0, TRACK_TOP);
  grass.addColorStop(0, rgb(mix([150, 160, 60], sky.bottom, 0.1 + sky.dusk * 0.1)));
  grass.addColorStop(1, rgb(mix([110, 130, 45], sky.top, 0.05 + sky.dusk * 0.2)));
  ctx.fillStyle = grass;
  ctx.fillRect(0, GRASS_TOP, W, TRACK_TOP - GRASS_TOP + 4);
  const track = ctx.createLinearGradient(0, TRACK_TOP, 0, H);
  track.addColorStop(0, rgb(mix([196, 146, 84], sky.top, sky.dusk * 0.18)));
  track.addColorStop(1, rgb(mix([140, 94, 52], sky.top, sky.dusk * 0.3)));
  ctx.fillStyle = track;
  ctx.fillRect(0, TRACK_TOP, W, H - TRACK_TOP);
  ctx.fillStyle = 'rgba(95, 55, 25, 0.35)';
  eachTile(distance, 1, 150, (k, x) => {
    const y = TRACK_TOP + 16 + hash(k * 5.3) * (H - TRACK_TOP - 30);
    ctx.beginPath();
    ctx.ellipse(x, y, 34 + hash(k) * 30, 3 + hash(k + 2) * 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = 'rgba(255, 235, 190, 0.35)';
  eachTile(distance, 1, 90, (k, x) => {
    ctx.beginPath();
    ctx.arc(x, TRACK_TOP + 10 + hash(k * 2.2) * (H - TRACK_TOP - 20), 2 + hash(k) * 2, 0, Math.PI * 2);
    ctx.fill();
  });
  // Grass tufts along the track's top edge.
  ctx.strokeStyle = '#6b7f2a';
  ctx.lineWidth = 2.5;
  eachTile(distance, 1, 70, (k, x) => {
    const tx = x + hash(k) * 40;
    ctx.beginPath();
    ctx.moveTo(tx - 5, TRACK_TOP + 3);
    ctx.lineTo(tx - 7, TRACK_TOP - 9);
    ctx.moveTo(tx, TRACK_TOP + 3);
    ctx.lineTo(tx, TRACK_TOP - 12);
    ctx.moveTo(tx + 5, TRACK_TOP + 3);
    ctx.lineTo(tx + 8, TRACK_TOP - 8);
    ctx.stroke();
  });
}

function drawForeground(ctx, distance) {
  eachTile(distance, 1.35, 520, (k, x) => {
    const r = hash(k * 9.1);
    const y = H + 6;
    if (r < 0.34) {
      ctx.fillStyle = '#e8741c';
      ctx.beginPath();
      ctx.ellipse(x, y - 8, 34, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4f7a2c';
      ctx.fillRect(x - 4, y - 38, 8, 12);
    } else if (r < 0.67) {
      ctx.fillStyle = '#d9b54e';
      ctx.beginPath();
      ctx.roundRect(x - 40, y - 46, 80, 50, 12);
      ctx.fill();
      ctx.strokeStyle = '#a98a38';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 14, y - 46);
      ctx.lineTo(x - 14, y);
      ctx.moveTo(x + 14, y - 46);
      ctx.lineTo(x + 14, y);
      ctx.stroke();
    }
  });
}

function drawLeaves(ctx, distance, time) {
  const colours = ['#d9602b', '#e8a33d', '#b8421f', '#c9892f'];
  for (let i = 0; i < 16; i += 1) {
    const speed = 40 + hash(i) * 50;
    const x = (((hash(i * 3.3) * (W + 200) - time * speed - distance * 0.6) % (W + 200)) + (W + 200)) % (W + 200) - 100;
    const y = (hash(i * 5.7) * (HORIZON + 40) + time * (20 + hash(i + 1) * 30)) % (HORIZON + 80);
    ctx.save();
    ctx.translate(x, y + Math.sin(time * 2 + i) * 10);
    ctx.rotate(time * (1 + hash(i)) + i);
    ctx.fillStyle = colours[i % 4];
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawBackdrop(ctx, distance, time) {
  const metres = distance / PX_PER_M;
  const sky = skyAt(metres);
  drawSky(ctx, sky, metres);
  drawClouds(ctx, distance, sky);
  drawHills(ctx, distance, sky);
  const period = 1000;
  eachTile(distance, 0.25, period, (k, x) => {
    const stage = tileStage(k, period, 0.25);
    const base = GRASS_TOP + 10;
    if (stage === 0 && hash(k) > 0.15) drawBarn(ctx, x, base);
    else if (stage === 1) drawPumpkinPatch(ctx, x, base, time);
    else if (stage === 2) drawFarmhouse(ctx, x, base, time, k);
  });
  drawTrees(ctx, distance);
  drawGround(ctx, distance, sky);
  drawFence(ctx, distance);
  if (sky.dusk > 0) {
    ctx.fillStyle = `rgba(70, 30, 90, ${0.16 * sky.dusk})`;
    ctx.fillRect(0, 0, W, H);
  }
}

export function drawBackdropFront(ctx, distance, time) {
  drawForeground(ctx, distance);
  drawLeaves(ctx, distance, time);
}

/** The goal fence: a tall plank wall with a turkey-sized door and a FREE RANGE sign over a meadow. */
export function drawGoalFence(ctx, screenX, time) {
  if (screenX > W + 400 || screenX < -300) return;
  const top = FIELD.ground - 190;
  const left = screenX - 80;
  // The meadow past the fence.
  ctx.fillStyle = '#8fc04a';
  ctx.fillRect(left + 140, TRACK_TOP - 30, W + 400, H);
  ctx.fillStyle = '#a9d55f';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(left + 170 + i * 150, TRACK_TOP + 20 + (i % 3) * 30, 90, 6);
  ctx.fillStyle = '#b07a46';
  ctx.fillRect(left, top, 140, FIELD.ground + 40 - top);
  ctx.strokeStyle = '#6e4725';
  ctx.lineWidth = 3;
  for (let x = left; x <= left + 140; x += 20) {
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, FIELD.ground + 40);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(left - 8, top - 10, 156, 14);
  // The turkey door.
  const doorway = ctx.createLinearGradient(0, FIELD.ground - 96, 0, FIELD.ground + 40);
  doorway.addColorStop(0, '#fff7c2');
  doorway.addColorStop(1, '#a9d55f');
  ctx.fillStyle = doorway;
  ctx.beginPath();
  ctx.moveTo(left + 38, FIELD.ground + 40);
  ctx.lineTo(left + 38, FIELD.ground - 54);
  ctx.quadraticCurveTo(left + 70, FIELD.ground - 96, left + 102, FIELD.ground - 54);
  ctx.lineTo(left + 102, FIELD.ground + 40);
  ctx.closePath();
  ctx.fill();
  // Sign.
  ctx.fillStyle = '#fff3d1';
  ctx.strokeStyle = '#6e4725';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(left - 6, top - 74, 152, 54, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b3401e';
  ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREE RANGE', left + 70, top - 40);
  ctx.fillStyle = '#4f7a2c';
  ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('turkeys only', left + 70, top - 24);
  // Bunting.
  const colours = ['#e07a1f', '#f2b632', '#b3401e', '#6bbf59'];
  for (let i = 0; i < 7; i += 1) {
    ctx.fillStyle = colours[i % 4];
    const x = left - 6 + i * 25;
    ctx.beginPath();
    ctx.moveTo(x, top - 8 + Math.sin(time * 3 + i) * 1.5);
    ctx.lineTo(x + 20, top - 8);
    ctx.lineTo(x + 10, top + 12);
    ctx.closePath();
    ctx.fill();
  }
}
