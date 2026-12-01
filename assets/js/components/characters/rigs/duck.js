import { lerp } from '../../../core/utils.js';
import { bodyPath, shine } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawDuck(ctx, g) {
  const { w, h, pose } = g;
  const top = -h / 2;
  if (!g.hat) {
    ctx.strokeStyle = g.body;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 12, top + 1);
    ctx.quadraticCurveTo(w / 2 - 15, top - 6, w / 2 - 9, top - 7);
    ctx.stroke();
  }
  ctx.fillStyle = g.body;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 2, top + lerp(16, 11, pose));
  ctx.lineTo(-w / 2 - 7, top + lerp(10, 6, pose));
  ctx.lineTo(-w / 2 + 2, top + lerp(24, 17, pose));
  ctx.closePath();
  ctx.fill();
  bodyPath(ctx, g, lerp(15, 13, pose));
  ctx.fill();
  shine(ctx, g);
  ctx.fillStyle = g.dark;
  ctx.beginPath();
  ctx.ellipse(-3, top + g.bodyH * 0.58, 8, lerp(7, 5, pose), -0.2 + Math.sin(g.time * 12) * 0.06, 0, TAU);
  ctx.fill();
  const ey = top + lerp(11, 8, pose);
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(w / 2 - 12, ey, 2.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w / 2 - 11.4, ey - 0.8, 0.7, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.roundRect(w / 2 - 8, ey + 1.5, 13, 5.5, 2.8);
  ctx.fill();
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(w / 2 - 6, ey + 4.1, 10, 0.9);
}