import { dot, stroke } from '../helpers.js';

export const mouseSpec = {
  hw: 13,
  hh: 11.5,
  headBehind(ctx, g) {
    if (g.hat) return;
    for (const s of [-1, 1]) {
      ctx.fillStyle = g.c.body;
      dot(ctx, s * 9.5, -g.hh + 1, 7.4);
      ctx.fillStyle = '#fbcfe8';
      dot(ctx, s * 9.5, -g.hh + 1.5, 4.2);
    }
  },
  tail(ctx, g) {
    stroke(ctx, '#fda4af', 2.2);
    const w = Math.sin(g.time * 10) * 3;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(7 + w, 6, 9 + w, -2, 3 + w, -5);
    ctx.stroke();
  }
};