import { lerp } from '../../../core/utils.js';
import { bodyPath } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawSnowman(ctx, g) {
  const { w, h, pose, bodyH } = g;
  const top = -h / 2;
  ctx.fillStyle = '#f8fafc';
  bodyPath(ctx, g, lerp(16, 14, pose));
  ctx.fill();
  ctx.fillStyle = '#cbd5e1';
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.roundRect(-w / 2, top + bodyH - 7, w, 7, [0, 0, 14, 14]);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.save();
  bodyPath(ctx, g, lerp(16, 14, pose));
  ctx.clip();
  ctx.fillStyle = g.scarf;
  ctx.fillRect(-w / 2, top + lerp(19, 14, pose), w, 5);
  ctx.fillStyle = g.body;
  ctx.fillRect(-w / 2 + 4, top + lerp(24, 19, pose), 5, 11);
  ctx.restore();
  const ey = top + lerp(10, 7.5, pose);
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(w / 2 - 15, ey, 1.9, 0, TAU);
  ctx.arc(w / 2 - 8, ey, 1.9, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 12, ey + 3.5);
  ctx.lineTo(w / 2 + 6, ey + 6);
  ctx.lineTo(w / 2 - 12, ey + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#111827';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(w / 2 - 9, top + lerp(26.5, 23, pose) + i * 3.4 * (1 - pose * 0.6), 1.3, 0, TAU);
    ctx.fill();
  }
}