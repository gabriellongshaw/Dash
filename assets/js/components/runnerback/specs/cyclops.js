import { pill, tri } from '../helpers.js';

export const cyclopsSpec = {
  hw: 13,
  hh: 12,
  headBehind(ctx, g) {
    if (g.hat) return;
    ctx.fillStyle = g.c.dark;
    tri(ctx, -10, -g.hh + 4, -6.5, -g.hh - 7, -2, -g.hh + 1);
    tri(ctx, 10, -g.hh + 4, 6.5, -g.hh - 7, 2, -g.hh + 1);
  },
  headOver(ctx, g) {
    ctx.fillStyle = g.c.dark;
    ctx.globalAlpha = 0.22;
    pill(ctx, -4.5, -2, 9, 7, 3);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
};