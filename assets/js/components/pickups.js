import { POWERUPS } from '../core/powerups.js';
import { FAR, NEAR } from './perspective.js';
import { clamp } from '../core/utils.js';
import { drawPowerBadge } from '../core/powericons.js';
import { extrude } from './solids.js';

export const PICKUP_R = 15;
export const PICKUP_UP = 42;
const SHOW_Z = 1900;

const APPEAR = 0.45;
const VANISH = 0.6;
const GHOST = 0.45;

const backOut = k => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);

const beat = time => 1 + Math.sin(time * 5.5) * 0.11;

function ripple(ctx, colour, r, time, alpha) {
  const t = (time * 0.9) % 1;
  ctx.globalAlpha = (1 - t) * 0.75 * alpha;
  ctx.strokeStyle = colour;
  ctx.lineWidth = r * 0.12 * (1 - t * 0.6);
  ctx.beginPath();
  ctx.arc(0, 0, r * (1.05 + t * 0.95), 0, Math.PI * 2);
  ctx.stroke();
}

function arrive(ctx, c, time, x, y, r) {
  if (c.born === undefined) c.born = time;
  const k = Math.min(1, Math.max(0, time - c.born) / APPEAR);
  if (k >= 1) return 1;
  ctx.save();
  ctx.globalAlpha = 1 - k;
  ctx.strokeStyle = POWERUPS[c.pk].colour;
  ctx.lineWidth = r * 0.22 * (1 - k);
  ctx.beginPath();
  ctx.arc(x, y, r * (0.6 + k * 2.4), 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + k * 1.2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r * (0.8 + k * 2), y + Math.sin(a) * r * (0.8 + k * 2), r * 0.14 * (1 - k), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  return Math.max(0.01, backOut(k));
}

export class PowerFx {
  constructor() {
    this.reset();
  }

  reset() {
    this.auras = {};
    this.ghosts = [];
  }

  update(dt, power) {
    for (const id of ['magnet', 'shield']) {
      const on = power.has(id);
      const aura = this.auras[id];
      if (!aura) {
        if (on) this.auras[id] = { on: true, t: 0 };
        continue;
      }
      if (aura.on !== on) {
        aura.on = on;
        aura.t = 0;
      }
      aura.t += dt;
      if (!on && aura.t >= VANISH) delete this.auras[id];
    }
    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      this.ghosts[i].t += dt;
      if (this.ghosts[i].t >= GHOST * 2) this.ghosts.splice(i, 1);
    }
  }

  aura(id) {
    const aura = this.auras[id];
    if (!aura) return null;
    if (aura.on) {
      const k = Math.min(1, aura.t / APPEAR);
      return { scale: Math.max(0.01, backOut(k)), alpha: Math.min(1, k * 2.5), out: 0 };
    }
    const u = Math.min(1, aura.t / VANISH);
    return { scale: 1 + u * 0.55, alpha: 1 - u, out: u };
  }

  collect(id, x, y, r, label) {
    this.ghosts.push({ id, x, y, r, label, t: 0 });
  }

  draw(ctx) {
    for (const g of this.ghosts) {
      const colour = POWERUPS[g.id].colour;
      const u = Math.min(1, g.t / GHOST);
      ctx.save();
      if (u < 1) {
        ctx.translate(g.x, g.y - u * g.r * 2.4);
        const s = 1 + u * 0.9;
        ctx.scale(s, s);
        ctx.globalAlpha = 1 - u;
        drawPowerBadge(ctx, g.id, g.r);
        ripple(ctx, colour, g.r, g.t * 2.2, 1 - u);
      }
      ctx.restore();
      if (!g.label) continue;
      const w = g.t / (GHOST * 2);
      ctx.save();
      ctx.translate(g.x, g.y - g.r * 3 - w * 46);
      const s = backOut(Math.min(1, w * 3));
      ctx.scale(s, s);
      ctx.globalAlpha = Math.min(1, (1 - w) * 2.5);
      ctx.font = '800 26px ProductSansRegular, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(30,20,0,0.6)';
      ctx.strokeText(g.label, 0, 0);
      ctx.fillStyle = colour;
      ctx.fillText(g.label, 0, 0);
      ctx.restore();
    }
  }
}

