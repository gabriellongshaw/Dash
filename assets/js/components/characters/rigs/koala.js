import { lerp } from '../../../core/utils.js';
import { bodyPath, shine } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawKoala(ctx, g) {
  const { w, h, pose } = g;
  const top = -h / 2;
  if (!g.hat) {
    for (const ex of [-w * 0.2, w * 0.22]) {
      ctx.fillStyle = g.body;
      ctx.beginPath();
      ctx.arc(ex, top + 2, 8, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.arc(ex, top + 2.5, 4.6, 0, TAU);
      ctx.fill();
    }
  }
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(14, 13, pose));
  ctx.fill();
  shine(ctx, g);
  ctx.fillStyle = '#f1f5f9';
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.ellipse(0, top + g.bodyH - 5, w * 0.3, 4, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  const ey = top + lerp(11, 8, pose);
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(w / 2 - 15, ey, 2, 0, TAU);
  ctx.arc(w / 2 - 6.5, ey, 2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.ellipse(w / 2 - 10.5, ey + 5.5, 4.4, 5.6, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.ellipse(w / 2 - 11.8, ey + 3.6, 1.2, 0.8, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}