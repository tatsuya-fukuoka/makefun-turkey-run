// The roast turkey on a platter shown on the "dinner is served" screen: a golden bird with
// frilled drumsticks, parsley and cranberries. Drawn from the platter's centre.

export function drawPlatter(ctx, x, y, scale, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Platter.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 40, 130, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  const silver = ctx.createLinearGradient(0, 10, 0, 50);
  silver.addColorStop(0, '#f3f5f8');
  silver.addColorStop(1, '#8e97a3');
  ctx.fillStyle = silver;
  ctx.beginPath();
  ctx.ellipse(0, 28, 128, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d6dbe2';
  ctx.beginPath();
  ctx.ellipse(0, 24, 112, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  // Drumsticks.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 78, 4);
    ctx.rotate(side * 0.35);
    ctx.fillStyle = '#b8651f';
    ctx.beginPath();
    ctx.ellipse(0, -8, 17, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f3e5c3';
    ctx.fillRect(-4, 10, 8, 20);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    for (let i = -5; i <= 5; i += 1) ctx.rect(-8 + (i + 5) * 1.6, 28, 1.4, 11);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  const skin = ctx.createRadialGradient(-20, -40, 10, 0, -20, 90);
  skin.addColorStop(0, '#f0a640');
  skin.addColorStop(1, '#a8501a');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(0, -10, 84, 54, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 230, 160, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-24, -36, 34, 12, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(110, 50, 10, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(10, -4, 40, 0.2, Math.PI - 0.2);
  ctx.stroke();
  // Garnish.
  ctx.fillStyle = '#4f9a3a';
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.ellipse(-100 + i * 8, 26 + (i % 2) * 4, 9, 4, i, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(94 - i * 8, 28 - (i % 2) * 3, 9, 4, -i, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c4162a';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(-70 + i * 9, 30 + (i % 2) * 3, 5, 0, Math.PI * 2);
    ctx.arc(60 + i * 9, 30 - (i % 2) * 3, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Steam.
  for (let i = 0; i < 3; i += 1) {
    const age = (time * 0.6 + i / 3) % 1;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.5 * (1 - age)})`;
    ctx.beginPath();
    ctx.arc(-40 + i * 40 + Math.sin(age * 7 + i) * 6, -70 - age * 50, 10 + age * 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
