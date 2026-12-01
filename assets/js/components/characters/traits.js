import { lerp } from '../../core/utils.js';

export const TRAITS = {
  'char:bot': { legs: true, scarf: (h, pose) => -h / 2 + lerp(13, 8, pose) },
  'char:ninja': { legs: true, scarf: (h, pose) => -h / 2 + lerp(7, 5, pose) },
  'char:slime': { legs: false, scarf: null },
  'char:fox': { legs: true, scarf: null },
  'char:ghost': { legs: false, scarf: null },
  'char:astronaut': { legs: true, scarf: null },
  'char:frog': { legs: true, scarf: null },
  'char:cat': { legs: true, scarf: null },
  'char:dino': { legs: true, scarf: null },
  'char:alien': { legs: true, scarf: null },
  'char:penguin': { legs: true, scarf: null },
  'char:duck': { legs: true, scarf: null },
  'char:pig': { legs: true, scarf: null },
  'char:bear': { legs: true, scarf: null },
  'char:bunny': { legs: true, scarf: null },
  'char:panda': { legs: true, scarf: null },
  'char:owl': { legs: true, scarf: null },
  'char:cyclops': { legs: true, scarf: null },
  'char:snowman': { legs: true, scarf: null },
  'char:mouse': { legs: true, scarf: null },
  'char:tiger': { legs: true, scarf: null },
  'char:cow': { legs: true, scarf: null },
  'char:chick': { legs: true, scarf: null },
  'char:koala': { legs: true, scarf: null },
  'char:raccoon': { legs: true, scarf: null },
  'char:turtle': { legs: true, scarf: null },
  'char:pumpkin': { legs: true, scarf: null }
};

export const traitsOf = id => TRAITS[id] || TRAITS['char:bot'];