import { lerp } from '../../../core/utils.js';
import { bodyPath, eye } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawFrog(ctx, g) {
  const { w, h, pose } = g;
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(13, 13, pose));
  ctx.fill();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(w / 2 - 12, -h / 2 + g.bodyH - 8, 12, 5.5, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  const ey = -h / 2 + lerp(3, 2, pose) + (g.hat ? 4 : 0);
  eye(ctx, w / 2 - 17, ey, 6, g.visor);
  eye(ctx, w / 2 - 5, ey, 6, g.visor);
  ctx.strokeStyle = g.visor;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(w / 2 - 10, -h / 2 + lerp(14, 11, pose), 8, 0.25, Math.PI - 0.25);
  ctx.stroke();
}