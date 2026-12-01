import { TAU, tri } from '../helpers.js';
import { shoe } from '../limbs.js';

export const raccoonSpec = {
  hw: 13,
  hh: 11.5,
  paint: c => ({ head: '#94a3b8', torso: '#94a3b8', arm: '#94a3b8', leg: '#1f2937', shoe: '#1f2937' }),
  headBehind(ctx, g) {
    if (g.hat) return;
    ctx.fillStyle = '#94a3b8';
    tri(ctx, -g.hw + 0.5, -g.hh + 4, -g.hw + 3, -g.hh - 9, -g.hw + 11, -g.hh + 1);
    tri(ctx, g.hw - 0.5, -g.hh + 4, g.hw - 3, -g.hh - 9, g.hw - 11, -g.hh + 1);
    ctx.fillStyle = '#1f2937';
    tri(ctx, -g.hw + 3.4, -g.hh + 2, -g.hw + 4.6, -g.hh - 4, -g.hw + 8.5, -g.hh + 1);
    tri(ctx, g.hw - 3.4, -g.hh + 2, g.hw - 4.6, -g.hh - 4, g.hw - 8.5, -g.hh + 1);
  },
  tail(ctx, g) {
    const sw = Math.sin(g.time * 9) * 4;
    ctx.save();
    ctx.translate(sw * 0.5, 3);
    ctx.rotate(sw * 0.03);
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.5, 11, 0, 0, TAU);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#1f2937';
    for (const by of [-6, 0, 6]) ctx.fillRect(-8, by - 1.5, 16, 3);
    ctx.restore();
    ctx.restore();
  }
};