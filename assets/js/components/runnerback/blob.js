import { lerp } from '../../core/utils.js';
import { TAU, dot, lighten, pill, stroke } from './helpers.js';

export function headPath(ctx, hw, hh, round) {
  ctx.beginPath();
  ctx.roundRect(-hw, -hh, hw * 2, hh * 2, lerp(3, Math.min(hw, hh), round));
}

export function drawBlob(ctx, kind, g) {
  const { c } = g;
  const hop = Math.abs(Math.sin(g.phase));
  const run = 1 - g.air;
  let top = -34;
  if (kind === 'slime') {
    const sy = 1 + (hop - 0.5) * 0.16 * run + g.air * -g.fall * 0.08;
    const sx = 2 - sy;
    const y = -hop * 6 * run - g.air * 3;
    ctx.save();
    ctx.translate(0, y);
    ctx.scale(sx, sy);
    const wob = Math.sin(g.time * 2) * 1.2;
    ctx.fillStyle = c.body;
    pill(ctx, -16, -33 + wob, 32, 33 - wob, [16, 16, 7, 7]);
    ctx.fill();
    ctx.fillStyle = c.dark;
    ctx.globalAlpha = 0.28;
    pill(ctx, -16, -6, 32, 6, [0, 0, 7, 7]);
    ctx.fill();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-7, -25 + wob, 4.5, 2.8, -0.5, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.2;
    for (const [x, yy, r] of [[5, -14, 3.2], [-4, -8, 2], [8, -22, 1.8]]) dot(ctx, x, yy, r);
    ctx.globalAlpha = 1;
    ctx.restore();
    top = -33 * sy + y + wob;
  } else if (kind === 'ghost') {
    const y = -7 - Math.sin(g.time * 5) * 2 - g.air * 2;
    ctx.save();
    ctx.translate(0, y);
    ctx.rotate(Math.sin(g.phase) * 0.04);
    const w = 28;
    ctx.fillStyle = c.body;
    pill(ctx, -w / 2, -38, w, 30, [14, 14, 0, 0]);
    ctx.fill();
    const n = 3;
    const sw = w / n;
    ctx.beginPath();
    ctx.moveTo(w / 2, -9);
    ctx.lineTo(w / 2, -8);
    for (let i = 0; i < n; i++) {
      const x1 = w / 2 - i * sw;
      const wob = Math.sin(g.time * 10 + i * 2) * 2.4;
      ctx.quadraticCurveTo(x1 - sw / 2, 0 + wob * 0.6, x1 - sw, -8);
    }
    ctx.lineTo(-w / 2, -9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.22;
    pill(ctx, -w / 2 + 5, -34, w - 14, 4, 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    for (const side of [-1, 1]) {
      const za = side < 0 ? Math.cos(g.phase) : -Math.cos(g.phase);
      ctx.fillStyle = lighten(c.body, 0.1);
      ctx.beginPath();
      ctx.ellipse(side * (w / 2 + 1), -17 + za * -2.5 - g.air * 6, 3.4, 5.4, side * 0.3, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    top = -38 + y;
  } else {
    const sy = 1 + (hop - 0.5) * 0.08 * run;
    const y = -hop * 3 * run - g.air * 2;
    ctx.save();
    ctx.translate(0, y);
    ctx.scale(2 - sy, sy);
    const sw = Math.sin(g.phase) * 0.06;
    ctx.rotate(sw);
    for (const side of [-1, 1]) {
      const za = side < 0 ? Math.cos(g.phase) : -Math.cos(g.phase);
      const u = (za + 1) / 2;
      const air = g.air;
      const ox = side * lerp(13, 15, air);
      const oy = lerp(-16 - u * 6, -26, air);
      const tx = side * lerp(21 + (1 - u) * 3, 24, air);
      const ty = lerp(-22 - u * 8, -34, air);
      stroke(ctx, '#78350f', 2.6);
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(tx, ty);
      ctx.moveTo((ox + tx) / 2, (oy + ty) / 2);
      ctx.lineTo(tx - side * 1, ty - 4.5);
      ctx.stroke();
    }
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, -11, 13.5, 11.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.ellipse(0, -4, 12, 4.5, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, -32, 11, 10.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.ellipse(0, -26, 10, 3.6, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    const t = g.time * 14;
    ctx.fillStyle = c.scarf;
    pill(ctx, -11.5, -23.5, 23, 5, 2.5);
    ctx.fill();
    stroke(ctx, c.scarf, 4);
    for (const [dir, ph] of [[-1, 0], [1, 1.4]]) {
      ctx.beginPath();
      ctx.moveTo(dir * 3, -20);
      ctx.quadraticCurveTo(dir * (8 + g.k * 3), -15 + Math.sin(t + ph) * 1.5, dir * (11 + g.k * 6), -9 + Math.sin(t + ph + 1) * 3);
      ctx.stroke();
    }
    ctx.restore();
    top = -42.5 * sy + y;
  }
  return top;
}