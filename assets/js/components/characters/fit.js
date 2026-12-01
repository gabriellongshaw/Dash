import { lerp } from '../../core/utils.js';

const HEAD_RADIUS = {
  'char:bot': [11, 13],
  'char:ninja': [11, 13],
  'char:slime': [17, 14],
  'char:fox': [11, 13],
  'char:ghost': [17, 15],
  'char:astronaut': [12, 13],
  'char:frog': [13, 13],
  'char:cat': [12, 13],
  'char:dino': [11, 13],
  'char:alien': [15, 13],
  'char:penguin': [15, 13],
  'char:duck': [15, 13],
  'char:pig': [14, 13],
  'char:bear': [14, 13],
  'char:bunny': [14, 13],
  'char:panda': [14, 13],
  'char:owl': [15, 13],
  'char:cyclops': [13, 13],
  'char:snowman': [16, 14],
  'char:mouse': [13, 13],
  'char:tiger': [13, 13],
  'char:cow': [14, 13],
  'char:chick': [15, 14],
  'char:koala': [14, 13],
  'char:raccoon': [13, 13],
  'char:turtle': [13, 13],
  'char:pumpkin': [15, 14]
};

const MAX_SINK = 4;

export function hatFit(id, w, pose, reach, clock, sink = 1) {
  const range = HEAD_RADIUS[id] || HEAD_RADIUS['char:bot'];
  const r = lerp(range[0], range[1], pose);
  const edge = Math.max(0, reach - (w / 2 - r));
  const drop = r - Math.sqrt(Math.max(0, r * r - edge * edge));
  const bob = id === 'char:slime' ? Math.sin(clock * 2) * 1.6 * (1 - pose) : 0;
  return { x: w / 2 - 17, y: Math.min(MAX_SINK, drop * 0.9 + 0.5) * sink + bob };
}