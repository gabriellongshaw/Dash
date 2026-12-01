import { lerp } from '../../../core/utils.js';
import { bodyPath } from '../helpers.js';

const TAU = Math.PI * 2;

export function drawPenguin(ctx, g) {
  const { w, h, pose, bodyH } = g;
  const top = -h / 2;
  ctx.fillStyle = g.dark;
  bodyPath(ctx, g, lerp(15, 13, pose));
  ctx.fill();

  ctx.save();
  bodyPath(ctx, g, lerp(15, 13, pose));
  ctx.clip();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(w / 2 - 11.5, top + bodyH * 0.54, lerp(9.5, 10, pose), bodyH * 0.42, 0, 0, TAU);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = g.body;
  ctx.beginPath();
  ctx.ellipse(-4, top + bodyH * 0.55, 4.6, lerp(10, 7.5, pose), 0.2 + Math.sin(g.time * 14) * 0.08, 0, TAU);
  ctx.fill();

  const ey = top + lerp(12, 8.5, pose);
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(w / 2 - 15, ey, 2.2, 0, TAU);
  ctx.arc(w / 2 - 8, ey, 2.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w / 2 - 14.4, ey - 0.8, 0.7, 0, TAU);
  ctx.arc(w / 2 - 7.4, ey - 0.8, 0.7, 0, TAU);
  ctx.fill();

  const by = ey + 4.2;
  ctx.fillStyle = '#fb923c';
  ctx.strokeStyle = '#fb923c';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 10.5, by);
  ctx.lineTo(w / 2 + 1.5, by + 1.4);
  ctx.lineTo(w / 2 - 10.5, by + 4.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}