import { lerp } from '../../../core/utils.js';
import { bodyPath, shine } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawAstronaut(ctx, g) {
  const { w, h, pose } = g;
  ctx.fillStyle = g.dark;
  ctx.beginPath();
  ctx.roundRect(-w / 2 - 6, -h / 2 + lerp(12, 8, pose), 10, lerp(18, 12, pose), 3);
  ctx.fill();
  if (!g.hat) {
    ctx.strokeStyle = g.dark;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3, -h / 2 + 1);
    ctx.lineTo(-3, -h / 2 - 8);
    ctx.stroke();
    ctx.fillStyle = g.scarf;
    ctx.beginPath();
    ctx.arc(-3, -h / 2 - 9, 3, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(12, 13, pose));
  ctx.fill();
  shine(ctx, g);
  const vw = 24;
  const vh = lerp(17, 12, pose);
  const vx = w / 2 - lerp(27, 29, pose);
  const vy = -h / 2 + lerp(6, 4, pose);
  ctx.fillStyle = g.visor;
  ctx.beginPath();
  ctx.roundRect(vx, vy, vw, vh, Math.min(vh / 2, 8));
  ctx.fill();
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(vx + 4, vy + 3, 8, 3, 1.5);
  ctx.fill();
  ctx.globalAlpha = 1;
}