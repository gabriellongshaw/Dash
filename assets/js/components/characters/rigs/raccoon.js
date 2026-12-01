import { lerp } from '../../../core/utils.js';
import { bodyPath, shine } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawRaccoon(ctx, g) {
  const { w, h, pose } = g;
  const top = -h / 2;
  ctx.save();
  ctx.translate(-w / 2 - 2, top + lerp(22, 16, pose));
  ctx.rotate(-0.6 + Math.sin(g.time * 8) * 0.12);
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.ellipse(-4, 0, 11, 5.5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1f2937';
  for (const bx of [-9, -3, 3]) {
    ctx.beginPath();
    ctx.ellipse(bx, 0, 2.4, 5.2, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  if (!g.hat) {
    for (const ex of [-w * 0.24, w * 0.12]) {
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(ex - 1, top + 4);
      ctx.lineTo(ex + 3, top - 8);
      ctx.lineTo(ex + 11, top + 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.moveTo(ex + 2, top + 3);
      ctx.lineTo(ex + 4, top - 3);
      ctx.lineTo(ex + 8, top + 3);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = '#94a3b8';
  bodyPath(ctx, g, lerp(13, 13, pose));
  ctx.fill();
  shine(ctx, g);
  const ey = top + lerp(11, 8, pose);
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.roundRect(w / 2 - 21, ey - 4.5, 21, 9, 4.5);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.ellipse(w / 2 - 6, ey + 7, 7, 5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w / 2 - 15, ey, 2.3, 0, TAU);
  ctx.arc(w / 2 - 7, ey, 2.3, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(w / 2 - 14.3, ey, 1.1, 0, TAU);
  ctx.arc(w / 2 - 6.3, ey, 1.1, 0, TAU);
  ctx.ellipse(w / 2 - 3, ey + 5, 2.4, 1.8, 0, 0, TAU);
  ctx.fill();
}