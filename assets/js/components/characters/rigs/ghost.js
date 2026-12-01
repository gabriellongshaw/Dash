import { lerp } from '../../../core/utils.js';

const TAU = Math.PI * 2;

export function drawGhost(ctx, g) {
  const { w, h, pose } = g;
  const r = Math.min(w / 2, h * 0.55);
  const skirt = 8;
  ctx.fillStyle = g.body;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h - skirt, [r, r, 0, 0]);
  ctx.fill();
  const n = 3;
  const sw = w / n;
  const base = h / 2 - 5;
  ctx.beginPath();
  ctx.moveTo(w / 2, base - 4);
  ctx.lineTo(w / 2, base);
  for (let i = 0; i < n; i++) {
    const x1 = w / 2 - i * sw;
    const wob = Math.sin(g.time * 10 + i * 2) * 2.4;
    ctx.quadraticCurveTo(x1 - sw / 2, base + 7 + wob * 0.6, x1 - sw, base);
  }
  ctx.lineTo(-w / 2, base - 4);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 6, -h / 2 + 4, w - 20, 4, 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  const ey = -h / 2 + lerp(15, 10, pose);
  ctx.fillStyle = g.visor;
  ctx.beginPath();
  ctx.ellipse(w / 2 - 13, ey, 2.7, 3.8, 0, 0, TAU);
  ctx.ellipse(w / 2 - 5, ey, 2.7, 3.8, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(w / 2 - 9, ey + 8, 2.4, 3, 0, 0, TAU);
  ctx.fill();
}