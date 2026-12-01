import { stroke, tri } from '../helpers.js';
import { shoe } from '../limbs.js';

export const duckSpec = {
  hw: 14,
  hh: 12,
  paint: c => ({ head: c.body, torso: c.body, arm: c.body, leg: '#fb923c', shoe: '#fb923c' }),
  wing: true,
  headOver(ctx, g) {
    if (g.hat) return;
    stroke(ctx, g.c.body, 3);
    ctx.beginPath();
    ctx.moveTo(-1, -g.hh + 1);
    ctx.quadraticCurveTo(-4, -g.hh - 6, 2, -g.hh - 7);
    ctx.stroke();
  },
  tail(ctx, g) {
    const s = Math.sin(g.time * 12) * 1.5;
    ctx.fillStyle = g.c.body;
    tri(ctx, -7, 2, -4.5 + s, -5, -1.5, 2);
    tri(ctx, 1.5, 2, 4.5 - s, -5, 7, 2);
    ctx.fillStyle = g.c.dark;
    ctx.globalAlpha = 0.3;
    tri(ctx, -1.5, 2, 0, -6, 1.5, 2);
    ctx.globalAlpha = 1;
  }
};