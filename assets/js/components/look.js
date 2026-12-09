import { resolveLook, resolveWorld } from '../core/cosmetics.js';
import { createScene, drawRunnerTo } from './preview.js';

export const createLookScene = (equipped, dark) => createScene(resolveWorld(equipped.world), dark, 7000);

export const drawLookTo = (canvas, palette, equipped, scene) =>
  drawRunnerTo(canvas, palette, resolveLook(equipped), { scale: 1.7, time: 0, clock: 0.6, scene });