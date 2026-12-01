import { TAU, stroke } from '../helpers.js';
import { shoe } from '../limbs.js';

export const turtleSpec = {
  hw: 12.5,
  hh: 11.5,
  paint: c => ({ head: c.body, torso: c.body, arm: c.body, leg: c.body, shoe: c.dark }),
  pack(ctx, g) {
    ctx.fillStyle = g.c.dark;
    ctx.beginPath();
    ctx.ellipse(0, -3, 13.5, 14, 0, 0, TAU);
    ctx.fill();
    stroke(ctx, g.c.body, 1.6);
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(0, 10);
    ctx.moveTo(-12, -9);
    ctx.lineTo(12, -9);
    ctx.moveTo(-11, 2);
    ctx.lineTo(11, 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
};