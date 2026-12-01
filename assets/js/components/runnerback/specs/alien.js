import { TAU, dot, stroke } from '../helpers.js';

export const alienSpec = {
  hw: 14.5,
  hh: 12.5,
  tw: 20,
  headBehind(ctx, g) {
    if (g.hat) return;
    for (const s of [-1, 1]) {
      const bob = Math.sin(g.time * 6 + s) * 2;
      stroke(ctx, g.c.dark, 2);
      ctx.beginPath();
      ctx.moveTo(s * 5, -g.hh + 1);
      ctx.quadraticCurveTo(s * 7, -g.hh - 6, s * 10 + bob, -g.hh - 11);
      ctx.stroke();
      ctx.fillStyle = g.c.scarf;
      dot(ctx, s * 10 + bob, -g.hh - 12, 3);
    }
  },
  headOver(ctx, g) {
    ctx.fillStyle = g.c.dark;
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    ctx.ellipse(0, 1, 4.5, 6, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
};