import { lerp } from '../../../core/utils.js';
import { bodyPath, shine } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawBunny(ctx, g) {
  const { w, h, pose } = g;
  const top = -h / 2;
  const flop = Math.sin(g.time * 6) * 0.06;
  if (!g.hat) {
    for (const [ex, a] of [[-w * 0.2, -0.28], [w * 0.1, 0.1]]) {
      ctx.save();
      ctx.translate(ex, top + 4);
      ctx.rotate(a + flop);
      ctx.fillStyle = g.body;
      ctx.beginPath();
      ctx.ellipse(0, -10, 4.8, 12, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.ellipse(0, -9, 2.3, 8.5, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-w / 2 + 1, top + g.bodyH - 8, 5.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(14, 13, pose));
  ctx.fill();
  shine(ctx, g);
  const ey = top + lerp(12, 8.5, pose);
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(w / 2 - 15, ey, 2.2, 0, TAU);
  ctx.arc(w / 2 - 7, ey, 2.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w / 2 - 14.4, ey - 0.8, 0.7, 0, TAU);
  ctx.arc(w / 2 - 6.4, ey - 0.8, 0.7, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fda4af';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 13, ey + 5);
  ctx.lineTo(w / 2 - 7, ey + 5);
  ctx.lineTo(w / 2 - 10, ey + 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 4, ey + 6);
  ctx.lineTo(w / 2 + 5, ey + 4.5);
  ctx.moveTo(w / 2 - 4, ey + 9);
  ctx.lineTo(w / 2 + 5, ey + 10);
  ctx.stroke();
  ctx.globalAlpha = 1;
}