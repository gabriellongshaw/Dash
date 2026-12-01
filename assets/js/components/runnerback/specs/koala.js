import { dot } from '../helpers.js';

export const koalaSpec = {
  hw: 13.5,
  hh: 11.5,
  headBehind(ctx, g) {
    if (g.hat) return;
    for (const s of [-1, 1]) {
      ctx.fillStyle = g.c.body;
      dot(ctx, s * 10, -g.hh + 2, 7.8);
      ctx.fillStyle = '#f1f5f9';
      dot(ctx, s * 10, -g.hh + 2.5, 4.4);
    }
  },
  tail(ctx, g) {
    ctx.fillStyle = '#f1f5f9';
    ctx.globalAlpha = 0.8;
    dot(ctx, 0, 4.5, 4.2);
    ctx.globalAlpha = 1;
  }
};