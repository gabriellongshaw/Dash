import { lerp } from '../../../core/utils.js';
import { bodyPath, shine } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawChick(ctx, g) {
  const { w, h, pose } = g;
  const top = -h / 2;
  ctx.fillStyle = g.body;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 2, top + lerp(18, 13, pose));
  ctx.lineTo(-w / 2 - 6, top + lerp(12, 8, pose));
  ctx.lineTo(-w / 2 + 2, top + lerp(26, 19, pose));
  ctx.closePath();
  ctx.fill();
  if (!g.hat) {
    ctx.strokeStyle = g.body;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (const [dx, dy] of [[-4, -5], [0, -8], [4, -5]]) {
      ctx.beginPath();
      ctx.moveTo(w / 2 - 14 + dx * 0.3, top + 1);
      ctx.quadraticCurveTo(w / 2 - 14 + dx, top + dy, w / 2 - 12 + dx * 1.4, top + dy - 2);
      ctx.stroke();
    }
  }
  bodyPath(ctx, g, lerp(16, 14, pose));
  ctx.fill();
  shine(ctx, g);
  ctx.fillStyle = g.dark;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.ellipse(-4, top + g.bodyH * 0.6, 7, lerp(6, 4.5, pose), -0.25 + Math.sin(g.time * 14) * 0.1, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  const ey = top + lerp(11, 8, pose);
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(w / 2 - 14, ey, 2.6, 0, TAU);
  ctx.arc(w / 2 - 6, ey, 2.6, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w / 2 - 13.2, ey - 1, 0.9, 0, TAU);
  ctx.arc(w / 2 - 5.2, ey - 1, 0.9, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 12, ey + 3.5);
  ctx.lineTo(w / 2 - 1, ey + 5);
  ctx.lineTo(w / 2 - 12, ey + 8);
  ctx.closePath();
  ctx.fill();
}