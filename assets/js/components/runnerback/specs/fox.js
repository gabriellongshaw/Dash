import { TAU, tri } from '../helpers.js';

export const foxSpec = {
  hw: 12,
  hh: 11.5,
  headBehind(ctx, g) {
    if (g.hat) return;
    ctx.fillStyle = g.c.body;
    tri(ctx, -g.hw + 0.5, -g.hh + 4, -g.hw + 3, -g.hh - 12, -g.hw + 11, -g.hh + 1);
    tri(ctx, g.hw - 0.5, -g.hh + 4, g.hw - 3, -g.hh - 12, g.hw - 11, -g.hh + 1);
    ctx.fillStyle = g.c.dark;
    ctx.globalAlpha = 0.45;
    tri(ctx, -g.hw + 3, -g.hh + 2, -g.hw + 4.2, -g.hh - 7, -g.hw + 8.5, -g.hh + 1);
    tri(ctx, g.hw - 3, -g.hh + 2, g.hw - 4.2, -g.hh - 7, g.hw - 8.5, -g.hh + 1);
    ctx.globalAlpha = 1;
  },
  tail(ctx, g) {
    const sw = Math.sin(g.time * 9) * 5;
    ctx.save();
    ctx.translate(sw * 0.5, 4);
    ctx.rotate(sw * 0.03);
    ctx.fillStyle = g.c.body;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7.5, 11, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = g.c.dark;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.ellipse(0, -3, 3.5, 7, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, 7.5, 5.6, 4.8, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
};