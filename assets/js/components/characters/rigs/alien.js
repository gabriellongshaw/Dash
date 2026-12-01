import { lerp } from '../../../core/utils.js';
import { bodyPath, shine } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawAlien(ctx, g) {
  const { w, h, pose } = g;
  if (!g.hat) {
    ctx.strokeStyle = g.dark;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (const ax of [-5, 6]) {
      const tilt = ax < 0 ? -4 : 4;
      ctx.beginPath();
      ctx.moveTo(ax, -h / 2 + 1);
      ctx.lineTo(ax + tilt, -h / 2 - 9);
      ctx.stroke();
      ctx.fillStyle = g.scarf;
      ctx.beginPath();
      ctx.arc(ax + tilt, -h / 2 - 10, 2.8, 0, TAU);
      ctx.fill();
    }
  }
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(15, 13, pose));
  ctx.fill();
  shine(ctx, g);
  const ey = -h / 2 + lerp(14, 10, pose);
  ctx.fillStyle = g.visor;
  for (const ex of [w / 2 - 17, w / 2 - 6]) {
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(ex < w / 2 - 10 ? 0.35 : -0.35);
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.6, 7, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w / 2 - 17, ey - 2.5, 1.2, 0, TAU);
  ctx.arc(w / 2 - 6, ey - 2.5, 1.2, 0, TAU);
  ctx.fill();
}