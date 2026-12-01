import { dot, pill, stroke } from '../helpers.js';

export const botSpec = {
  hw: 12.5,
  hh: 11,
  round: 0.38,
  headBehind(ctx, g) {
    ctx.fillStyle = g.c.dark;
    pill(ctx, -g.hw - 3.4, -4.5, 4.2, 9, 1.8);
    ctx.fill();
    pill(ctx, g.hw - 0.8, -4.5, 4.2, 9, 1.8);
    ctx.fill();
  },
  headOver(ctx, g) {
    stroke(ctx, g.c.dark, 1.4);
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.moveTo(0, -g.hh + 2);
    ctx.lineTo(0, g.hh - 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = g.c.scarf;
    ctx.globalAlpha = 0.65 + Math.sin(g.time * 6) * 0.35;
    dot(ctx, 0, -g.hh + 5.5, 1.9);
    ctx.globalAlpha = 1;
    if (!g.hat) {
      stroke(ctx, g.c.dark, 2);
      ctx.beginPath();
      ctx.moveTo(0, -g.hh + 0.5);
      ctx.lineTo(0, -g.hh - 5);
      ctx.stroke();
      ctx.fillStyle = g.c.scarf;
      dot(ctx, 0, -g.hh - 6, 2.5);
    }
  },
  pack(ctx, g) {
    ctx.fillStyle = g.c.dark;
    pill(ctx, -7, -8, 14, 13, 3);
    ctx.fill();
    ctx.fillStyle = g.c.scarf;
    ctx.globalAlpha = 0.55 + Math.sin(g.time * 5) * 0.35;
    for (let i = 0; i < 3; i++) {
      pill(ctx, -4.5, -5 + i * 3.6, 9, 1.8, 0.9);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
};