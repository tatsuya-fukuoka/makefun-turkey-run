// The turkey, drawn from canvas shapes: a fan of autumn tail feathers, a round brown body with
// a flapping wing, a long blue neck and head with beak, snood and wattle, and kicking orange
// legs. Everything is positioned from the feet, facing right; poses change with how the turkey
// is moving (running, jumping, ducking, stunned, grabbed) and its mood.

const TAIL_COLOURS = ['#7b3f1a', '#e07a1f', '#f2b632', '#b3401e', '#2f7d4f', '#e07a1f', '#f2b632', '#b3401e', '#7b3f1a'];

function feather(ctx, angle, length, width, colour, pivotX, pivotY) {
  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, -length * 0.55, width, length * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 200, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, -length * 0.88, width * 0.55, width * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(60, 25, 10, 0.55)';
  ctx.beginPath();
  ctx.arc(0, -length * 0.88, width * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function leg(ctx, hipX, footX, footLift, tucked) {
  const hipY = -20;
  const footY = tucked ? -12 : -footLift;
  const kneeX = (hipX + footX) / 2 + 5;
  const kneeY = (hipY + footY) / 2 + 2;
  ctx.strokeStyle = '#e29a1c';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeX, kneeY);
  ctx.lineTo(footX, footY);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(footX - 5, footY + 1);
  ctx.lineTo(footX + 10, footY + 1);
  ctx.moveTo(footX, footY + 1);
  ctx.lineTo(footX + 8, footY - 3);
  ctx.stroke();
}

function eye(ctx, x, y, mood, stunned) {
  if (stunned) {
    ctx.strokeStyle = '#2b1608';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 3, y - 3);
    ctx.lineTo(x + 3, y + 3);
    ctx.moveTo(x + 3, y - 3);
    ctx.lineTo(x - 3, y + 3);
    ctx.stroke();
    return;
  }
  if (mood === 'happy') {
    ctx.strokeStyle = '#2b1608';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(x, y + 2, 3.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    return;
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x, y, mood === 'scared' ? 4.8 : 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b1608';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#1b0f06';
  ctx.beginPath();
  ctx.arc(x + 1.2, y + 0.4, mood === 'scared' ? 1.5 : 2, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * o: x, y (feet), t (animation clock), air, vy (up positive), duck (0..1), stun (seconds left),
 * peck (0..1), flap (0..1), scale, mood ('run', 'scared', 'happy'), grabbed.
 */
export function drawTurkey(ctx, o) {
  const { x, y, t = 0, air = false, vy = 0, duck = 0, stun = 0, peck = 0, flap = 0, scale = 1, mood = 'run', grabbed = false } = o;
  const phase = t * 20;
  const stunned = stun > 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (stunned) ctx.rotate(Math.sin(t * 60) * 0.1);
  if (air && !grabbed) ctx.rotate(Math.max(-0.35, Math.min(0.35, -vy * 0.00035)));
  const bob = air || stunned ? 0 : Math.abs(Math.sin(phase)) * -2.5;
  const bodyDrop = duck * 12;
  ctx.translate(0, bob + bodyDrop);

  // Legs behind the body.
  const kick = grabbed ? Math.sin(t * 50) : Math.sin(phase);
  const tucked = air && !grabbed;
  if (!stunned || grabbed) {
    leg(ctx, -3, tucked ? -9 : -3 - kick * 16, Math.max(0, Math.cos(phase)) * 9, tucked);
  }
  // Tail fan.
  const spread = (mood === 'scared' ? 1.06 : 1) * (air ? 1.08 : 1);
  const count = TAIL_COLOURS.length;
  for (let i = 0; i < count; i += 1) {
    const u = i / (count - 1);
    const flutter = Math.sin(t * 9 + i) * 0.04;
    const angle = (-1.78 + u * 1.7) * spread + flutter - duck * 0.25;
    const length = 40 - Math.abs(u - 0.5) * 12;
    feather(ctx, angle, length, 7.2, TAIL_COLOURS[i], -17, -38);
  }
  // Body: back, belly, wing.
  ctx.fillStyle = '#85502a';
  ctx.beginPath();
  ctx.ellipse(0, -35, 26, 20 - duck * 4, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98d52';
  ctx.beginPath();
  ctx.ellipse(8, -31, 16, 14 - duck * 3, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70, 35, 12, 0.5)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(10 + i * 5, -37 + i * 5, 5, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  const wingAngle = flap > 0 || grabbed ? -1.0 + Math.sin(t * 70) * 0.55 : tucked ? -0.5 : -0.25 + Math.sin(phase) * 0.28;
  ctx.save();
  ctx.translate(-6, -41);
  ctx.rotate(wingAngle);
  ctx.fillStyle = '#6a3b1c';
  ctx.beginPath();
  ctx.ellipse(-8, 3, 17, 8.5, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a5683a';
  ctx.beginPath();
  ctx.ellipse(-11, 5, 11, 4.4, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck and head.
  const dip = peck > 0 ? Math.sin(peck * Math.PI) * 15 : 0;
  const headX = 29 + duck * 6 + dip * 0.6;
  const headY = -63 + duck * 23 + dip + (mood === 'scared' && !duck ? Math.sin(t * 40) * 0.6 : 0);
  ctx.strokeStyle = '#5aa5cc';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, -46);
  ctx.quadraticCurveTo(22 + duck * 4, -54 + duck * 12, headX - 2, headY + 3);
  ctx.stroke();
  ctx.fillStyle = '#d62828';
  ctx.beginPath();
  ctx.ellipse(headX + 2, headY + 12, 4.4, 6.5, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5aa5cc';
  ctx.beginPath();
  ctx.arc(headX, headY, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5a300';
  ctx.beginPath();
  ctx.moveTo(headX + 8, headY - 3);
  ctx.lineTo(headX + 20, headY + 1.5);
  ctx.lineTo(headX + 8, headY + 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d62828';
  ctx.beginPath();
  ctx.ellipse(headX + 10, headY + 9, 2.8, 6.2, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(headX - 3, headY - 10, 3.2, 0, Math.PI * 2);
  ctx.arc(headX + 2, headY - 11, 2.8, 0, Math.PI * 2);
  ctx.fill();
  eye(ctx, headX + 3, headY - 2, mood, stunned);
  if (mood === 'scared' && !stunned) {
    ctx.strokeStyle = '#2b1608';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(headX - 1, headY - 10);
    ctx.lineTo(headX + 8, headY - 6);
    ctx.stroke();
  }

  // Near leg in front.
  if (!stunned || grabbed) leg(ctx, 7, tucked ? 11 : 7 + kick * 16, Math.max(0, -Math.cos(phase)) * 9, tucked);
  else leg(ctx, 4, 4, 0, false);
  ctx.restore();
}
