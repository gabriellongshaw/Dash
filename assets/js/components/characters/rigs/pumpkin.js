import { lerp } from '../../../core/utils.js';
import { bodyPath, shine } from '../helpers.js';

export function drawPumpkin(ctx, g) {
  const { w, h, pose } = g;
  const top = -h / 2;
  if (!g.hat) {
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.roundRect(-2, top - 6, 5, 9, 2);
    ctx.fill();
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(3, top - 3);
    ctx.quadraticCurveTo(10, top - 6, 9, top + 1);
    ctx.stroke();
  }
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(16, 14, pose));
  ctx.fill();
  ctx.strokeStyle = g.dark;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (const rx of [-w * 0.22, 0, w * 0.22]) {
    ctx.moveTo(rx, top + 2);
    ctx.quadraticCurveTo(rx + (rx === 0 ? 0 : -rx * 0.3), top + g.bodyH * 0.5, rx, top + g.bodyH - 2);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
  shine(ctx, g);
  const ey = top + lerp(11, 8, pose);
  const glow = 0.8 + Math.sin(g.time * 7) * 0.2;
  ctx.fillStyle = '#fde047';
  ctx.globalAlpha = glow;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 17, ey + 3);
  ctx.lineTo(w / 2 - 13, ey - 4);
  ctx.lineTo(w / 2 - 9.5, ey + 3);
  ctx.closePath();
  ctx.moveTo(w / 2 - 8, ey + 3);
  ctx.lineTo(w / 2 - 4, ey - 4);
  ctx.lineTo(w / 2 - 0.5, ey + 3);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w / 2 - 17, ey + 8);
  ctx.lineTo(w / 2 - 13, ey + 10.5);
  ctx.lineTo(w / 2 - 10, ey + 8);
  ctx.lineTo(w / 2 - 7, ey + 10.5);
  ctx.lineTo(w / 2 - 4, ey + 8);
  ctx.lineTo(w / 2 - 1, ey + 10);
  ctx.lineTo(w / 2 - 2, ey + 12.5);
  ctx.lineTo(w / 2 - 6, ey + 11.5);
  ctx.lineTo(w / 2 - 10, ey + 12.5);
  ctx.lineTo(w / 2 - 14, ey + 11.5);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}