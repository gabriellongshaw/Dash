import { stroke, tri } from '../helpers.js';
import { shoe } from '../limbs.js';

export const pigSpec = {
  hw: 13.5,
  hh: 11.5,
  paint: c => ({ head: c.body, torso: c.body, arm: c.body, leg: c.dark, shoe: c.dark }),
  headBehind(ctx, g) {
    if (g.hat) return;
    ctx.fillStyle = g.c.dark;
    const flap = Math.sin(g.time * 10) * 1.2;
    tri(ctx, -10.5, -g.hh + 4, -9 - flap, -g.hh - 7, -3, -g.hh + 1);
    tri(ctx, 10.5, -g.hh + 4, 9 + flap, -g.hh - 7, 3, -g.hh + 1);
  },
  tail(ctx, g) {
    stroke(ctx, g.c.dark, 2.4);
    const w = Math.sin(g.time * 10) * 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.bezierCurveTo(5 + w, 4, 6 + w, -3, 1, -3);
    ctx.bezierCurveTo(-2, -3, -1, 0, 1.5, -0.5);
    ctx.stroke();
  }
};