import { dot } from '../helpers.js';

export const bearSpec = {
  hw: 13.5,
  hh: 11.5,
  headBehind(ctx, g) {
    if (g.hat) return;
    ctx.fillStyle = g.c.body;
    for (const s of [-1, 1]) dot(ctx, s * 9, -g.hh + 1.6, 5.6);
    ctx.fillStyle = g.c.dark;
    ctx.globalAlpha = 0.35;
    for (const s of [-1, 1]) dot(ctx, s * 9, -g.hh + 1.6, 3);
    ctx.globalAlpha = 1;
  },
  tail(ctx, g) {
    ctx.fillStyle = g.c.body;
    dot(ctx, 0, 3.5, 4.6);
    ctx.fillStyle = g.c.dark;
    ctx.globalAlpha = 0.3;
    dot(ctx, 0, 4.5, 2.4);
    ctx.globalAlpha = 1;
  }
};