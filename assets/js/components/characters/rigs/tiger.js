import { lerp } from '../../../core/utils.js';
import { bodyPath, shine } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawTiger(ctx, g) {
  const { w, h, pose } = g;
  const top = -h / 2;
  ctx.strokeStyle = g.body;
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 2, top + lerp(26, 18, pose));
  ctx.quadraticCurveTo(-w / 2 - 12, top + 22 + Math.sin(g.time * 8) * 4, -w / 2 - 12, top + 7);
  ctx.stroke();
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-w / 2 - 6, top + 17);
  ctx.lineTo(-w / 2 - 10, top + 15);
  ctx.stroke();
  if (!g.hat) {
    for (const ex of [-w * 0.2, w * 0.2]) {
      ctx.fillStyle = g.body;
      ctx.beginPath();
      ctx.arc(ex, top + 2, 5.6, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(ex, top + 2.5, 2.8, 0, TAU);
      ctx.fill();
    }
  }
  ctx.fillStyle = g.body;
  bodyPath(ctx, g, lerp(13, 13, pose));
  ctx.fill();
  ctx.save();
  bodyPath(ctx, g, lerp(13, 13, pose));
  ctx.clip();
  ctx.fillStyle = '#111827';
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 5 + i * 8.5, top);
    ctx.lineTo(-w / 2 + 9 + i * 8.5, top);
    ctx.lineTo(-w / 2 + 7 + i * 8.5, top + g.bodyH * 0.55);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  shine(ctx, g);
  const ey = top + lerp(12, 8.5, pose);
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(w / 2 - 6, ey + 6.5, 8.5, 6.5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(w / 2 - 15, ey, 2.2, 0, TAU);
  ctx.arc(w / 2 - 7, ey, 2.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 8.5, ey + 3.5);
  ctx.lineTo(w / 2 - 3.5, ey + 3.5);
  ctx.lineTo(w / 2 - 6, ey + 6.5);
  ctx.closePath();
  ctx.fill();
}