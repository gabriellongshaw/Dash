import { headwearHats } from './headwear.js';
import { regalHats } from './regal.js';
import { foodHats } from './food.js';
import { natureHats } from './nature.js';
import { gadgetsHats } from './gadgets.js';
import { SPEC } from './spec.js';

const hats = {
  ...headwearHats,
  ...regalHats,
  ...foodHats,
  ...natureHats,
  ...gadgetsHats
};

export function hatSpec(id) {
  const spec = SPEC[id] || [0.85, 14];
  return { scale: spec[0], reach: Math.min(14, Math.max(6, spec[0] * spec[1])), sink: spec[2] === undefined ? 1 : spec[2] };
}

export function drawHat(ctx, id, info) {
  const draw = hats[id];
  if (!draw) return;
  const { scale } = hatSpec(id);
  ctx.save();
  ctx.scale(scale, scale);
  draw(ctx, info);
  ctx.restore();
}