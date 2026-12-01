import { TAU, dot, stroke, tri } from '../helpers.js';
import { shoe } from '../limbs.js';

export const cowSpec = {
  hw: 13.5,
  hh: 11.5,
  paint: c => ({ head: '#f8fafc', torso: '#f8fafc', arm: '#f8fafc', leg: '#111827', shoe: '#111827' }),
  headBehind(ctx, g) {
    ctx.fillStyle = g.c.body;
    ctx.beginPath();
    ctx.ellipse(-g.hw - 3.5, -2, 6, 3.2, 0.4, 0, TAU);
    ctx.ellipse(g.hw + 3.5, -2, 6, 3.2, -0.4, 0, TAU);
    ctx.fill();
    if (g.hat) return;
    ctx.fillStyle = '#fef3c7';
    for (const s of [-1, 1]) tri(ctx, s * 5.5 - 2.5, -g.hh + 2, s * 6.5, -g.hh - 7, s * 5.5 + 2.5, -g.hh + 2);
  },
  headOver(ctx, g) {
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.ellipse(5, -3, 5, 4, 0.3, 0, TAU);
    ctx.fill();
  },
  tail(ctx, g) {
    stroke(ctx, '#111827', 1.8);
    const w = Math.sin(g.time * 9) * 3;
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.quadraticCurveTo(4 + w, 6, 3 + w, 10);
    ctx.stroke();
    ctx.fillStyle = '#111827';
    dot(ctx, 3 + w, 11, 2.6);
  }
};