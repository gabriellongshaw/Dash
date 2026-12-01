import { lerp } from '../../../core/utils.js';
import { bodyPath } from '../helpers.js';

export function drawNinja(ctx, g) {
  const { w, h, pose } = g;
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(11, 13, pose));
  ctx.fill();
  ctx.save();
  bodyPath(ctx, g, lerp(11, 13, pose));
  ctx.clip();
  const band = -h / 2 + lerp(5, 3, pose);
  ctx.fillStyle = g.scarf;
  ctx.fillRect(-w / 2, band, w, 5);
  ctx.fillStyle = g.visor;
  ctx.fillRect(-w / 2, band + 7, w, lerp(10, 8, pose));
  ctx.restore();
  const ey = band + lerp(9.5, 8.5, pose);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(w / 2 - 17, ey, 7, 3.6, 1.8);
  ctx.roundRect(w / 2 - 8, ey, 7, 3.6, 1.8);
  ctx.fill();
}