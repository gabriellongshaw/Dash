import { clamp } from '../../core/utils.js';
import { drawHat, hatSpec } from '../hats/index.js';
import { drawBlob } from './blob.js';
import { drawHead, drawTorso } from './body.js';
import { skinColors } from './colors.js';
import { HIP, SHOULDER, TORSO_TOP, darken, dot, stroke } from './helpers.js';
import { specFor } from './index.js';
import { defaultPaint, drawLimb, shoe } from './limbs.js';

const middle = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, s: (a.s + b.s) / 2, depth: (a.depth + b.depth) / 2 });

const atLeast = (x, y, length, fx, fy) => {
  const d = Math.hypot(x, y);
  if (d >= length) return [x, y];
  return d > 0.001 ? [(x / d) * length, (y / d) * length] : [fx * length, fy * length];
};

function frame(ctx, top, bottom, left, right, width, height, anchor) {
  const s = (top.s + bottom.s) / 2;
  const [ax, ay] = atLeast((right.x - left.x) / width, (right.y - left.y) / width, s * 0.7, 1, 0);
  let [bx, by] = atLeast((bottom.x - top.x) / height, (bottom.y - top.y) / height, s * 0.6, -ay / s, ax / s);
  const cross = ax * by - ay * bx;
  const floor = Math.hypot(ax, ay) * Math.hypot(bx, by) * 0.55;
  if (Math.abs(cross) < floor) {
    const turn = cross < 0 ? -1 : 1;
    const length = Math.hypot(bx, by);
    const side = Math.hypot(ax, ay);
    bx = (-ay / side) * length * turn;
    by = (ax / side) * length * turn;
  }
  ctx.transform(ax, ay, bx, by, top.x - bx * anchor, top.y - by * anchor);
}

function tilt(doll, from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const want = Math.atan2(dx, -dy);
  const trust = clamp(Math.hypot(dx, dy) / (from.s * 9), 0.02, 1);
  const last = doll.tilt ?? 0;
  const turn = Math.atan2(Math.sin(want - last), Math.cos(want - last));
  doll.tilt = last + turn * trust * 0.35;
  return doll.tilt;
}

export function drawRagdoll(ctx, doll, project, pal, time, look = {}) {
  const c = skinColors(pal, look, time);
  const spec = specFor(look.char);
  const colors = (spec.paint || defaultPaint)(c);
  const hat = !!look.hat && look.hat !== 'hat:none';
  const j = {};
  for (const [name, p] of Object.entries(doll.points)) j[name] = project(p);
  const chest = middle(j.sl, j.sr);
  const pelvis = middle(j.hl, j.hr);
  const g = { c, spec, time, phase: 0, k: 0, lean: 0, air: 1, fall: 0, hat, look, hw: spec.hw, hh: spec.hh, tw: spec.tw, sh: SHOULDER, headY: -37.5 };

  if (spec.blob) {
    const feet = middle(j.fl, j.fr);
    ctx.save();
    frame(ctx, j.head, feet, j.sl, j.sr, 21, 36, -36);
    const top = drawBlob(ctx, spec.blob, g);
    if (hat) {
      const size = spec.blob === 'snowman' ? 0.9 : 1.15;
      ctx.translate(0, top + 3.5);
      ctx.scale(size, size);
      drawHat(ctx, look.hat, { time, pose: 0, body: c.body, dark: c.dark, back: true, reach: hatSpec(look.hat).reach });
    }
    ctx.restore();
    return j.head;
  }

  const leg = (hip, knee, foot) => () => {
    const s = knee.s;
    ctx.save();
    stroke(ctx, colors.leg, 8.2 * s);
    ctx.beginPath();
    ctx.moveTo(hip.x, hip.y);
    ctx.lineTo(knee.x, knee.y);
    ctx.stroke();
    stroke(ctx, colors.leg, 6.6 * s);
    ctx.beginPath();
    ctx.moveTo(knee.x, knee.y);
    ctx.lineTo(foot.x, foot.y);
    ctx.stroke();
    ctx.fillStyle = darken(colors.leg, 0.06);
    dot(ctx, knee.x, knee.y, 3.7 * s);
    ctx.translate(foot.x, foot.y);
    ctx.rotate(Math.atan2(knee.x - foot.x, foot.y - knee.y) * 0.8);
    ctx.scale(foot.s, foot.s);
    shoe(ctx, 0, 3, 1, 6.4, 2.4, colors);
    ctx.restore();
  };
  const arm = (shoulder, elbow, hand) => () => {
    const s = elbow.s;
    const at = p => [(p.x - shoulder.x) / s, (p.y - shoulder.y) / s];
    const [ex, ey] = at(elbow);
    const [hx, hy] = at(hand);
    ctx.save();
    ctx.translate(shoulder.x, shoulder.y);
    ctx.scale(s, s);
    drawLimb(ctx, { sx: 0, sy: 0, ex, ey, hx, hy }, spec.wing, colors.arm);
    ctx.restore();
  };
  const torso = () => {
    ctx.save();
    frame(ctx, chest, pelvis, j.sl, j.sr, 21, 12, SHOULDER);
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
    ctx.restore();
  };
  const head = () => {
    ctx.save();
    ctx.translate(j.head.x, j.head.y);
    ctx.rotate(tilt(doll, chest, j.head));
    ctx.scale(j.head.s, j.head.s);
    drawHead(ctx, g, colors);
    ctx.restore();
  };

  const parts = [
    [middle(j.kl, j.fl).depth, leg(j.hl, j.kl, j.fl)],
    [middle(j.kr, j.fr).depth, leg(j.hr, j.kr, j.fr)],
    [middle(chest, pelvis).depth, torso],
    [j.head.depth - 2, head],
    [j.el.depth, arm(j.sl, j.el, j.wl)],
    [j.er.depth, arm(j.sr, j.er, j.wr)]
  ];
  parts.sort((a, b) => b[0] - a[0]);
  for (const [, paint] of parts) paint();
  return j.head;
}