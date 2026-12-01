import { TAU, dot, stroke } from '../helpers.js';

export const ninjaSpec = {
  hw: 12.5,
  hh: 11.5,
  headOver(ctx, g) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, g.hw, g.hh, 0, 0, TAU);
    ctx.clip();
    ctx.fillStyle = g.c.scarf;
    ctx.fillRect(-g.hw, -3.5, g.hw * 2, 6);
    ctx.restore();
    const t = g.time * 14;
    stroke(ctx, g.c.scarf, 3.4);
    for (const [dir, ph] of [[-1, 0], [1, 1.6]]) {
      ctx.beginPath();
      ctx.moveTo(dir * 1.5, 0);
      ctx.quadraticCurveTo(dir * (6 + g.k * 4), 4 + Math.sin(t + ph) * 2, dir * (10 + g.k * 7), 10 + Math.sin(t + ph + 1) * 3.5);
      ctx.stroke();
    }
    ctx.fillStyle = g.c.scarf;
    dot(ctx, 0, -0.5, 3.2);
  },
  pack(ctx, g) {
    stroke(ctx, g.c.dark, 3.4);
    ctx.beginPath();
    ctx.moveTo(-9, 7);
    ctx.lineTo(7, -12);
    ctx.stroke();
    stroke(ctx, g.c.scarf, 3);
    ctx.beginPath();
    ctx.moveTo(7, -12);
    ctx.lineTo(10, -16);
    ctx.stroke();
  }
};