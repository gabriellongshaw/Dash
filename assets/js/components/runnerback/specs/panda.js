import { dot, pill } from '../helpers.js';
import { shoe } from '../limbs.js';

export const pandaSpec = {
  hw: 13.5,
  hh: 11.5,
  paint: c => ({ head: '#f8fafc', torso: '#f8fafc', arm: c.dark, leg: c.dark, shoe: c.dark }),
  headBehind(ctx, g) {
    if (g.hat) return;
    ctx.fillStyle = g.c.dark;
    for (const s of [-1, 1]) dot(ctx, s * 9.5, -g.hh + 1.6, 5.4);
  },
  pack(ctx, g) {
    ctx.fillStyle = g.c.dark;
    pill(ctx, -11, -15, 22, 6.5, [6, 6, 1, 1]);
    ctx.fill();
  }
};