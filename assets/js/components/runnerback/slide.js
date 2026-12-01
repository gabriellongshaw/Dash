import { lerp } from '../../core/utils.js';
import { drawHead, drawTorso } from './body.js';
import { HIP, SHOULDER, TORSO_TOP, dot, stroke } from './helpers.js';
import { drawLimb, shoe } from './limbs.js';

export function slideLeg(ctx, side, k, t, colors) {
  const hx = side * lerp(5.4, 6, t);
  const hy = lerp(HIP + 2, -9, t);
  const fx = side * lerp(5.4, 12.5 + k * 0.5, t);
  const fy = lerp(-3, -24 - k * 0.7, t);
  const mx = (hx + fx) / 2 + side * 1.6 * (1 - t);
  const my = (hy + fy) / 2;
  stroke(ctx, colors.leg, 8.4);
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(mx, my);
  ctx.stroke();
  stroke(ctx, colors.leg, lerp(6.6, 6.4, t));
  ctx.beginPath();
  ctx.moveTo(mx, my);
  ctx.lineTo(fx, fy + 2);
  ctx.stroke();
  shoe(ctx, fx, fy + lerp(3, 0, t), lerp(1, 0.95, t), 6, lerp(3, 2.4, t), colors);
}

export function slideArm(ctx, side, t, tw, wing, colors) {
  const from = { sx: side * (tw / 2 - 1), sy: SHOULDER + 2, ex: side * (tw / 2 + 2), ey: -22, hx: side * (tw / 2 + 3), hy: -14 };
  const to = side > 0
    ? { sx: tw / 2 - 1, sy: -15, ex: tw / 2 + 6, ey: -18, hx: tw / 2 + 12, hy: -24 }
    : { sx: -tw / 2 + 1, sy: -13, ex: -tw / 2 - 5, ey: -8, hx: -tw / 2 - 8, hy: -2 };
  const a = {};
  for (const key in from) a[key] = lerp(from[key], to[key], t);
  drawLimb(ctx, a, wing, colors.arm);
}

export function drawSlide(ctx, g, colors, t) {
  const { spec, time } = g;
  const tw = spec.tw;
  const kick = Math.sin(time * 24) * t;

  slideLeg(ctx, 1, kick, t, colors);
  slideLeg(ctx, -1, -kick, t, colors);

  if (spec.tail) {
    ctx.save();
    ctx.translate(0, lerp(HIP - 1, -9, t));
    ctx.scale(1, lerp(1, 0.75, t));
    spec.tail(ctx, g);
    ctx.restore();
  }

  slideArm(ctx, 1, t, tw, spec.wing, colors);
  drawTorso(ctx, colors, lerp(tw, tw + 1, t), lerp(TORSO_TOP, -19, t), lerp(15.5, 15, t));

  ctx.save();
  ctx.translate(0, lerp(g.headY, -25, t));
  const hs = lerp(1, 0.96, t);
  ctx.scale(hs, hs);
  ctx.rotate(0.05 * t);
  drawHead(ctx, g, colors);
  ctx.restore();

  slideArm(ctx, -1, t, tw, spec.wing, colors);

  ctx.save();
  for (let i = 0; i < 6; i++) {
    const u = (time * 2.6 + i / 6) % 1;
    const side = i % 2 ? 1 : -1;
    ctx.globalAlpha = 0.5 * (1 - u) * t;
    ctx.fillStyle = '#ffffff';
    dot(ctx, side * (12 + u * 14 + (i % 3) * 3), 2 - u * 4, 2 + u * 4);
  }
  ctx.restore();
}