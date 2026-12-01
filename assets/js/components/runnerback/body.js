import { clamp } from '../../core/utils.js';
import { drawHat } from '../hats/index.js';
import { headPath } from './blob.js';
import { TAU, darken, pill } from './helpers.js';

export function drawHead(ctx, g, colors) {
  const { spec, c, hat, look, time } = g;
  if (spec.headBehind) spec.headBehind(ctx, g);
  ctx.fillStyle = colors.head;
  headPath(ctx, spec.hw, spec.hh, spec.round);
  ctx.fill();
  ctx.save();
  headPath(ctx, spec.hw, spec.hh, spec.round);
  ctx.clip();
  ctx.fillStyle = '#000';
  ctx.globalAlpha = 0.1;
  ctx.fillRect(-spec.hw, spec.hh * 0.25, spec.hw * 2, spec.hh);
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(-spec.hw * 0.4, -spec.hh * 0.55, 4.4, 2.2, -0.45, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
  if (spec.headOver) spec.headOver(ctx, g);
  if (hat) {
    ctx.save();
    ctx.translate(0, -spec.hh + 3.5);
    const s = clamp(spec.hw / 12.5, 0.9, 1.2);
    ctx.scale(s, s);
    drawHat(ctx, look.hat, { time, pose: 0, body: c.body, dark: c.dark, back: true });
    ctx.restore();
  }
}

export function drawTorso(ctx, colors, tw, top, height) {
  ctx.fillStyle = colors.torso;
  pill(ctx, -tw / 2, top, tw, height, [7.5, 7.5, 4, 4]);
  ctx.fill();
  ctx.save();
  pill(ctx, -tw / 2, top, tw, height, [7.5, 7.5, 4, 4]);
  ctx.clip();
  ctx.fillStyle = darken(colors.torso, 0.18);
  ctx.globalAlpha = 0.6;
  ctx.fillRect(-tw / 2, top + height - 5.5, tw, 5);
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#000';
  ctx.fillRect(-tw / 2, top + height * 0.45, tw, height);
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#fff';
  ctx.fillRect(-tw / 2 + 3, top + 2, 3, Math.min(6, height - 4));
  ctx.restore();
  ctx.globalAlpha = 1;
}