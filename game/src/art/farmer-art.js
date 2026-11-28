// The farmer, big and hungry: straw hat, red moustache, plaid shirt, blue overalls, and a
// napkin tucked into his collar. He runs with a carving fork and knife held out in front, and
// reaches farther the closer he gets (`lunge`). Drawn from the feet, facing right.

function limb(ctx, x1, y1, x2, y2, width, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function boot(ctx, x, y) {
  ctx.fillStyle = '#4a2c17';
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 14);
  ctx.lineTo(x + 7, y - 14);
  ctx.lineTo(x + 20, y - 2);
  ctx.quadraticCurveTo(x + 21, y + 3, x + 15, y + 3);
  ctx.lineTo(x - 10, y + 3);
  ctx.closePath();
  ctx.fill();
}

/** o: x, y (feet), t (run clock), lunge (0..1), bonk (0..1, dazed against the fence), scale. */
export function drawFarmer(ctx, o) {
  const { x, y, t = 0, lunge = 0, bonk = 0, scale = 1 } = o;
  const phase = t;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = bonk > 0 ? 0 : Math.abs(Math.sin(phase)) * -5;
  const lean = 0.12 + lunge * 0.2 - bonk * 0.3;
  const swing = bonk > 0 ? 0 : Math.sin(phase);

  // Back leg and boot.
  const backFoot = -22 - swing * 26;
  limb(ctx, -8, -66, backFoot, -14 - Math.max(0, -Math.cos(phase)) * 14, 17, '#244a82');
  boot(ctx, backFoot, -Math.max(0, -Math.cos(phase)) * 14);

  ctx.translate(0, bob);
  ctx.rotate(lean);
  // Torso: shirt and overalls.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.roundRect(-26, -128, 52, 66, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(80, 10, 10, 0.45)';
  ctx.lineWidth = 3;
  for (let i = -18; i <= 18; i += 12) {
    ctx.beginPath();
    ctx.moveTo(i, -126);
    ctx.lineTo(i, -64);
    ctx.stroke();
  }
  for (let j = -116; j < -66; j += 12) {
    ctx.beginPath();
    ctx.moveTo(-25, j);
    ctx.lineTo(25, j);
    ctx.stroke();
  }
  ctx.fillStyle = '#2f5d9e';
  ctx.beginPath();
  ctx.roundRect(-27, -92, 54, 40, 8);
  ctx.fill();
  ctx.fillRect(-20, -124, 9, 36);
  ctx.fillRect(10, -124, 9, 36);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(-15, -88, 3.4, 0, Math.PI * 2);
  ctx.arc(15, -88, 3.4, 0, Math.PI * 2);
  ctx.fill();
  // Napkin tucked into the collar.
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.moveTo(-9, -126);
  ctx.lineTo(13, -126);
  ctx.lineTo(7, -104);
  ctx.lineTo(-3, -104);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d9c8a8';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Head.
  ctx.fillStyle = '#f1b98b';
  ctx.beginPath();
  ctx.arc(2, -150, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8967a';
  ctx.beginPath();
  ctx.arc(26, -146, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8967a';
  ctx.beginPath();
  ctx.arc(-18, -146, 5, 0, Math.PI * 2);
  ctx.fill();
  // Moustache.
  ctx.fillStyle = '#b5532a';
  ctx.beginPath();
  ctx.ellipse(14, -138, 14, 5.5, 0.1, 0, Math.PI * 2);
  ctx.fill();
  // Eyes (angry brows), mouth open and hungry.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(12, -155, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b1b1b';
  ctx.beginPath();
  if (bonk > 0) {
    ctx.moveTo(8, -158);
    ctx.lineTo(16, -151);
    ctx.moveTo(16, -158);
    ctx.lineTo(8, -151);
    ctx.strokeStyle = '#1b1b1b';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.arc(14, -155, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#4a2a14';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(4, -166);
  ctx.lineTo(19, -160);
  ctx.stroke();
  ctx.fillStyle = '#6b1d1d';
  ctx.beginPath();
  ctx.ellipse(12, -130, 7, 4 + lunge * 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e5c76b';
  ctx.beginPath();
  ctx.ellipse(2, -168, 38, 8, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-18, -170);
  ctx.quadraticCurveTo(-14, -198, 2, -198);
  ctx.quadraticCurveTo(20, -198, 22, -170);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b3401e';
  ctx.fillRect(-18, -178, 40, 7);
  ctx.strokeStyle = '#a98a38';
  ctx.lineWidth = 1.4;
  for (let i = -30; i < 36; i += 7) {
    ctx.beginPath();
    ctx.moveTo(i, -168);
    ctx.lineTo(i + 3, -165);
    ctx.stroke();
  }

  // Front arm reaching with fork and carving knife.
  const reach = 20 + lunge * 38;
  const armY = -100 - lunge * 14 + (bonk > 0 ? 8 : swing * -4);
  limb(ctx, 14, -112, 22 + reach, armY, 14, '#c0392b');
  ctx.fillStyle = '#f1b98b';
  ctx.beginPath();
  ctx.arc(26 + reach, armY, 8.5, 0, Math.PI * 2);
  ctx.fill();
  const hx = 26 + reach;
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(hx - 10, armY + 6);
  ctx.lineTo(hx + 14, armY - 6);
  ctx.stroke();
  // Fork tines.
  ctx.strokeStyle = '#d8dde3';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(hx + 12, armY - 6 + i * 5);
    ctx.lineTo(hx + 34, armY - 12 + i * 5);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(hx + 12, armY - 11);
  ctx.lineTo(hx + 12, armY - 1);
  ctx.stroke();
  // Back arm swinging.
  limb(ctx, -14, -112, -34 - swing * 10, -86 + swing * 12, 13, '#a82e22');
  ctx.rotate(-lean);
  ctx.translate(0, -bob);

  // Front leg and boot.
  const frontFoot = 14 + swing * 28;
  const lift = Math.max(0, Math.cos(phase)) * 14;
  limb(ctx, 6, -66, frontFoot, -14 - lift, 18, '#2f5d9e');
  boot(ctx, frontFoot, -lift);
  ctx.restore();
}

/** A comic speech bubble with its tail pointing down-left to (x, y). */
export function drawBubble(ctx, text, x, y, size = 20) {
  ctx.save();
  ctx.font = `bold ${size}px "Trebuchet MS", Verdana, sans-serif`;
  const width = ctx.measureText(text).width + 28;
  const height = size + 22;
  ctx.translate(x, y);
  ctx.fillStyle = '#fffdf5';
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(0, -height - 18, width, height, 14);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18, -19);
  ctx.lineTo(8, 0);
  ctx.lineTo(38, -19);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(18, -18);
  ctx.lineTo(8, 0);
  ctx.lineTo(38, -18);
  ctx.stroke();
  ctx.fillStyle = '#fffdf5';
  ctx.fillRect(19, -21, 18, 5);
  ctx.fillStyle = '#3a2410';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 14, -height / 2 - 18);
  ctx.restore();
}
