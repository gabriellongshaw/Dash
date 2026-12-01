import { TAU, dot, pill, stroke } from '../helpers.js';

export const tigerSpec = {
  hw: 13,
  hh: 11.5,
  headBehind(ctx, g) {
    if (g.hat) return;
    for (const s of [-1, 1]) {
      ctx.fillStyle = g.c.body;
      dot(ctx, s * 9.5, -g.hh + 1.5, 5.4);
      ctx.fillStyle = '#fef3c7';
      dot(ctx, s * 9.5, -g.hh + 2, 2.6);
    }
  },
  headOver(ctx, g) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, g.hw, g.hh, 0, 0, TAU);
    ctx.clip();
    ctx.fillStyle = '#111827';
    ctx.globalAlpha = 0.55;
    for (const s of [-1, 0, 1]) pill(ctx, s * 6 - 1.4, -g.hh, 2.8, 8, 1.4);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();
  },
  tail(ctx, g) {
    const sw = Math.sin(g.time * 9) * 4;
    stroke(ctx, g.c.body, 4.4);
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(8 + sw, 4, 8 + sw, -6);
    ctx.stroke();
    stroke(ctx, '#111827', 4.6);
    ctx.beginPath();
    ctx.moveTo(8.6 + sw, -1);
    ctx.lineTo(8.6 + sw, -2.6);
    ctx.moveTo(7.4 + sw, -7);
    ctx.lineTo(7.4 + sw, -8.2);
    ctx.stroke();
  }
};