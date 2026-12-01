import { lerp } from '../../../core/utils.js';
import { bodyPath, shine } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawBot(ctx, g) {
  const { w, h, pose } = g;
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(11, 13, pose));
  ctx.fill();
  shine(ctx, g);
  const vw = 19;
  const vh = lerp(12, 9, pose);
  const vx = w / 2 - lerp(20, 22, pose);
  const vy = -h / 2 + lerp(9, 6, pose);
  ctx.fillStyle = g.visor;
  ctx.beginPath();
  ctx.roundRect(vx, vy, vw, vh, vh / 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(vx + vw - 6.5, vy + vh * 0.4, lerp(2.2, 1.8, pose), 0, TAU);
  ctx.fill();
}