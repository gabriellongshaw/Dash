import { TAU, dot } from '../helpers.js';

export const bunnySpec = {
  hw: 13.5,
  hh: 11.5,
  headBehind(ctx, g) {
    if (g.hat) return;
    const flop = Math.sin(g.time * 6) * 0.07 + g.lean * 0.1;
    for (const [x, a] of [[-5.5, -0.2], [5.5, 0.2]]) {
      ctx.save();
      ctx.translate(x, -g.hh + 3);
      ctx.rotate(a + flop - g.air * 0.25 * Math.sign(a));
      ctx.fillStyle = g.c.body;
      ctx.beginPath();
      ctx.ellipse(0, -11, 4.8, 12.5, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fbcfe8';
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse(0, -10, 1.6, 8.5, 0, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  },
  tail(ctx, g) {
    ctx.fillStyle = '#ffffff';
    dot(ctx, Math.sin(g.time * 12) * 1.5, 4, 5.6);
    ctx.fillStyle = '#cbd5e1';
    ctx.globalAlpha = 0.5;
    dot(ctx, 1, 6, 2.8);
    ctx.globalAlpha = 1;
  }
};