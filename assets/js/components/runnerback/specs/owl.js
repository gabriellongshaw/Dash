import { TAU, tri } from '../helpers.js';
import { shoe } from '../limbs.js';

export const owlSpec = {
  hw: 14.5,
  hh: 12,
  wing: true,
  paint: c => ({ head: c.body, torso: c.body, arm: c.dark, leg: '#fb923c', shoe: '#fb923c' }),
  headBehind(ctx, g) {
    if (g.hat) return;
    ctx.fillStyle = g.c.dark;
    tri(ctx, -g.hw + 1.5, -g.hh + 5, -g.hw + 3, -g.hh - 8, -g.hw + 10, -g.hh + 1);
    tri(ctx, g.hw - 1.5, -g.hh + 5, g.hw - 3, -g.hh - 8, g.hw - 10, -g.hh + 1);
  },
  pack(ctx, g) {
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.22;
    for (let r = 0; r < 3; r++) {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(i * 5.5 + (r % 2) * 2.7, -9 + r * 5.2, 2.6, 0, Math.PI);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  },
  tail(ctx, g) {
    ctx.fillStyle = g.c.dark;
    for (const a of [-0.45, 0, 0.45]) {
      ctx.save();
      ctx.translate(0, 0);
      ctx.rotate(a + Math.sin(g.time * 12) * 0.05);
      ctx.beginPath();
      ctx.ellipse(0, 6.5, 2.6, 6.5, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
};