import { lerp } from '../../../core/utils.js';
import { bodyPath, shine } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawCyclops(ctx, g) {
  const { w, h, pose } = g;
  const top = -h / 2;
  if (!g.hat) {
    ctx.fillStyle = g.dark;
    for (const ex of [-w * 0.25, w * 0.15]) {
      ctx.beginPath();
      ctx.moveTo(ex - 3, top + 3);
      ctx.lineTo(ex + 2, top - 7);
      ctx.lineTo(ex + 7, top + 3);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(13, 13, pose));
  ctx.fill();
  shine(ctx, g);
  const ey = top + lerp(14, 10, pose);
  const ex = w / 2 - 11;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ex, ey, 8.2, 0, TAU);
  ctx.fill();
  const look = Math.sin(g.time * 3) * 1.4;
  ctx.fillStyle = g.visor;
  ctx.beginPath();
  ctx.arc(ex + 2.5 + look * 0.5, ey + 0.3, 4.6, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(ex + 3 + look * 0.5, ey + 0.3, 2.1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ex + 4, ey - 1.1, 0.9, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = g.dark;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ex - 6, ey + 13);
  ctx.quadraticCurveTo(ex, ey + 17, ex + 6, ey + 13);
  ctx.stroke();
}