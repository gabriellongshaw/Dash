import { lerp } from '../../../core/utils.js';
import { bodyPath } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawCat(ctx, g) {
  const { w, h, pose } = g;
  ctx.strokeStyle = g.body;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 3, -h / 2 + lerp(26, 18, pose));
  ctx.quadraticCurveTo(-w / 2 - 12, -h / 2 + 22 + Math.sin(g.time * 9) * 5, -w / 2 - 14, -h / 2 + 6 + Math.sin(g.time * 9 + 1) * 4);
  ctx.stroke();
  if (!g.hat) {
    for (const ex of [-w * 0.28, w * 0.08]) {
      ctx.fillStyle = g.body;
      ctx.beginPath();
      ctx.moveTo(ex - 1, -h / 2 + 4);
      ctx.lineTo(ex + 3, -h / 2 - 9);
      ctx.lineTo(ex + 11, -h / 2 + 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.moveTo(ex + 2, -h / 2 + 3);
      ctx.lineTo(ex + 4, -h / 2 - 4);
      ctx.lineTo(ex + 8, -h / 2 + 3);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(12, 13, pose));
  ctx.fill();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = g.dark;
  for (let i = 0; i < 3; i++) ctx.fillRect(-w / 2 + 8 + i * 6, -h / 2, 2.5, 5);
  ctx.globalAlpha = 1;
  const ey = -h / 2 + lerp(12, 8, pose);
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.ellipse(w / 2 - 14, ey, 3.2, 4, 0, 0, TAU);
  ctx.ellipse(w / 2 - 5, ey, 3.2, 4, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = g.visor;
  ctx.beginPath();
  ctx.ellipse(w / 2 - 14, ey, 1.2, 3.2, 0, 0, TAU);
  ctx.ellipse(w / 2 - 5, ey, 1.2, 3.2, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fda4af';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 12, ey + 7);
  ctx.lineTo(w / 2 - 7, ey + 7);
  ctx.lineTo(w / 2 - 9.5, ey + 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 3, ey + 8);
  ctx.lineTo(w / 2 + 6, ey + 6);
  ctx.moveTo(w / 2 - 3, ey + 11);
  ctx.lineTo(w / 2 + 6, ey + 12);
  ctx.stroke();
  ctx.globalAlpha = 1;
}