import { clamp, lerp } from '../../core/utils.js';
import { TAU, darken, dot, lighten, pill, stroke } from './helpers.js';

export const BASE = { hw: 12.5, hh: 11.5, round: 1, tw: 22, legs: true, wing: false };

export const defaultPaint = c => ({ head: c.body, torso: c.body, arm: c.body, leg: c.dark, shoe: c.scarf });

export function armPose(side, za, g) {
  const sx = side * (g.tw / 2 - 0.5);
  const sy = g.sh;
  const u = (za + 1) / 2;
  let ex = sx + side * lerp(8.5, 6.5, u);
  let ey = sy + lerp(9, 7.5, u);
  let hx = sx + side * lerp(6.5, -0.5, u);
  let hy = sy + lerp(14.5, 4.5, u);

  if (g.air > 0) {
    const f = clamp((g.fall + 1) / 2, 0, 1);
    const jx = side * lerp(10.5, 16, f);
    const jy = lerp(-12, -1.5, f);
    ex = lerp(ex, sx + side * 8.5, g.air);
    ey = lerp(ey, sy + lerp(-2, 1.5, f), g.air);
    hx = lerp(hx, sx + jx, g.air);
    hy = lerp(hy, sy + jy, g.air);
  }
  if (g.lean !== 0) {
    const out = clamp(side * g.lean, 0, 1);
    hx += side * out * 4.5;
    hy -= out * 5;
    ex += side * out * 2;
  }
  return { sx, sy, ex, ey, hx, hy };
}

export function drawLimb(ctx, a, wing, color) {
  if (wing) {
    const dx = a.hx - a.sx;
    const dy = a.hy - a.sy;
    const len = Math.hypot(dx, dy);
    ctx.save();
    ctx.translate(a.sx, a.sy);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(len * 0.45, 0, len * 0.62 + 1.5, 4.4, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    return;
  }
  stroke(ctx, color, 5.8);
  ctx.beginPath();
  ctx.moveTo(a.sx, a.sy);
  ctx.lineTo(a.ex, a.ey);
  ctx.lineTo(a.hx, a.hy);
  ctx.stroke();
  ctx.fillStyle = lighten(color, 0.14);
  dot(ctx, a.hx, a.hy, 3.5);
}

export function drawArm(ctx, side, za, g, color) {
  drawLimb(ctx, armPose(side, za, g), g.spec.wing, color);
}

export function legPose(side, p, g) {
  const z = Math.cos(p);
  const lift = Math.max(0, -Math.sin(p));
  let fx = side * (5.6 + lift * 1.6);
  let fy = -lift * 11 - Math.max(0, z) * 3.2;
  if (g.air > 0) {
    const f = clamp(g.fall, 0, 1);
    const ax = side * lerp(4.6, 8.5, f);
    const ay = -lerp(side < 0 ? 6 : 12.5, 4, f);
    fx = lerp(fx, ax, g.air);
    fy = lerp(fy, ay, g.air);
  }
  return { fx, fy, z, lift: Math.max(0, -fy) / 11 };
}

export function drawLeg(ctx, side, leg, hipY, g, c) {
  const hx = side * 5.4;
  const hy = hipY + 2;
  const fx = leg.fx;
  const fy = leg.fy - 3.2;
  const L = 9.4;
  const dx = fx - hx;
  const dy = fy - hy;
  const reach = Math.max(0.01, Math.hypot(dx, dy));
  const d = Math.min(reach, L * 2 - 0.3);
  const hh = Math.sqrt(Math.max(0, L * L - (d / 2) * (d / 2)));
  const ux = dx / reach;
  const uy = dy / reach;
  const bend = Math.min(hh, 1.7 + leg.lift * 1.4);
  const kx = hx + ux * (d / 2) + side * uy * bend;
  const ky = hy + uy * (d / 2) - side * ux * bend * 0.5;
  const thigh = 8.2;
  const calf = 6.6;
  stroke(ctx, c.leg, thigh);
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(kx, ky);
  ctx.stroke();
  stroke(ctx, c.leg, calf);
  ctx.beginPath();
  ctx.moveTo(kx, ky);
  ctx.lineTo(fx, fy);
  ctx.stroke();
  ctx.fillStyle = darken(c.leg, 0.06);
  dot(ctx, kx, ky, thigh / 2 - 0.4);
  shoe(ctx, leg.fx, leg.fy, 1 - leg.z * 0.05, 6.4 + leg.lift * 1.6, 2.4 + leg.lift * 2, c);
}

export function shoe(ctx, x, y, s, h, sole, c) {
  ctx.fillStyle = c.shoe;
  pill(ctx, x - 5.4 * s, y - h, 10.8 * s, h, [3.6, 3.6, 2, 2]);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = 0.9;
  pill(ctx, x - 5.4 * s, y - sole, 10.8 * s, sole, 1.2);
  ctx.fill();
  ctx.globalAlpha = 1;
}