export function drawBreak(ctx, x, y, r, colour, u) {
  if (u <= 0 || u >= 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = 1 - u;
  ctx.fillStyle = colour;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const d = r * (1 + u * 0.9);
    ctx.save();
    ctx.translate(Math.cos(a) * d, Math.sin(a) * d + u * u * r * 0.5);
    ctx.rotate(a + u * 4);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.16 * (1 - u * 0.5));
    ctx.lineTo(r * 0.1, r * 0.1);
    ctx.lineTo(-r * 0.1, r * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawBubble(ctx, id, x, y, r, time, alpha = 1) {
  const colour = POWERUPS[id].colour;
  const pulse = beat(time);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  const glow = ctx.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 1.9);
  glow.addColorStop(0, colour);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha * 0.32;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
  ctx.fill();
  ripple(ctx, colour, r, time, alpha);
  ctx.globalAlpha = alpha;
  drawPowerBadge(ctx, id, r);
  ctx.restore();
}

export class Pickup {
  constructor(id, x, up = PICKUP_UP) {
    this.pk = id;
    this.x = x;
    this.up = up;
    this.r = PICKUP_R;
    this.taken = false;
  }

  draw(ctx, p, g, time) {
    const bob = Math.sin(time * 3 + this.x * 0.01) * 3;
    ctx.save();
    ctx.globalAlpha = 0.22 - bob * 0.01;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(this.x, g, this.r * 0.9, this.r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (this.x > this.edge) return;
    const leave = Math.max(0, Math.min(1, (this.x + 10) / 80));
    if (leave <= 0) return;
    const y = g - this.up - bob;
    const grow = arrive(ctx, this, time, this.x, y, this.r);
    drawBubble(ctx, this.pk, this.x, y, this.r * grow * leave, time, leave);
  }
}

const TAU = Math.PI * 2;

const polar = (radius, angle) => [Math.cos(angle) * radius, Math.sin(angle) * radius];

const SHAPES = {
  shield: [[0, -1], [0.86, -0.68], [0.84, 0.08], [0.56, 0.62], [0, 1], [-0.56, 0.62], [-0.84, 0.08], [-0.86, -0.68]],
  magnet: [
    [-0.86, -0.9], [-0.36, -0.9], [-0.36, 0.12],
    ...Array.from({ length: 5 }, (_, i) => polar(0.36, Math.PI - ((i + 1) / 6) * Math.PI)).map(([x, y]) => [x, y + 0.12]),
    [0.36, 0.12], [0.36, -0.9], [0.86, -0.9], [0.86, 0.12],
    ...Array.from({ length: 7 }, (_, i) => polar(0.86, ((i + 1) / 8) * Math.PI)).map(([x, y]) => [x, y + 0.12]),
    [-0.86, 0.12]
  ],
  multiplier: Array.from({ length: 10 }, (_, i) => polar(i % 2 ? 0.5 : 1.12, -Math.PI / 2 + (i * Math.PI) / 5))
};

const EMBLEMS = {
  shield(ctx, to, r) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = r * 0.2;
    ctx.beginPath();
    for (const [x, y] of [[-0.4, 0], [-0.1, 0.3], [0.44, -0.3]]) ctx.lineTo(...to(x, y));
    ctx.stroke();
  },
  magnet(ctx, to) {
    ctx.fillStyle = '#f8fafc';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      for (const [x, y] of [[0.36, -0.9], [0.86, -0.9], [0.86, -0.42], [0.36, -0.42]]) ctx.lineTo(...to(x * side, y));
      ctx.closePath();
      ctx.fill();
    }
  },
  multiplier(ctx, to) {
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    for (const [x, y] of SHAPES.multiplier) ctx.lineTo(...to(x * 0.52, y * 0.52));
    ctx.closePath();
    ctx.fill();
  }
};

export function drawToken(ctx, id, x, y, r, time, alpha = 1) {
  const colour = POWERUPS[id].colour;
  const turn = -0.32;
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const project = (px, py, u) => {
    const depth = px * sin + u * cos;
    const f = 4 / (4 + depth);
    return [(px * cos - u * sin) * r * f, py * r * f, depth];
  };
  ctx.save();
  ctx.translate(x, y);
  const pulse = beat(time);
  ctx.scale(pulse, pulse);
  const glow = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 2.1);
  glow.addColorStop(0, colour);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha * (0.4 + Math.sin(time * 5.5) * 0.14);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.1, 0, TAU);
  ctx.fill();
  ripple(ctx, colour, r, time, alpha);
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round';
  extrude(ctx, SHAPES[id].map(([px, py]) => project(px, py, -0.24)), SHAPES[id].map(([px, py]) => project(px, py, 0.24)), {
    cap: colour,
    edge: '#ffffff',
    line: Math.max(1, r * 0.1),
    side: () => colour,
    light: () => -0.55
  });
  ctx.lineCap = 'round';
  EMBLEMS[id](ctx, (px, py) => project(px, py, -0.27).slice(0, 2), r);
  ctx.restore();
}

