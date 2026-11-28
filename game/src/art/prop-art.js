// The things on the course, drawn from their bottom centre: the roasting oven (flames in the
// window, steam rising), the carving knife stuck in a pumpkin, the flying carving knife (with
// its warning marker at the screen edge) and the corn cob.

export function drawOven(ctx, x, y, time, seed = 0) {
  ctx.save();
  ctx.translate(x, y);
  // Legs and body.
  ctx.fillStyle = '#2a2a30';
  ctx.fillRect(-32, -8, 8, 8);
  ctx.fillRect(24, -8, 8, 8);
  ctx.fillStyle = '#d9d2bd';
  ctx.beginPath();
  ctx.roundRect(-38, -88, 76, 82, 10);
  ctx.fill();
  ctx.strokeStyle = '#6d6652';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Control panel with dials.
  ctx.fillStyle = '#2f6f73';
  ctx.fillRect(-34, -84, 68, 16);
  ctx.fillStyle = '#f4efe0';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(-24 + i * 16, -76, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-24 + i * 16, -76);
    ctx.lineTo(-24 + i * 16 + 3, -79);
    ctx.stroke();
  }
  // Door with a glowing window.
  ctx.fillStyle = '#b9b19a';
  ctx.beginPath();
  ctx.roundRect(-30, -62, 60, 48, 6);
  ctx.fill();
  const flicker = 0.75 + 0.25 * Math.sin(time * 14 + seed * 20);
  const glow = ctx.createLinearGradient(0, -56, 0, -24);
  glow.addColorStop(0, '#ffcf5c');
  glow.addColorStop(1, `rgba(240, 90, 20, ${flicker})`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.roundRect(-22, -56, 44, 28, 5);
  ctx.fill();
  // A roast silhouette in the window.
  ctx.fillStyle = 'rgba(120, 50, 10, 0.75)';
  ctx.beginPath();
  ctx.ellipse(0, -38, 13, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-16, -40, 5, 5);
  ctx.fillRect(11, -40, 5, 5);
  ctx.fillStyle = '#2a2a30';
  ctx.fillRect(-24, -23, 48, 5);
  // Steam puffs.
  for (let i = 0; i < 3; i += 1) {
    const age = (time * 0.9 + i / 3 + seed) % 1;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.55 * (1 - age)})`;
    ctx.beginPath();
    ctx.arc(-14 + i * 14 + Math.sin(age * 6 + i) * 4, -94 - age * 34, 6 + age * 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawKnifeInPumpkin(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Blade pointing up out of the pumpkin.
  const steel = ctx.createLinearGradient(-8, 0, 8, 0);
  steel.addColorStop(0, '#9aa3ad');
  steel.addColorStop(0.5, '#f4f7fa');
  steel.addColorStop(1, '#8a939d');
  ctx.fillStyle = steel;
  ctx.beginPath();
  ctx.moveTo(-8, -26);
  ctx.lineTo(-8, -58);
  ctx.quadraticCurveTo(-6, -72, 2, -76);
  ctx.lineTo(8, -26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5c646d';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.beginPath();
  ctx.moveTo(-3, -32);
  ctx.lineTo(-3, -62);
  ctx.stroke();
  // Pumpkin.
  ctx.fillStyle = '#e8741c';
  ctx.beginPath();
  ctx.ellipse(0, -14, 24, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f08f35';
  ctx.beginPath();
  ctx.ellipse(-10, -14, 11, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(10, -14, 11, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a84d0f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -14, 24, 15, 0, 0, Math.PI * 2);
  ctx.moveTo(0, -29);
  ctx.quadraticCurveTo(-8, -14, 0, 1);
  ctx.moveTo(0, -29);
  ctx.quadraticCurveTo(8, -14, 0, 1);
  ctx.stroke();
  // Knife handle sunk in the top, brass bolster.
  ctx.fillStyle = '#d4a017';
  ctx.fillRect(-9, -29, 18, 5);
  ctx.fillStyle = '#4a2c17';
  ctx.fillRect(-6, -27, 12, 6);
  ctx.restore();
}

/** The flying carving knife: point to the left, handle to the right, spinning a little. */
export function drawFlyingKnife(ctx, x, y, time, seed = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 18 + seed * 9) * 0.07);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(44, -8 + i * 8);
    ctx.lineTo(74 + i * 6, -8 + i * 8);
    ctx.stroke();
  }
  const steel = ctx.createLinearGradient(0, -9, 0, 9);
  steel.addColorStop(0, '#f6f9fc');
  steel.addColorStop(1, '#8a939d');
  ctx.fillStyle = steel;
  ctx.beginPath();
  ctx.moveTo(-42, 6);
  ctx.quadraticCurveTo(-18, -12, 16, -9);
  ctx.lineTo(16, 7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5c646d';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#d4a017';
  ctx.fillRect(16, -10, 6, 18);
  ctx.fillStyle = '#4a2c17';
  ctx.beginPath();
  ctx.roundRect(22, -8, 24, 14, 5);
  ctx.fill();
  ctx.fillStyle = '#d4a017';
  ctx.beginPath();
  ctx.arc(30, -1, 1.8, 0, Math.PI * 2);
  ctx.arc(39, -1, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The warning triangle shown at the right edge while a flying knife is on its way. */
export function drawWarning(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  const pulse = 1 + Math.sin(time * 20) * 0.1;
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#ffd23f';
  ctx.strokeStyle = '#3a1608';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(20, 14);
  ctx.lineTo(-20, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3a1608';
  ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, 11);
  ctx.restore();
}

export function drawCorn(ctx, x, y, time, seed = 0) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 5 + seed) * 2.5);
  ctx.rotate(0.35);
  ctx.fillStyle = '#5f9e3c';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.quadraticCurveTo(-13, 6, -9, 18);
  ctx.quadraticCurveTo(-2, 14, 0, 8);
  ctx.moveTo(0, 8);
  ctx.quadraticCurveTo(13, 6, 9, 18);
  ctx.quadraticCurveTo(2, 14, 0, 8);
  ctx.fill();
  ctx.fillStyle = '#f7c928';
  ctx.beginPath();
  ctx.ellipse(0, -2, 7.5, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9961a';
  for (let r = -3; r <= 2; r += 1) {
    for (let c = -1; c <= 1; c += 1) {
      ctx.beginPath();
      ctx.arc(c * 4.2, r * 4.2 - 2, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.beginPath();
  ctx.ellipse(-3, -8, 1.8, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
