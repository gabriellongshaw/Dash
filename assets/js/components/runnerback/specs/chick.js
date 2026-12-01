import { stroke, tri } from '../helpers.js';
import { shoe } from '../limbs.js';

export const chickSpec = {
  hw: 13.5,
  hh: 12,
  wing: true,
  paint: c => ({ head: c.body, torso: c.body, arm: c.body, leg: '#fb923c', shoe: '#fb923c' }),
  headOver(ctx, g) {
    if (g.hat) return;
    stroke(ctx, g.c.body, 2.6);
    for (const [dx, dy] of [[-4, -5], [0, -8], [4, -5]]) {
      ctx.beginPath();
      ctx.moveTo(dx * 0.3, -g.hh + 1);
      ctx.quadraticCurveTo(dx, -g.hh + dy, dx * 1.4, -g.hh + dy - 2);
      ctx.stroke();
    }
  },
  tail(ctx, g) {
    const s = Math.sin(g.time * 12) * 1.5;
    ctx.fillStyle = g.c.body;
    tri(ctx, -5, 3, -3 + s, -4, 0, 3);
    tri(ctx, 0, 3, 3 - s, -4, 5, 3);
  }
};