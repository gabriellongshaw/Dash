import { lerp } from '../../../core/utils.js';
import { eye } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawSlime(ctx, g) {
  const { w, h, pose } = g;
  const wob = Math.sin(g.clock * 2) * 1.6 * (1 - pose);
  const r = lerp(17, 14, pose);
  ctx.fillStyle = g.body;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2 + wob, w, h - wob, [r, r, 6, 6]);
  ctx.fill();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = g.dark;
  ctx.beginPath();
  ctx.roundRect(-w / 2, h / 2 - 6, w, 6, [0, 0, 6, 6]);
  ctx.fill();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-w / 2 + 8, -h / 2 + wob + 8, 4.5, 2.6, -0.5, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  const ey = -h / 2 + wob + lerp(17, 13, pose);
  eye(ctx, w / 2 - 14, ey, 4.4, g.visor);
  eye(ctx, w / 2 - 4.5, ey, 4.4, g.visor);
}