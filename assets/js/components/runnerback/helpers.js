import { parseColor, tintColor, toCss } from '../../core/utils.js';

export const TAU = Math.PI * 2;

export const HIP = -16;

export const SHOULDER = -27;

export const TORSO_TOP = -30;

export const mix = (c, to, t) => toCss(tintColor(parseColor(c), to, t));

export const lighten = (c, t) => mix(c, [255, 255, 255, 1], t);

export const darken = (c, t) => mix(c, [0, 0, 0, 1], t);

export function pill(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function dot(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

export function tri(ctx, x1, y1, x2, y2, x3, y3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

export function stroke(ctx, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}