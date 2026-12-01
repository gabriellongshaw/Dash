import { TAU, dot, lighten, pill, stroke } from '../helpers.js';

export const astronautSpec = {
  hw: 13,
  hh: 12.5,
  headOver(ctx, g) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, g.hw, g.hh, 0, 0, TAU);
    ctx.clip();
    ctx.fillStyle = g.c.dark;
    ctx.fillRect(-g.hw, g.hh - 4.5, g.hw * 2, 5);
    ctx.restore();
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.ellipse(-5, -5, 4, 2.2, -0.5, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (!g.hat) {
      stroke(ctx, g.c.dark, 2);
      ctx.beginPath();
      ctx.moveTo(-3, -g.hh + 0.5);
      ctx.lineTo(-3, -g.hh - 7);
      ctx.stroke();
      ctx.fillStyle = g.c.scarf;
      dot(ctx, -3, -g.hh - 8.5, 3);
    }
  },
  pack(ctx, g) {
    ctx.fillStyle = g.c.dark;
    pill(ctx, -10, -10, 20, 19, 4.5);
    ctx.fill();
    ctx.fillStyle = lighten(g.c.dark, 0.22);
    pill(ctx, -7, -7, 14, 7, 2.5);
    ctx.fill();
    ctx.fillStyle = g.c.scarf;
    pill(ctx, -6, 2, 5, 3.2, 1.2);
    ctx.fill();
    ctx.globalAlpha = 0.55 + Math.sin(g.time * 5) * 0.4;
    dot(ctx, 5.2, 3.6, 1.8);
    ctx.globalAlpha = 1;
  }
};