import { lerp } from '../../../core/utils.js';
import { bodyPath, shine } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawBear(ctx, g) {
  const { w, h, pose } = g;
  const top = -h / 2;
  if (!g.hat) {
    for (const ex of [-w * 0.18, w * 0.2]) {
      ctx.fillStyle = g.body;
      ctx.beginPath();
      ctx.arc(ex, top + 2, 6.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = g.dark;
      ctx.beginPath();
      ctx.arc(ex, top + 2.5, 3.4, 0, TAU);
      ctx.fill();
    }
  }
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(14, 13, pose));
  ctx.fill();
  shine(ctx, g);
  const ey = top + lerp(11, 8, pose);
  ctx.fillStyle = '#fef3c7';
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.ellipse(w / 2 - 6, ey + 6.5, 9, 7, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(w / 2 - 15, ey, 2.2, 0, TAU);
  ctx.arc(w / 2 - 7, ey, 2.2, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(w / 2 - 3.5, ey + 5, 3, 2.2, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(w / 2 - 6, ey + 7.5, 3, 0.3, Math.PI - 0.5);
  ctx.stroke();
}