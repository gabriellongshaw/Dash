import { lerp } from '../../../core/utils.js';
import { bodyPath } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawPanda(ctx, g) {
  const { w, h, pose } = g;
  const top = -h / 2;
  if (!g.hat) {
    ctx.fillStyle = g.dark;
    for (const ex of [-w * 0.18, w * 0.2]) {
      ctx.beginPath();
      ctx.arc(ex, top + 2, 6, 0, TAU);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#f8fafc';
  bodyPath(ctx, g, lerp(14, 13, pose));
  ctx.fill();
  ctx.fillStyle = g.dark;
  ctx.beginPath();
  ctx.roundRect(-w / 2, top + g.bodyH * 0.55, w, g.bodyH * 0.45, [0, 0, lerp(14, 13, pose), lerp(14, 13, pose)]);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(0, top + g.bodyH * 0.55, 5, 0, TAU);
  ctx.fill();
  const ey = top + lerp(11, 8, pose);
  ctx.fillStyle = g.dark;
  ctx.beginPath();
  ctx.ellipse(w / 2 - 15, ey, 4.2, 5.2, -0.3, 0, TAU);
  ctx.ellipse(w / 2 - 6.5, ey, 4.2, 5.2, 0.3, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w / 2 - 14.4, ey - 0.4, 1.4, 0, TAU);
  ctx.arc(w / 2 - 5.9, ey - 0.4, 1.4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.ellipse(w / 2 - 10, ey + 7, 2.8, 2, 0, 0, TAU);
  ctx.fill();
}