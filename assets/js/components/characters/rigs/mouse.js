import { lerp } from '../../../core/utils.js';
import { bodyPath, shine } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawMouse(ctx, g) {
  const { w, h, pose } = g;
  const top = -h / 2;
  ctx.strokeStyle = '#fda4af';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 1, top + lerp(26, 18, pose));
  ctx.bezierCurveTo(-w / 2 - 10, top + 25, -w / 2 - 2, top + 13, -w / 2 - 10, top + 11 + Math.sin(g.time * 9) * 2);
  ctx.stroke();
  if (!g.hat) {
    for (const ex of [-w * 0.2, w * 0.16]) {
      ctx.fillStyle = g.body;
      ctx.beginPath();
      ctx.arc(ex, top + 1, 7.6, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.arc(ex, top + 1.5, 4.4, 0, TAU);
      ctx.fill();
    }
  }
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(14, 13, pose));
  ctx.fill();
  shine(ctx, g);
  const ey = top + lerp(11, 8, pose);
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(w / 2 - 15, ey, 2.2, 0, TAU);
  ctx.arc(w / 2 - 7, ey, 2.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w / 2 - 14.4, ey - 0.8, 0.7, 0, TAU);
  ctx.arc(w / 2 - 6.4, ey - 0.8, 0.7, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.arc(w / 2 - 1.5, ey + 5.5, 2.4, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 4, ey + 7);
  ctx.lineTo(w / 2 + 6, ey + 5);
  ctx.moveTo(w / 2 - 4, ey + 9.5);
  ctx.lineTo(w / 2 + 6, ey + 10.5);
  ctx.stroke();
  ctx.globalAlpha = 1;
}