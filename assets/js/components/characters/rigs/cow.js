import { lerp } from '../../../core/utils.js';
import { bodyPath } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawCow(ctx, g) {
  const { w, h, pose } = g;
  const top = -h / 2;
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 1, top + lerp(26, 18, pose));
  ctx.quadraticCurveTo(-w / 2 - 8, top + 24, -w / 2 - 7, top + 14);
  ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(-w / 2 - 7, top + 14, 2.6, 0, TAU);
  ctx.fill();
  if (!g.hat) {
    ctx.fillStyle = '#fef3c7';
    for (const ex of [-w * 0.16, w * 0.16]) {
      ctx.beginPath();
      ctx.moveTo(ex - 2.5, top + 2);
      ctx.quadraticCurveTo(ex - 3, top - 5, ex + 0.5, top - 7);
      ctx.quadraticCurveTo(ex + 3, top - 4, ex + 2.5, top + 2);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = g.body;
  ctx.beginPath();
  ctx.ellipse(-w / 2 + 2, top + lerp(14, 10, pose), 7, 3.6, -0.3, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  bodyPath(ctx, g, lerp(14, 13, pose));
  ctx.fill();
  ctx.save();
  bodyPath(ctx, g, lerp(14, 13, pose));
  ctx.clip();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.ellipse(-w / 2 + 9, top + g.bodyH * 0.6, 7, 5.5, 0.3, 0, TAU);
  ctx.ellipse(w / 2 - 18, top + 4, 5, 4, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  const ey = top + lerp(11, 8, pose);
  ctx.fillStyle = '#fda4af';
  ctx.beginPath();
  ctx.ellipse(w / 2 - 6, ey + 7, 9, 6.5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#be185d';
  ctx.beginPath();
  ctx.ellipse(w / 2 - 9, ey + 7, 1.4, 2, 0, 0, TAU);
  ctx.ellipse(w / 2 - 3, ey + 7, 1.4, 2, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(w / 2 - 15, ey - 0.5, 2.2, 0, TAU);
  ctx.arc(w / 2 - 7, ey - 0.5, 2.2, 0, TAU);
  ctx.fill();
}