export function drawPickup3D(ctx, v, c) {
  if (c.z >= FAR || c.z <= NEAR) return;
  const k = v.F / c.z;
  const bob = Math.sin(v.time * 3 + (c.ph || 0)) * 3;
  const x = v.cx + (c.x - v.x) * k;
  const y = v.hy + (v.eye - c.up - bob) * k;
  const gy = v.hy + v.eye * k;
  const fade = clamp((FAR - c.z) / 600, 0, 1) * v.fade;
  if (c.z > SHOW_Z && c.born === undefined) return;
  const leave = clamp((c.z - v.back * 0.6) / (v.back * 0.4), 0, 1);
  if (leave <= 0) return;
  const grow = arrive(ctx, c, v.time, x, y, PICKUP_R * 1.15 * k) * leave;
  const r = PICKUP_R * 1.15 * k * grow;
  ctx.globalAlpha = fade * leave * 0.25;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(x, gy, r * 0.9, r * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  drawToken(ctx, c.pk, x, y, r, v.time + (c.ph || 0), fade * leave);
  ctx.globalAlpha = 1;
}

export function drawShieldAura(ctx, x, y, r, time, left, alpha = 1) {
  const flicker = (left < 0.25 ? 0.5 + Math.sin(time * 28) * 0.35 : 1) * alpha;
  r *= 1 + Math.sin(time * 5) * 0.035;
  const colour = POWERUPS.shield.colour;
  ctx.save();
  ctx.translate(x, y);
  const body = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.2, 0, 0, r);
  body.addColorStop(0, 'rgba(255,255,255,0)');
  body.addColorStop(0.72, 'rgba(255,255,255,0.04)');
  body.addColorStop(1, colour);
  ctx.globalAlpha = 0.62 * flicker;
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.95 * flicker;
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2.5;
  for (const offset of [0, Math.PI]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, offset - 0.4, offset + 0.4);
    ctx.stroke();
  }
  ctx.lineWidth = r * 0.1;
  ctx.globalAlpha = 0.7 * flicker;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.78, Math.PI * 1.1, Math.PI * 1.4);
  ctx.stroke();
  ctx.restore();
}

function onSphere(r, lat, lon) {
  const x = Math.cos(lat) * Math.sin(lon);
  const y = -Math.sin(lat);
  const z = Math.cos(lat) * Math.cos(lon);
  const tilt = 0.38;
  return [x * r, (y * Math.cos(tilt) + z * Math.sin(tilt)) * r, z * Math.cos(tilt) - y * Math.sin(tilt)];
}

function curve(ctx, front, steps, at) {
  ctx.beginPath();
  let last = at(0);
  for (let i = 1; i <= steps; i++) {
    const next = at(i / steps);
    if ((last[2] + next[2]) / 2 >= 0 === front) {
      ctx.moveTo(last[0], last[1]);
      ctx.lineTo(next[0], next[1]);
    }
    last = next;
  }
  ctx.stroke();
}

export function drawShield3D(ctx, x, y, r, time, left, front, alpha = 1) {
  const flicker = (left < 0.25 ? 0.5 + Math.sin(time * 28) * 0.35 : 1) * alpha;
  r *= 1 + Math.sin(time * 5) * 0.035;
  const colour = POWERUPS.shield.colour;
  ctx.save();
  ctx.translate(x, y);
  if (front) {
    const body = ctx.createRadialGradient(-r * 0.3, -r * 0.36, r * 0.1, 0, 0, r);
    body.addColorStop(0, 'rgba(255,255,255,0.12)');
    body.addColorStop(0.6, 'rgba(255,255,255,0)');
    body.addColorStop(1, colour);
    ctx.globalAlpha = 0.6 * flicker;
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = colour;
  ctx.lineWidth = front ? 1.8 : 1;
  ctx.globalAlpha = (front ? 0.75 : 0.3) * flicker;
  for (let i = 0; i < 6; i++) {
    const lon = 0.26 + (i / 6) * TAU;
    curve(ctx, front, 18, t => onSphere(r, (t - 0.5) * Math.PI, lon));
  }
  for (const lat of [-0.75, 0, 0.75]) curve(ctx, front, 36, t => onSphere(r, lat, t * TAU));
  if (front) {
    ctx.fillStyle = '#fff';
    ctx.globalAlpha = 0.9 * flicker;
    for (let i = 0; i < 6; i++) {
      const [px, py, pz] = onSphere(r, 0, 0.26 + (i / 6) * TAU);
      if (pz < 0) continue;
      ctx.beginPath();
      ctx.arc(px, py, (1.4 + pz * 1.6) * (0.8 + Math.sin(time * 6 - i) * 0.3), 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = '#fff';
    ctx.lineCap = 'round';
    ctx.lineWidth = r * 0.08;
    ctx.globalAlpha = 0.65 * flicker;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.82, Math.PI * 1.1, Math.PI * 1.4);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawMagnet3D(ctx, x, y, r, time, front, alpha = 1) {
  const colour = POWERUPS.magnet.colour;
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 3; i++) {
    const t = (time * 0.9 + i / 3) % 1;
    const radius = r * (1.25 - t * 0.65);
    const height = r * (0.7 - i * 0.6);
    ctx.globalAlpha = (1 - t) * (front ? 0.9 : 0.35) * alpha;
    ctx.strokeStyle = colour;
    ctx.lineWidth = front ? 3 : 1.5;
    ctx.beginPath();
    ctx.ellipse(0, height, radius, radius * 0.3, 0, front ? 0 : Math.PI, front ? Math.PI : TAU);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawMagnetAura(ctx, x, y, r, time, alpha = 1) {
  ctx.save();
  ctx.strokeStyle = POWERUPS.magnet.colour;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const t = (time * 1.2 + i / 3) % 1;
    ctx.globalAlpha = (1 - t) * 0.7 * alpha;
    for (const side of [0, Math.PI]) {
      ctx.beginPath();
      ctx.arc(x, y, r * (1.5 - t * 0.9), side - 0.8, side + 0.8);
      ctx.stroke();
    }
  }
  ctx.restore();
}