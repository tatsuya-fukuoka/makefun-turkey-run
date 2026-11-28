// Small drawing helpers for text, panels and buttons shared by the HUD and the screens.

export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

/** Text with a dark outline so it reads on any background. align: 'left', 'center' or 'right'. */
export function outlinedText(ctx, text, x, y, size, fill, align = 'left', outline = '#2b1608') {
  ctx.save();
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, size / 5);
  ctx.strokeStyle = outline;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function plainText(ctx, text, x, y, size, fill, align = 'left', weight = 'bold') {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function panel(ctx, x, y, w, h, fill = 'rgba(43, 22, 8, 0.78)', stroke = '#f2b632', radius = 14) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
  ctx.restore();
}

export function button(ctx, b, hot, time) {
  const pulse = b.primary ? 1 + Math.sin(time * 5) * 0.02 : 1;
  ctx.save();
  ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(30, 12, 2, 0.55)';
  ctx.beginPath();
  ctx.roundRect(-b.w / 2 + 3, -b.h / 2 + 6, b.w, b.h, 16);
  ctx.fill();
  const gradient = ctx.createLinearGradient(0, -b.h / 2, 0, b.h / 2);
  gradient.addColorStop(0, hot ? '#ffd35c' : b.primary ? '#f6b233' : '#8a5a30');
  gradient.addColorStop(1, hot ? '#f39a1d' : b.primary ? '#d9781a' : '#5f3a1c');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 16);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2b1608';
  ctx.stroke();
  ctx.restore();
  outlinedText(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.size ?? 28, '#fff8e6', 'center');
}

export function keyChip(ctx, label, x, y, width = 0) {
  ctx.save();
  ctx.font = `bold 15px ${FONT}`;
  const w = Math.max(width, ctx.measureText(label).width + 16);
  ctx.fillStyle = '#fff3d1';
  ctx.beginPath();
  ctx.roundRect(x, y - 13, w, 26, 6);
  ctx.fill();
  ctx.strokeStyle = '#5f3a1c';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#3a2410';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 1);
  ctx.restore();
  return w;
}
