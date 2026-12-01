import { stroke, tri } from '../helpers.js';

export const catSpec = {
  hw: 12.5,
  hh: 11.5,
  headBehind(ctx, g) {
    if (g.hat) return;
    ctx.fillStyle = g.c.body;
    tri(ctx, -g.hw + 1, -g.hh + 3, -g.hw + 3.5, -g.hh - 10, -g.hw + 11, -g.hh + 1);
    tri(ctx, g.hw - 1, -g.hh + 3, g.hw - 3.5, -g.hh - 10, g.hw - 11, -g.hh + 1);
  },
  headOver(ctx, g) {
    ctx.fillStyle = g.c.dark;
    ctx.globalAlpha = 0.25;
    for (let i = -1; i <= 1; i++) ctx.fillRect(i * 5 - 1.2, -g.hh + 1, 2.4, 5);
    ctx.globalAlpha = 1;
  },
  tail(ctx, g) {
    const s = Math.sin(g.time * 9);
    stroke(ctx, g.c.body, 5);
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.bezierCurveTo(9 + s * 3, 3, 13 + s * 4, -7, 7 + s * 5, -15);
    ctx.stroke();
    stroke(ctx, g.c.dark, 5);
    ctx.beginPath();
    ctx.moveTo(8 + s * 4.6, -12.5);
    ctx.lineTo(7 + s * 5, -15);
    ctx.stroke();
  }
};