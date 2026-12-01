import { lerp } from '../../../core/utils.js';
import { bodyPath, shine, eye } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawDino(ctx, g) {
  const { w, h, pose } = g;
  ctx.fillStyle = g.body;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 3, -h / 2 + lerp(14, 10, pose));
  ctx.lineTo(-w / 2 - 15, -h / 2 + lerp(26, 20, pose) + Math.sin(g.time * 8) * 3);
  ctx.lineTo(-w / 2 + 3, -h / 2 + lerp(28, 22, pose));
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = g.dark;
  for (let i = 0; i < 3 && !g.hat; i++) {
    const sx = -w / 2 + 6 + i * 8;
    ctx.beginPath();
    ctx.moveTo(sx, -h / 2 + 1);
    ctx.lineTo(sx + 4, -h / 2 - 7);
    ctx.lineTo(sx + 8, -h / 2 + 1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(11, 13, pose));
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(w / 2 - 6, -h / 2 + lerp(8, 5, pose), 12, lerp(15, 12, pose), 5);
  ctx.fill();
  shine(ctx, g);
  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.ellipse(0, -h / 2 + g.bodyH - 7, 10, 4.5, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  eye(ctx, w / 2 - 8, -h / 2 + lerp(11, 8, pose), 3.6, g.visor);
  ctx.fillStyle = g.dark;
  ctx.beginPath();
  ctx.arc(w / 2 + 2, -h / 2 + lerp(13, 10, pose), 1.2, 0, TAU);
  ctx.fill();
}