import { lerp } from '../../../core/utils.js';
import { bodyPath, shine } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawFox(ctx, g) {
  const { w, h, pose } = g;
  const wag = Math.sin(g.time * 14) * 0.28;
  ctx.save();
  ctx.translate(-w / 2 + 2, -h / 2 + lerp(25, 17, pose));
  ctx.rotate(-0.55 + wag);
  ctx.fillStyle = g.body;
  ctx.beginPath();
  ctx.ellipse(-8, 0, 12, 6.5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-16.5, 0, 4.5, 4.5, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  if (!g.hat) {
    const ears = [-w * 0.3, w * 0.1];
    for (const ex of ears) {
      ctx.fillStyle = g.body;
      ctx.beginPath();
      ctx.moveTo(ex - 2, -h / 2 + 4);
      ctx.lineTo(ex + 4, -h / 2 - 11);
      ctx.lineTo(ex + 11, -h / 2 + 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = g.dark;
      ctx.beginPath();
      ctx.moveTo(ex + 1.5, -h / 2 + 3);
      ctx.lineTo(ex + 4.5, -h / 2 - 6);
      ctx.lineTo(ex + 8, -h / 2 + 3);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(11, 13, pose));
  ctx.fill();
  shine(ctx, g);
  const my = -h / 2 + lerp(20, 15, pose);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(w / 2 - 6, my, 9, 6.5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = g.visor;
  ctx.beginPath();
  ctx.arc(w / 2 - 1.5, my - 3, 2.6, 0, TAU);
  ctx.fill();
  const ey = -h / 2 + lerp(12, 8, pose);
  ctx.beginPath();
  ctx.arc(w / 2 - 12, ey, 2.8, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w / 2 - 11.2, ey - 1, 0.9, 0, TAU);
  ctx.fill();
}