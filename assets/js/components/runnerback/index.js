export { skinColors } from './colors.js';
import { clamp, lerp } from '../../core/utils.js';
import { drawHat, hatSpec } from '../hats/index.js';
import { drawBlob } from './blob.js';
import { drawHead, drawTorso } from './body.js';
import { skinColors } from './colors.js';
import { HIP, SHOULDER, TORSO_TOP } from './helpers.js';
import { BASE, defaultPaint, drawArm, drawLeg, legPose } from './limbs.js';
import { drawSlide } from './slide.js';
import { botSpec } from './specs/bot.js';
import { ninjaSpec } from './specs/ninja.js';
import { slimeSpec } from './specs/slime.js';
import { ghostSpec } from './specs/ghost.js';
import { snowmanSpec } from './specs/snowman.js';
import { foxSpec } from './specs/fox.js';
import { astronautSpec } from './specs/astronaut.js';
import { frogSpec } from './specs/frog.js';
import { catSpec } from './specs/cat.js';
import { dinoSpec } from './specs/dino.js';
import { alienSpec } from './specs/alien.js';
import { penguinSpec } from './specs/penguin.js';
import { duckSpec } from './specs/duck.js';
import { pigSpec } from './specs/pig.js';
import { bearSpec } from './specs/bear.js';
import { bunnySpec } from './specs/bunny.js';
import { pandaSpec } from './specs/panda.js';
import { owlSpec } from './specs/owl.js';
import { cyclopsSpec } from './specs/cyclops.js';
import { mouseSpec } from './specs/mouse.js';
import { tigerSpec } from './specs/tiger.js';
import { cowSpec } from './specs/cow.js';
import { chickSpec } from './specs/chick.js';
import { koalaSpec } from './specs/koala.js';
import { raccoonSpec } from './specs/raccoon.js';
import { turtleSpec } from './specs/turtle.js';
import { pumpkinSpec } from './specs/pumpkin.js';

const SPECS = {
  'char:bot': botSpec,
  'char:ninja': ninjaSpec,
  'char:slime': slimeSpec,
  'char:ghost': ghostSpec,
  'char:snowman': snowmanSpec,
  'char:fox': foxSpec,
  'char:astronaut': astronautSpec,
  'char:frog': frogSpec,
  'char:cat': catSpec,
  'char:dino': dinoSpec,
  'char:alien': alienSpec,
  'char:penguin': penguinSpec,
  'char:duck': duckSpec,
  'char:pig': pigSpec,
  'char:bear': bearSpec,
  'char:bunny': bunnySpec,
  'char:panda': pandaSpec,
  'char:owl': owlSpec,
  'char:cyclops': cyclopsSpec,
  'char:mouse': mouseSpec,
  'char:tiger': tigerSpec,
  'char:cow': cowSpec,
  'char:chick': chickSpec,
  'char:koala': koalaSpec,
  'char:raccoon': raccoonSpec,
  'char:turtle': turtleSpec,
  'char:pumpkin': pumpkinSpec
};

export const specFor = char => ({ ...BASE, ...(SPECS[char] || SPECS['char:bot']) });

export function drawRunnerBack(r, ctx, pal, speed, time, look = {}, lean = 0) {
  const c = skinColors(pal, look, time);
  const spec = specFor(look.char);
  const hat = !!look.hat && look.hat !== 'hat:none';
  const roll = clamp(r.vis, 0, 1.1);
  const air = clamp(r.airK, 0, 1) * (1 - Math.min(1, roll));
  const fall = clamp(r.vy / (800 * (r.airTempo || 1)), -1, 1);
  const phase = r.clock;
  const k = Math.min(1, speed / 700);
  const slide = Math.min(1, roll);
  const g = { c, spec, time, phase, k, lean, air, fall, hat, look, hw: spec.hw, hh: spec.hh, tw: spec.tw, sh: SHOULDER, headY: -37.5 };
  const colors = (spec.paint || defaultPaint)(c);

  const run = 1 - air;
  const bob = 3 * Math.cos(phase) ** 2 * run;
  const sway = Math.sin(phase) * 1.3 * run;
  const tilt = Math.sin(phase) * 0.06 * run + lean * 0.08;
  const sx = 1 + r.squash * 0.45;
  const sy = 1 - r.squash * 0.45;

  ctx.save();
  ctx.translate(0, r.y);
  ctx.rotate(lean * 0.3);
  ctx.scale(sx, sy);

  if (spec.blob) {
    const kx = lerp(1, 1.2, slide);
    const ky = lerp(1, 0.74, slide);
    ctx.save();
    ctx.scale(kx, ky);
    const top = drawBlob(ctx, spec.blob, g) * ky;
    ctx.restore();
    if (hat) {
      const info = hatSpec(look.hat);
      ctx.save();
      ctx.translate(0, top + 3.5);
      const s = spec.blob === 'snowman' ? 0.9 : 1.15;
      ctx.scale(s, s);
      drawHat(ctx, look.hat, { time, pose: 0, body: c.body, dark: c.dark, back: true, reach: info.reach });
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (slide > 0.03) {
    drawSlide(ctx, g, colors, slide);
    ctx.restore();
    return;
  }

  const hipY = HIP - bob;
  const legs = [
    { side: -1, ...legPose(-1, phase, g) },
    { side: 1, ...legPose(1, phase + Math.PI, g) }
  ];
  legs.sort((a, b) => b.z - a.z);
  const arms = [
    { side: -1, za: -Math.cos(phase) },
    { side: 1, za: Math.cos(phase) }
  ];
  const far = a => a.za > 0.15 && air < 0.5;

  for (const leg of legs) drawLeg(ctx, leg.side, leg, hipY, g, colors);

  ctx.save();
  ctx.translate(sway, -bob);
  ctx.translate(0, HIP);
  ctx.rotate(tilt);
  ctx.translate(0, -HIP);

  for (const a of arms) if (far(a)) drawArm(ctx, a.side, a.za, g, colors.arm);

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

  const nod = Math.sin(phase * 2 - 0.8) * 0.7 * run;
  const headY = g.headY - 1.6 * air * -Math.min(0, fall) + nod;
  ctx.save();
  ctx.translate(-sway * 0.5, headY);
  ctx.rotate(-tilt * 1.6 + lean * 0.14);
  drawHead(ctx, g, colors);
  ctx.restore();

  for (const a of arms) if (!far(a)) drawArm(ctx, a.side, a.za, g, colors.arm);

  ctx.restore();
  ctx.restore();
}