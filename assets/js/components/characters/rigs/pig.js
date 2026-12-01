import { lerp } from '../../../core/utils.js';
import { bodyPath, shine } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawPig(ctx, g) {
  const { w, h, pose } = g;
  const top = -h / 2;
  ctx.strokeStyle = g.dark;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 1, top + lerp(24, 17, pose));
  ctx.bezierCurveTo(-w / 2 - 8, top + 22, -w / 2 - 2, top + 15, -w / 2 - 8, top + 15);
  ctx.stroke();
  if (!g.hat) {
    ctx.fillStyle = g.dark;
    for (const ex of [-w * 0.2, w * 0.14]) {
      ctx.beginPath();
      ctx.moveTo(ex - 3, top + 3);
      ctx.lineTo(ex + 1, top - 8);
      ctx.lineTo(ex + 9, top + 3);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(14, 13, pose));
  ctx.fill();
  shine(ctx, g);
  const ey = top + lerp(11, 8, pose);
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(w / 2 - 15, ey, 2.1, 0, TAU);
  ctx.arc(w / 2 - 7, ey, 2.1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = g.dark;
  ctx.beginPath();
  ctx.roundRect(w / 2 - 12, ey + 3, 15, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.ellipse(w / 2 - 7.5, ey + 8, 1.2, 2, 0, 0, TAU);
  ctx.ellipse(w / 2 - 1.5, ey + 8, 1.2, 2, 0, 0, TAU);
  ctx.fill();
}