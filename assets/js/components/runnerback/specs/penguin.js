import { TAU, tri } from '../helpers.js';
import { shoe } from '../limbs.js';

export const penguinSpec = {
  hw: 14,
  hh: 11.5,
  paint: c => ({ head: c.dark, torso: c.dark, arm: c.body, leg: '#fb923c', shoe: '#fb923c' }),
  wing: true,
  headOver(ctx, g) {
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.14;
    ctx.beginPath();
    ctx.ellipse(-4, -4.5, 5, 2.4, -0.4, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  },
  tail(ctx, g) {
    const s = Math.sin(g.time * 14) * 2;
    ctx.fillStyle = g.c.dark;
    tri(ctx, -4.5, 0, 4.5, 0, s, 7);
  }
};