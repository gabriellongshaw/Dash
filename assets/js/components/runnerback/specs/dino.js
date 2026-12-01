import { stroke, tri } from '../helpers.js';

export const dinoSpec = {
  hw: 12.5,
  hh: 11.5,
  headOver(ctx, g) {
    if (g.hat) return;
    ctx.fillStyle = g.c.dark;
    tri(ctx, -4.5, -g.hh + 2, 0, -g.hh - 7, 4.5, -g.hh + 2);
  },
  pack(ctx, g) {
    stroke(ctx, g.c.dark, 2.6);
    for (let i = 0; i < 3; i++) {
      const y = -9 + i * 6;
      ctx.beginPath();
      ctx.moveTo(-5.5, y + 3);
      ctx.lineTo(0, y - 2.2);
      ctx.lineTo(5.5, y + 3);
      ctx.stroke();
    }
  },
  tail(ctx, g) {
    const sw = Math.sin(g.time * 8) * 5;
    ctx.fillStyle = g.c.body;
    tri(ctx, -7, 0, 7, 0, sw, 15);
    ctx.fillStyle = g.c.dark;
    ctx.globalAlpha = 0.3;
    tri(ctx, -2.5, 3, 2.5, 3, sw * 0.9, 12);
    ctx.globalAlpha = 1;
  }
};