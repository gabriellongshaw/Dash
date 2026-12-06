import { POWERUPS } from '../core/powerups.js';
import { FAR, NEAR } from './perspective.js';
import { clamp } from '../core/utils.js';
import { drawPowerBadge } from '../core/powericons.js';

export const PICKUP_R = 15;
export const PICKUP_UP = 42;

export function drawBubble(ctx, id, x, y, r, time, alpha = 1) {
  const colour = POWERUPS[id].colour;
  const pulse = 1 + Math.sin(time * 5) * 0.04;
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
    drawBubble(ctx, this.pk, this.x, g - this.up - bob, this.r, time);
  }
}

export function drawPickup3D(ctx, v, c) {
  if (c.z >= FAR || c.z <= NEAR) return;
  const k = v.F / c.z;
  const bob = Math.sin(v.time * 3 + (c.ph || 0)) * 3;
  const x = v.cx + (c.x - v.x) * k;
  const y = v.hy + (v.eye - c.up - bob) * k;
  const gy = v.hy + v.eye * k;
  const fade = clamp((FAR - c.z) / 600, 0, 1) * v.fade;
  const r = PICKUP_R * 1.15 * k;
  ctx.globalAlpha = fade * 0.25;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(x, gy, r * 0.9, r * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  drawBubble(ctx, c.pk, x, y, r, v.time, fade);
  ctx.globalAlpha = 1;
}

export function drawShieldAura(ctx, x, y, r, time, left) {
  const flicker = left < 0.25 ? 0.5 + Math.sin(time * 28) * 0.35 : 1;
  ctx.save();
  ctx.globalAlpha = 0.18 * flicker;
  ctx.fillStyle = POWERUPS.shield.colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.85 * flicker;
  ctx.strokeStyle = POWERUPS.shield.colour;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawMagnetAura(ctx, x, y, r, time) {
  ctx.save();
  ctx.strokeStyle = POWERUPS.magnet.colour;
  ctx.lineWidth = 2;
  for (let i = 0; i < 2; i++) {
    const t = (time * 1.2 + i * 0.5) % 1;
    ctx.globalAlpha = (1 - t) * 0.4;
    ctx.beginPath();
    ctx.arc(x, y, r * (1.5 - t * 0.9), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}