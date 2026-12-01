import { TAU, dot, lighten } from '../helpers.js';

export const frogSpec = {
  hw: 14,
  hh: 10.5,
  headBehind(ctx, g) {
    for (const s of [-1, 1]) {
      ctx.fillStyle = g.c.body;
      dot(ctx, s * 8, -g.hh + 1.5, 5.8);
      ctx.fillStyle = lighten(g.c.body, 0.3);
      dot(ctx, s * 8, -g.hh - 0.4, 2.4);
    }
  },
  headOver(ctx, g) {
    ctx.fillStyle = g.c.dark;
    ctx.globalAlpha = 0.3;
    for (const [x, y, r] of [[-5, 0, 2.6], [4, -2, 2.2], [7, 3.5, 1.8]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.3, r, 0, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  pack(ctx, g) {
    ctx.fillStyle = g.c.dark;
    ctx.globalAlpha = 0.28;
    for (const [x, y, r] of [[-4, -4, 2.8], [4, 1, 2.4], [-3, 4, 1.8]]) dot(ctx, x, y, r);
    ctx.globalAlpha = 1;
  }
};