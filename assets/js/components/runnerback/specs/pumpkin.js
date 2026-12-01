import { pill, stroke } from '../helpers.js';
import { shoe } from '../limbs.js';

export const pumpkinSpec = {
  hw: 13.5,
  hh: 11.5,
  paint: c => ({ head: c.body, torso: c.body, arm: c.dark, leg: c.dark, shoe: c.dark }),
  headOver(ctx, g) {
    stroke(ctx, g.c.dark, 1.8);
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    for (const rx of [-6.5, 0, 6.5]) {
      ctx.moveTo(rx, -g.hh + 1.5);
      ctx.lineTo(rx, g.hh - 1.5);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (g.hat) return;
    ctx.fillStyle = '#16a34a';
    pill(ctx, -2.5, -g.hh - 6.5, 5, 9, 2);
    ctx.fill();
  }
};