import { clamp, lerp } from '../../core/utils.js';
import { drawHat, hatSpec } from '../hats/index.js';
import { drawBlob } from './blob.js';
import { drawHead, drawTorso } from './body.js';
import { skinColors } from './colors.js';
import { HIP, SHOULDER, TORSO_TOP, stroke } from './helpers.js';
import { specFor } from './index.js';
import { defaultPaint, drawLimb, shoe } from './limbs.js';

const SIT_TIME = 0.5;

export function drawSit(ctx, pal, time, look, since) {
  const c = skinColors(pal, look, time);
  const spec = specFor(look.char);
  const hat = !!look.hat && look.hat !== 'hat:none';
  const colors = (spec.paint || defaultPaint)(c);
  const k = clamp(since / SIT_TIME, 0, 1);
  const sit = k * k * (3 - 2 * k);
  const bounce = Math.sin(clamp((since - SIT_TIME) / 0.3, 0, 1) * Math.PI) * 2;
  const drop = sit * 13 - bounce;
  const g = { c, spec, time, phase: 0, k: 0, lean: 0, air: 0, fall: 0, hat, look, hw: spec.hw, hh: spec.hh, tw: spec.tw, sh: SHOULDER, headY: -37.5 };

  ctx.save();
  ctx.translate(0, -Math.sin(k * Math.PI) * 9);
  if (spec.blob) {
    ctx.scale(1 + sit * 0.18, 1 - sit * 0.22);
    const top = drawBlob(ctx, spec.blob, g);
    if (hat) {
      ctx.translate(0, top + 3.5);
      drawHat(ctx, look.hat, { time, pose: 0, body: c.body, dark: c.dark, back: true, reach: hatSpec(look.hat).reach });
    }
    ctx.restore();
    return;
  }

  for (const side of [-1, 1]) {
    const hip = { x: side * 5.4, y: HIP + drop + 2 };
    const foot = { x: side * lerp(5.6, 17, sit), y: lerp(0, -7, sit) };
    stroke(ctx, colors.leg, 7.4);
    ctx.beginPath();
    ctx.moveTo(hip.x, hip.y);
    ctx.quadraticCurveTo(side * lerp(6, 15, sit), lerp(-8, -11, sit), foot.x, foot.y - 3);
    ctx.stroke();
    shoe(ctx, foot.x, foot.y, 0.95, 7, 4.5, colors);
  }

  ctx.translate(0, drop);
  drawTorso(ctx, colors, spec.tw, TORSO_TOP, 15.5);
  if (spec.tail) {
    ctx.save();
    ctx.translate(0, HIP - 1);
    spec.tail(ctx, g);
    ctx.restore();
  }
  if (spec.pack) {
    ctx.save();
    ctx.translate(0, -22.5);
    spec.pack(ctx, g);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(0, g.headY + sit * 1.5);
  ctx.rotate(Math.sin(time * 3) * 0.07 * sit);
  drawHead(ctx, g, colors);
  ctx.restore();
  for (const side of [-1, 1]) {
    const sx = side * (spec.tw / 2 - 0.5);
    const hy = lerp(SHOULDER + 14, -drop - 1, sit);
    drawLimb(ctx, { sx, sy: SHOULDER, ex: sx + side * lerp(8, 7, sit), ey: (SHOULDER + hy) / 2, hx: sx + side * lerp(5, 11, sit), hy }, spec.wing, colors.arm);
  }
  ctx.restore();
}
