import { lerp } from '../../../core/utils.js';
import { bodyPath, eye } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawOwl(ctx, g) {
  const { w, h, pose } = g;
  const top = -h / 2;
  if (!g.hat) {
    ctx.fillStyle = g.dark;
    for (const [x1, x2, x3] of [[-w * 0.36, -w * 0.3, -w * 0.08], [w * 0.02, w * 0.2, w * 0.32]]) {
      ctx.beginPath();
      ctx.moveTo(x1, top + 4);
      ctx.lineTo(x2, top - 8);
      ctx.lineTo(x3, top + 4);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(15, 13, pose));
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.ellipse(w / 2 - 11, top + g.bodyH * 0.66, 9, g.bodyH * 0.28, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = g.dark;
  ctx.beginPath();
  ctx.ellipse(-4, top + g.bodyH * 0.55, 5, lerp(11, 8, pose), 0.15 + Math.sin(g.time * 12) * 0.06, 0, TAU);
  ctx.fill();
  const ey = top + lerp(13, 9, pose);
  eye(ctx, w / 2 - 16, ey, 5.6, g.visor);
  eye(ctx, w / 2 - 6, ey, 5.6, g.visor);
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 13, ey + 6);
  ctx.lineTo(w / 2 - 8, ey + 6);
  ctx.lineTo(w / 2 - 10.5, ey + 11);
  ctx.closePath();
  ctx.fill();
}