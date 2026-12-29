import { clamp, mixColor, parseColor, toCss } from '../core/utils.js';
import { LANE_W } from './lanes.js';
import { drawProp, propsFor, tone } from './roadside.js';
import { circle, extrude } from './solids.js';
import { shade } from './textures.js';

export const NEAR = 8;
export const FAR = 2800;
const SAW_TEETH = 11;
const SAW_SWING = 0.45;
const SAW_STILL = 0.3;
const SHADOW_LAYERS = 6;

const FADE = 1100;
const PROP_FADE = 1100;
const ROAD_FAR = 80000;
const SLEEPER = 38;
const ROAD_HALF = LANE_W * 1.5;
const PROP_SCALE = 1.7;
const PROP_HALF = 46 * PROP_SCALE;
const BUILD_GAP = 30;
const PROP_ROWS = [
  { off: 0, gap: 110, salt: 0 },
  { off: 70, gap: 130, salt: 977 },
  { off: 170, gap: 160, salt: 311 },
  { off: 290, gap: 200, salt: 733 }
];
const COVER_ROW = { gap: 52, salt: 4177 };
const ARCH_GAP = 1500;
const ARCH_Y = 400;
const ARCH_NEAR = 20;
const ARCH_X = ROAD_HALF + 30;
const FLAGS = ['#f43f5e', '#facc15', '#38bdf8', '#34d399', '#f8fafc'];
const STRIPE = 100;
const DASH = 60;

const face = { x: 0, y: 0, w: 0, h: 0 };

export function makeView() {
  return { fade: 1, w: 0, h: 0, cx: 0, hy: 0, F: 1, eye: 38, x: 0, p: null, pal: null, hazard: null, pylon: null, props: null, cover: null, style: 'tiles', night: 0, time: 0, scroll: 0, speed: 0, reduced: false };
}

const roofShades = base => [mix(base, '#000000', 0.12), mix(base, '#ffffff', 0.45), mix(base, '#ffffff', 0.65), mix(base, '#ffffff', 0.3), mix(base, '#000000', 0.25)];

const deckShades = (base, mid, pal) => ({
  under: mix(mid, '#000000', 0.55),
  brace: mix(mid, '#000000', 0.25),
  base,
  light: mix(base, '#ffffff', 0.2),
  dark: mix(base, '#000000', 0.15),
  groove: mix(base, '#000000', 0.45),
  lip: mix(base, '#ffffff', 0.5),
  rail: pal.hazard,
  post: pal.hazardDark,
  cap: pal.hazardLight
});

export function makeColors(pal, p) {
  return {
    hazard: { front: pal.hazard, top: pal.hazardLight, side: pal.hazardDark },
    gate: { front: pal.hazardDark, top: pal.hazard, side: pal.hazardDark },
    train: { front: pal.hazardDark, top: pal.hazardLight, side: pal.hazard },
    roof: roofShades(mix(p.mid, pal.hazardDark, 0.2)),
    deck: deckShades(mix(pal.hazardLight, p.mid, 0.55), p.mid, pal),
    pylon: { front: p.far, top: p.far, side: p.mid }
  };
}

function ground(ctx, v, x0, x1, za, zb) {
  const ka = v.F / Math.max(za, NEAR);
  const kb = v.F / zb;
  const ya = v.hy + v.eye * ka;
  const yb = v.hy + v.eye * kb;
  ctx.beginPath();
  ctx.moveTo(v.cx + (x0 - v.x) * ka, ya);
  ctx.lineTo(v.cx + (x1 - v.x) * ka, ya);
  ctx.lineTo(v.cx + (x1 - v.x) * kb, yb);
  ctx.lineTo(v.cx + (x0 - v.x) * kb, yb);
  ctx.closePath();
  ctx.fill();
}

function box(ctx, v, c, x0, x1, y0, y1, z0, z1) {
  if (z1 <= NEAR) return false;
  const ka = v.F / Math.max(z0, NEAR);
  const kb = v.F / z1;
  const ax0 = v.cx + (x0 - v.x) * ka;
  const ax1 = v.cx + (x1 - v.x) * ka;
  const ay0 = v.hy + (v.eye - y0) * ka;
  const ay1 = v.hy + (v.eye - y1) * ka;
  const bx0 = v.cx + (x0 - v.x) * kb;
  const bx1 = v.cx + (x1 - v.x) * kb;
  const by0 = v.hy + (v.eye - y0) * kb;
  const by1 = v.hy + (v.eye - y1) * kb;
  ctx.fillStyle = c.side;
  if (v.x < x0) {
    ctx.beginPath();
    ctx.moveTo(ax0, ay1);
    ctx.lineTo(bx0, by1);
    ctx.lineTo(bx0, by0);
    ctx.lineTo(ax0, ay0);
    ctx.closePath();
    ctx.fill();
    shade(ctx, ax0, 0, bx0, 0, 'rgba(0,0,0,0)', 'rgba(0,0,0,0.32)');
  } else if (v.x > x1) {
    ctx.beginPath();
    ctx.moveTo(ax1, ay1);
    ctx.lineTo(bx1, by1);
    ctx.lineTo(bx1, by0);
    ctx.lineTo(ax1, ay0);
    ctx.closePath();
    ctx.fill();
    shade(ctx, ax1, 0, bx1, 0, 'rgba(0,0,0,0)', 'rgba(0,0,0,0.32)');
  }
  if (v.eye > y1) {
    ctx.fillStyle = c.top;
    ctx.beginPath();
    ctx.moveTo(ax0, ay1);
    ctx.lineTo(ax1, ay1);
    ctx.lineTo(bx1, by1);
    ctx.lineTo(bx0, by1);
    ctx.closePath();
    ctx.fill();
    shade(ctx, 0, ay1, 0, by1, 'rgba(255,255,255,0.14)', 'rgba(0,0,0,0.12)');
  } else if (v.eye < y0) {
    ctx.beginPath();
    ctx.moveTo(ax0, ay0);
    ctx.lineTo(ax1, ay0);
    ctx.lineTo(bx1, by0);
    ctx.lineTo(bx0, by0);
    ctx.closePath();
    ctx.fillStyle = c.side;
    ctx.fill();
  }
  if (z0 < NEAR) return false;
  ctx.fillStyle = c.front;
  ctx.fillRect(ax0, ay1, ax1 - ax0, ay0 - ay1);
  ctx.beginPath();
  ctx.rect(ax0, ay1, ax1 - ax0, ay0 - ay1);
  shade(ctx, 0, ay1, 0, ay0, 'rgba(255,255,255,0.16)', 'rgba(0,0,0,0.22)');
  face.x = ax0;
  face.y = ay1;
  face.w = ax1 - ax0;
  face.h = ay0 - ay1;
  return true;
}

function panel(ctx, v, colour, points) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (const [x, y, z] of points) ctx.lineTo(...sidePoint(v, x, y, z));
  ctx.closePath();
  ctx.fill();
}

function roof(ctx, v, o, z1) {
  if (v.eye <= o.y1 || z1 <= NEAR) return;
  const w = o.x1 - o.x0;
  const cars = Math.max(1, Math.round((z1 - o.z) / CAR));
  const len = (z1 - o.z) / cars;
  for (let i = cars - 1; i >= 0; i--) {
    const za = Math.max(o.z + i * len + 4, NEAR);
    const zb = o.z + (i + 1) * len - 4;
    if (zb <= za) continue;
    const strip = (colour, from, to, rise0, rise1, near = za, far = zb) =>
      panel(ctx, v, colour, [[o.x0 + w * from, o.y1 + rise0, near], [o.x0 + w * to, o.y1 + rise1, near], [o.x0 + w * to, o.y1 + rise1, far], [o.x0 + w * from, o.y1 + rise0, far]]);
    strip(v.roof[0], 0, 0.14, 0, 6);
    strip(v.roof[1], 0.14, 0.38, 6, 8);
    strip(v.roof[2], 0.38, 0.62, 8, 8);
    strip(v.roof[3], 0.62, 0.86, 8, 6);
    strip(v.roof[4], 0.86, 1, 6, 0);
    for (let z = za + 18; z + 8 < zb; z += 46) {
      strip('rgba(30,40,60,0.28)', 0.14, 0.86, 8.5, 8.5, z, z + 5);
      strip('rgba(255,255,255,0.65)', 0.14, 0.86, 9, 9, z + 5, z + 8);
    }
    strip(v.pal.hazard, 0.02, 0.07, 1.5, 3.5);
    strip(v.pal.hazard, 0.93, 0.98, 3.5, 1.5);
  }
}

function ramp(ctx, v, o, z1) {
  const near = Math.max(o.z, NEAR);
  const at = z => o.y1 * clamp((z - o.z) / o.d, 0, 1);
  const w = o.x1 - o.x0;
  const side = (o.x0 + o.x1) / 2 >= v.x ? o.x0 : o.x1;
  const slope = (colour, from, to, za, zb, rise = 0) =>
    panel(ctx, v, colour, [[o.x0 + w * from, at(za) + rise, za], [o.x0 + w * to, at(za) + rise, za], [o.x0 + w * to, at(zb) + rise, zb], [o.x0 + w * from, at(zb) + rise, zb]]);
  panel(ctx, v, v.deck.under, [[side, 0, near], [side, at(near), near], [side, o.y1, z1], [side, 0, z1]]);
  for (let i = 1; i < 4; i++) {
    const z = o.z + (o.d * i) / 3.4;
    if (z > near) panel(ctx, v, v.deck.brace, [[side, 0, z - 6], [side, at(z), z - 6], [side, at(z), z + 6], [side, 0, z + 6]]);
  }
  slope(v.deck.base, 0, 1, near, z1);
  for (let i = 0; i < 9; i++) {
    const za = o.z + (o.d * i) / 9;
    const zb = za + o.d / 9;
    if (za < near) continue;
    slope(i % 2 ? v.deck.light : v.deck.dark, 0.08, 0.92, za, zb);
    slope(v.deck.groove, 0.08, 0.92, za, za + 3, 0.5);
    slope(v.deck.lip, 0.08, 0.92, za + 3, za + 6, 1);
  }
  for (const x of [o.x0, o.x1 - w * 0.09]) {
    const from = (x - o.x0) / w;
    slope(v.deck.rail, from, from + 0.09, near, z1, 3);
    for (const z of [near, o.z + o.d / 2, z1 - 8]) {
      if (z < near) continue;
      panel(ctx, v, v.deck.post, [[x, at(z), z], [x + w * 0.09, at(z), z], [x + w * 0.09, at(z) + 30, z], [x, at(z) + 30, z]]);
      panel(ctx, v, v.deck.cap, [[x, at(z) + 30, z], [x + w * 0.09, at(z) + 30, z], [x + w * 0.09, at(z) + 37, z], [x, at(z) + 37, z]]);
    }
  }
}

function sideWall(ctx, v) {
  const { p } = v;
  const H = 22;
  for (let side = -1; side <= 1; side += 2) {
    const xi = side * (ROAD_HALF + 8);
    const xo = side * (ROAD_HALF + 16);
    ctx.fillStyle = p.mid;
    sideQuad(ctx, v, xi, 0, H, NEAR, FAR);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fill();
    ctx.fillStyle = p.groundLine;
    ctx.globalAlpha = 0.55;
    sideQuad(ctx, v, xi, H * 0.55, H * 0.7, NEAR, FAR);
    ctx.fill();
    ctx.globalAlpha = 1;
    const shift = v.scroll % 64;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    for (let z = -shift; z < FAR; z += 64) {
      if (z + 5 <= NEAR) continue;
      sideQuad(ctx, v, xi, 0, H, Math.max(z, NEAR), z + 5);
      ctx.fill();
    }
    const a = sidePoint(v, xi, H, NEAR);
    const b = sidePoint(v, xo, H, NEAR);
    const c = sidePoint(v, xo, H, FAR);
    const d = sidePoint(v, xi, H, FAR);
    ctx.fillStyle = p.far;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineTo(c[0], c[1]);
    ctx.lineTo(d[0], d[1]);
    ctx.closePath();
    ctx.fill();
  }
}

const mix = (a, b, t) => toCss(mixColor(parseColor(a), parseColor(b), t));

function bands(ctx, v, gap, len, fn) {
  const shift = v.scroll % gap;
  const base = Math.floor(v.scroll / gap);
  for (let z = -shift, i = 0; z < FAR; z += gap, i++) {
    if (z + len <= NEAR) continue;
    fn(Math.max(z, NEAR), z + len, base + i);
  }
}

const SURFACE = {
  tiles(ctx, v) {
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ground(ctx, v, -ROAD_HALF, ROAD_HALF, NEAR, ROAD_FAR);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    bands(ctx, v, STRIPE * 2, STRIPE, (za, zb) => ground(ctx, v, -ROAD_HALF, ROAD_HALF, za, zb));
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    for (let a = -1; a <= 1; a++) ground(ctx, v, a * LANE_W - LANE_W * 0.4, a * LANE_W + LANE_W * 0.4, NEAR, ROAD_FAR);
    const night = v.night;
    const wood = tone('#8a6048', night);
    const edge = tone('#5b3d2e', night);
    const shine = tone('#b08466', night);
    bands(ctx, v, SLEEPER, 13, (za, zb) => {
      for (let a = -1; a <= 1; a++) {
        const x0 = a * LANE_W - LANE_W * 0.34;
        const x1 = a * LANE_W + LANE_W * 0.34;
        ctx.fillStyle = edge;
        ground(ctx, v, x0, x1, za, zb);
        if (za > 900) continue;
        ctx.fillStyle = wood;
        ground(ctx, v, x0 + 1, x1 - 1, za + 3, zb);
        ctx.fillStyle = shine;
        ground(ctx, v, x0 + 1, x1 - 1, zb - 2, zb);
      }
    });
  },
  planks(ctx, v, day, dirt) {
    ctx.fillStyle = mix(dirt, day > 0.3 ? '#9a6a38' : '#4a3320', 0.7);
    ground(ctx, v, -ROAD_HALF, ROAD_HALF, NEAR, ROAD_FAR);
    bands(ctx, v, 40, 20, (za, zb, i) => {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,230,190,0.16)' : 'rgba(255,230,190,0.07)';
      ground(ctx, v, -ROAD_HALF, ROAD_HALF, za, zb);
    });
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    bands(ctx, v, 40, 3, (za, zb) => ground(ctx, v, -ROAD_HALF, ROAD_HALF, za, zb));
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (const x of [-LANE_W * 1.5 + 8, LANE_W * 1.5 - 8]) ground(ctx, v, x - 3, x + 3, NEAR, ROAD_FAR);
  },
  path(ctx, v, day, dirt) {
    ctx.fillStyle = mix(dirt, v.p.mid, 0.55);
    ctx.globalAlpha = 0.85;
    ground(ctx, v, -ROAD_HALF, ROAD_HALF, NEAR, ROAD_FAR);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    for (let a = -1; a <= 1; a++) {
      ground(ctx, v, a * LANE_W - 20, a * LANE_W - 11, NEAR, ROAD_FAR);
      ground(ctx, v, a * LANE_W + 11, a * LANE_W + 20, NEAR, ROAD_FAR);
    }
    bands(ctx, v, 70, 22, (za, zb, i) => {
      const h = hash(i * 31 + 7);
      if (h % 3) return;
      const a = (h >>> 4) % 3 - 1;
      ctx.fillStyle = h % 2 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.1)';
      ground(ctx, v, a * LANE_W - 30 + (h % 20), a * LANE_W + 30 - (h % 17), za, zb);
    });
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (const x of [-LANE_W / 2, LANE_W / 2]) {
      bands(ctx, v, DASH * 2, DASH, (za, zb) => ground(ctx, v, x - 1.5, x + 1.5, za, zb));
    }
  },
  ice(ctx, v, day) {
    ctx.fillStyle = day > 0.3 ? 'rgba(236,248,255,0.62)' : 'rgba(120,160,210,0.5)';
    ground(ctx, v, -ROAD_HALF, ROAD_HALF, NEAR, ROAD_FAR);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let a = -1; a <= 1; a++) ground(ctx, v, a * LANE_W - 5, a * LANE_W + 5, NEAR, ROAD_FAR);
    bands(ctx, v, 90, 3, (za, zb, i) => {
      const h = hash(i * 13 + 5);
      const x = ((h % 100) / 100 - 0.5) * ROAD_HALF * 1.7;
      ctx.fillStyle = 'rgba(70,120,180,0.32)';
      ground(ctx, v, x, x + 26 + (h % 30), za, zb);
    });
    ctx.fillStyle = 'rgba(120,170,220,0.4)';
    for (const x of [-LANE_W / 2, LANE_W / 2]) ground(ctx, v, x - 1.5, x + 1.5, NEAR, ROAD_FAR);
  },
  checker(ctx, v, day) {
    const a0 = v.p.groundLine;
    ctx.fillStyle = day > 0.3 ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)';
    ground(ctx, v, -ROAD_HALF, ROAD_HALF, NEAR, ROAD_FAR);
    bands(ctx, v, 60, 60, (za, zb, i) => {
      for (let a = -1; a <= 1; a++) {
        if ((i + a) % 2) continue;
        ctx.fillStyle = a0;
        ctx.globalAlpha = 0.3;
        ground(ctx, v, a * LANE_W - LANE_W / 2, a * LANE_W + LANE_W / 2, za, zb);
      }
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    for (const x of [-LANE_W / 2, LANE_W / 2]) {
      bands(ctx, v, DASH * 2, DASH, (za, zb) => ground(ctx, v, x - 1.5, x + 1.5, za, zb));
    }
  },
  glow(ctx, v) {
    const c = v.p.glow || v.p.groundLine;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ground(ctx, v, -ROAD_HALF, ROAD_HALF, NEAR, ROAD_FAR);
    ctx.fillStyle = c;
    ctx.globalAlpha = 0.3;
    bands(ctx, v, 90, 3, (za, zb) => ground(ctx, v, -ROAD_HALF, ROAD_HALF, za, zb));
    ctx.globalAlpha = 0.16;
    for (let a = -1; a <= 1; a++) ground(ctx, v, a * LANE_W - LANE_W * 0.4, a * LANE_W + LANE_W * 0.4, NEAR, ROAD_FAR);
    ctx.globalAlpha = 0.85;
    for (const x of [-LANE_W * 1.5, -LANE_W / 2, LANE_W / 2, LANE_W * 1.5]) ground(ctx, v, x - 2, x + 2, NEAR, ROAD_FAR);
    ctx.globalAlpha = 1;
  }
};

export function drawRoad(ctx, v) {
  const { p, w, h, hy } = v;
  const day = 1 - clamp(v.night * 1.4, 0, 1);
  const dirt = toCss(mixColor(parseColor(p.ground), parseColor(p.mid), day * 0.55));
  ctx.fillStyle = dirt;
  ctx.fillRect(-30, hy, w + 60, h - hy + 30);
  ctx.fillStyle = p.groundLine;
  ctx.fillRect(-30, hy, w + 60, 2);

  const style = v.style || 'tiles';
  SURFACE[style](ctx, v, day, dirt);
  if (style === 'tiles' || style === 'planks') {
    ctx.fillStyle = '#fff';
    ctx.globalAlpha = 0.5;
    for (let a = -1; a <= 1; a++) {
      ground(ctx, v, a * LANE_W - LANE_W * 0.22, a * LANE_W - LANE_W * 0.178, NEAR, ROAD_FAR);
      ground(ctx, v, a * LANE_W + LANE_W * 0.178, a * LANE_W + LANE_W * 0.22, NEAR, ROAD_FAR);
    }
  }
  ctx.fillStyle = p.groundLine;
  ctx.globalAlpha = 0.5;
  ground(ctx, v, -LANE_W / 2 - 1, -LANE_W / 2 + 1, NEAR, ROAD_FAR);
  ground(ctx, v, LANE_W / 2 - 1, LANE_W / 2 + 1, NEAR, ROAD_FAR);
  ctx.globalAlpha = 0.9;
  ground(ctx, v, -ROAD_HALF - 4, -ROAD_HALF, NEAR, ROAD_FAR);
  ground(ctx, v, ROAD_HALF, ROAD_HALF + 4, NEAR, ROAD_FAR);
  ctx.globalAlpha = 1;
  if (style === 'tiles') rails(ctx, v);
  if (style !== 'glow') curbs(ctx, v);

  const hazeH = (v.eye * v.F) / 700;
  const haze = ctx.createLinearGradient(0, hy, 0, hy + hazeH);
  const fogRgb = mixColor(parseColor(dirt), parseColor(p.skyBottom), 0.4 + 0.6 * (1 - day));
  const fog = [1, 0.82, 0.55, 0.3, 0.14, 0.05, 0];
  for (let i = 0; i < fog.length; i++) {
    const c = fogRgb.slice();
    c[3] = fog[i];
    haze.addColorStop(i / (fog.length - 1), toCss(c));
  }
  ctx.fillStyle = haze;
  ctx.fillRect(-30, hy, w + 60, hazeH);

  sideWall(ctx, v);

  const set = v.props || propsFor(null);
  const o = { r: 0, c: '', n: v.night, t: v.time, snow: false };
  const list = [];
  for (const row of PROP_ROWS) {
    const first = row.gap - (v.scroll % row.gap);
    const base = Math.floor(v.scroll / row.gap) + 1;
    for (let j = Math.floor((FAR - first) / row.gap); j >= 0; j--) {
      const z = first + j * row.gap;
      if (z < 60) continue;
      const k = v.F / z;
      for (let side = -1; side <= 1; side += 2) {
        const hsh = hash((base + j) * 2 + (side > 0 ? 1 : 0) + row.salt);
        const entry = set[(hsh >>> 3) % set.length];
        const inner = ROAD_HALF + BUILD_GAP + row.off + (hsh % 41);
        if (entry[0] === 'building') {
          list.push({ z, side, hsh, entry, inner, k, tall: true });
          continue;
        }
        const x = side * (inner + PROP_HALF);
        const sx = v.cx + (x - v.x) * k;
        if (sx < -160 * k * PROP_SCALE - 60 || sx > v.w + 160 * k * PROP_SCALE + 60) continue;
        list.push({ z, k, sx, hsh, entry });
      }
    }
  }
  const cover = v.cover || [];
  const covered = cover.length ? COVER_ROW : null;
  if (covered) {
    const first = covered.gap - (v.scroll % covered.gap);
    const base = Math.floor(v.scroll / covered.gap) + 1;
    for (let j = Math.floor((FAR - first) / covered.gap); j >= 0; j--) {
      const z = first + j * covered.gap;
      if (z < 40) continue;
      const k = v.F / z;
      for (let side = -1; side <= 1; side += 2) {
        const hsh = hash((base + j) * 2 + (side > 0 ? 1 : 0) + covered.salt);
        const x = side * (ROAD_HALF + 14 + (hsh % 300));
        const sx = v.cx + (x - v.x) * k;
        if (sx < -80 || sx > v.w + 80) continue;
        list.push({ z, k, sx, hsh, entry: cover[(hsh >>> 3) % cover.length], small: true });
      }
    }
  }
  const first = ARCH_GAP - (v.scroll % ARCH_GAP);
  for (let z = first; z < FAR; z += ARCH_GAP) if (z > ARCH_NEAR) list.push({ z, arch: true });
  list.sort((a, b) => b.z - a.z);
  for (const it of list) {
    o.r = ((it.hsh >>> 8) % 1000) / 1000;
    ctx.globalAlpha = clamp((FAR - it.z) / PROP_FADE, 0, 1);
    if (it.arch) {
      arch(ctx, v, it.z);
      continue;
    }
    if (it.tall) {
      o.c = it.entry[1][Math.floor(o.r * 997) % it.entry[1].length];
      tower(ctx, v, it, o);
      continue;
    }
    ctx.save();
    ctx.translate(it.sx, v.hy + v.eye * it.k);
    const sc = it.small ? 1.25 : PROP_SCALE;
    ctx.scale(it.k * sc, it.k * sc);
    drawProp(ctx, it.entry, o);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function rails(ctx, v) {
  for (let a = -1; a <= 1; a++) {
    for (const side of [-1, 1]) {
      const x = a * LANE_W + side * LANE_W * 0.2;
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ground(ctx, v, x - 3.4, x + 3.4, NEAR, ROAD_FAR);
      ctx.fillStyle = '#8796a8';
      ground(ctx, v, x - 2.4, x + 2.4, NEAR, ROAD_FAR);
      ctx.fillStyle = '#eef4fb';
      ground(ctx, v, x - 0.9, x + 0.9, NEAR, ROAD_FAR);
    }
  }
}

function curbs(ctx, v) {
  bands(ctx, v, 84, 42, (za, zb) => {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ground(ctx, v, -ROAD_HALF - 8, -ROAD_HALF, za, zb);
    ground(ctx, v, ROAD_HALF, ROAD_HALF + 8, za, zb);
  });
}

function arch(ctx, v, z) {
  const night = v.night;
  const paint = { front: tone('#64748b', night), side: tone('#334155', night), top: tone('#94a3b8', night) };
  for (const side of [-1, 1]) box(ctx, v, paint, side * ARCH_X - 7, side * ARCH_X + 7, 0, ARCH_Y, z - 7, z + 7);
  box(ctx, v, paint, -ARCH_X - 7, ARCH_X + 7, ARCH_Y, ARCH_Y + 20, z - 7, z + 7);
  const k = v.F / z;
  const at = (x, y) => [v.cx + (x - v.x) * k, v.hy + (v.eye - y) * k];
  const count = 11;
  const step = (ARCH_X * 2) / count;
  const sag = x => ARCH_Y - 4 - (1 - (x / ARCH_X) ** 2) * 34;
  for (let i = 0; i < count; i++) {
    const x = -ARCH_X + i * step;
    const flutter = Math.sin(v.time * 4 + i) * 3;
    ctx.fillStyle = tone(FLAGS[i % FLAGS.length], night * 0.6);
    ctx.beginPath();
    ctx.moveTo(...at(x + 3, sag(x + 3)));
    ctx.lineTo(...at(x + step - 3, sag(x + step - 3)));
    ctx.lineTo(...at(x + step / 2 + flutter, sag(x + step / 2) - 26));
    ctx.closePath();
    ctx.fill();
  }
}

function tower(ctx, v, it, o) {
  const w = 90 + o.r * 80;
  const d = 80 + (((it.hsh >>> 12) % 1000) / 1000) * 70;
  const h = 300 + (((it.hsh >>> 4) % 1000) / 1000) * 520;
  const xa = it.side > 0 ? it.inner : -(it.inner + w);
  const xb = xa + w;
  const za = it.z - d / 2;
  const zb = it.z + d / 2;
  if (za < NEAR + 20) return;
  const c = { front: tone(o.c, v.night), side: tone(o.c, v.night + 0.3), top: tone(o.c, v.night * 0.5) };
  const ok = box(ctx, v, c, xa, xb, 0, h, za, zb);
  const night = v.night > 0.35;
  const cols = Math.max(2, Math.floor(w / 22));
  const rows = Math.floor(h / 26);
  const lit = (i, j) => (i * 7 + j * 13 + it.hsh) % 5 > 1;
  const color = night ? '#fde68a' : 'rgba(255,255,255,0.55)';
  const was = ctx.globalAlpha;
  if (ok && face.w > 10) {
    const { x, y, w: fw, h: fh } = face;
    const cw = fw / cols;
    const rh = fh / rows;
    ctx.fillStyle = color;
    ctx.globalAlpha = was * (night ? 0.9 : 0.6);
    ctx.beginPath();
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        if (!lit(i, j)) continue;
        ctx.rect(x + cw * (i + 0.22), y + rh * (j + 0.25), cw * 0.56, rh * 0.5);
      }
    }
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.globalAlpha = was;
    ctx.fillRect(x, y, fw, Math.max(2, fh * 0.012));
  }
  const xe = v.x < xa ? xa : v.x > xb ? xb : null;
  if (xe !== null && za < 1300) {
    const nz = Math.max(2, Math.floor(d / 22));
    const dz = d / nz;
    ctx.fillStyle = color;
    ctx.globalAlpha = was * (night ? 0.85 : 0.45);
    ctx.beginPath();
    for (let i = 0; i < nz; i++) {
      for (let j = 0; j < rows; j++) {
        if (!lit(i + 3, j)) continue;
        const p0 = sidePoint(v, xe, (j + 0.25) * 26, za + dz * (i + 0.22));
        const p1 = sidePoint(v, xe, (j + 0.75) * 26, za + dz * (i + 0.22));
        const p2 = sidePoint(v, xe, (j + 0.75) * 26, za + dz * (i + 0.78));
        const p3 = sidePoint(v, xe, (j + 0.25) * 26, za + dz * (i + 0.78));
        ctx.moveTo(p0[0], p0[1]);
        ctx.lineTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.lineTo(p3[0], p3[1]);
        ctx.closePath();
      }
    }
    ctx.fill();
  }
  ctx.globalAlpha = was;
}

function hash(n) {
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return (n ^ (n >>> 16)) >>> 0;
}

function tape(ctx, v, band, a, b) {
  const sw = Math.max(4, band);
  const y = face.y + face.h - band;
  ctx.save();
  ctx.beginPath();
  ctx.rect(face.x, y, face.w, band);
  ctx.clip();
  ctx.fillStyle = a;
  ctx.fillRect(face.x, y, face.w, band);
  ctx.fillStyle = b;
  for (let x = face.x - band; x < face.x + face.w; x += sw * 2) {
    ctx.beginPath();
    ctx.moveTo(x, y + band);
    ctx.lineTo(x + sw, y + band);
    ctx.lineTo(x + sw + band, y);
    ctx.lineTo(x + band, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function wheelPoint(v, hub, u, radius, angle) {
  const s = radius * Math.cos(angle);
  const x = hub.x + u * Math.cos(hub.yaw) + s * Math.sin(hub.yaw);
  const y = hub.y + radius * Math.sin(angle);
  const z = hub.z - u * Math.sin(hub.yaw) + s * Math.cos(hub.yaw);
  const [sx, sy] = sidePoint(v, x, y, z);
  return [sx, sy, Math.hypot(x - v.x, y - v.eye, z)];
}

function wheel(ctx, v, hub, u0, u1, profile, paint) {
  const a = profile.map(([r, angle]) => wheelPoint(v, hub, u0, r, angle));
  const b = profile.map(([r, angle]) => wheelPoint(v, hub, u1, r, angle));
  return extrude(ctx, a, b, paint) ? u1 : u0;
}

function ring(ctx, v, hub, u, radius, colour) {
  ctx.beginPath();
  for (const [r, angle] of circle(radius, 14)) {
    const p = wheelPoint(v, hub, u, r, angle);
    ctx.lineTo(p[0], p[1]);
  }
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}

const overhead = angle => Math.sin(angle) * 0.75 - Math.cos(angle) * 0.25;

function sawProfile(radius, turn) {
  const out = [];
  const step = (Math.PI * 2) / SAW_TEETH;
  for (let i = 0; i < SAW_TEETH; i++) {
    const a = turn + i * step;
    out.push([radius * 0.76, a], [radius, a + step * 0.78], [radius * 0.74, a + step * 0.84]);
  }
  return out;
}

function sawYaw(v, o) {
  if (!v.reduced) return Math.sin(o.spin * 0.5) * SAW_SWING;
  return (o.x0 + o.x1) / 2 >= v.x ? -SAW_STILL : SAW_STILL;
}

function disc(ctx, v, o, radius) {
  const m = (o.x0 + o.x1) / 2;
  const yaw = sawYaw(v, o);
  const hub = { x: m, y: radius, z: o.z + o.d / 2, yaw };
  if (hub.z - radius <= NEAR) return;
  const pal = v.pal;
  const night = v.night;
  const profile = sawProfile(radius, o.spin);
  const near = wheel(ctx, v, hub, -3, 3, profile, {
    cap: tone('#dce4ee', night),
    edge: tone('#56657a', night),
    line: Math.max(1, (v.F / hub.z) * 0.9),
    side: i => tone(['#8d9bb0', '#e8eef5', '#56657a'][i % 3], night),
    light: i => overhead(profile[i][1])
  });
  const face = near + Math.sign(near) * 0.4;
  ring(ctx, v, hub, face, radius * 0.66, tone('#b9c5d4', night));
  ring(ctx, v, hub, face, radius * 0.61, tone('#e8eef5', night));
  ctx.strokeStyle = tone('#56657a', night);
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1, (v.F / hub.z) * 2.2);
  for (let i = 0; i < 3; i++) {
    const a = o.spin + (i / 3) * Math.PI * 2;
    ctx.beginPath();
    for (let j = 0; j <= 4; j++) {
      const p = wheelPoint(v, hub, face, radius * (0.34 + j * 0.065), a + j * 0.19);
      ctx.lineTo(p[0], p[1]);
    }
    ctx.stroke();
  }
  ring(ctx, v, hub, face, radius * 0.27, pal.hazard);
  ring(ctx, v, hub, face, radius * 0.11, pal.hazardLight);
}

function barrel(ctx, v, o, radius, lift) {
  const hub = { x: (o.x0 + o.x1) / 2, y: lift, z: o.z + o.d / 2, yaw: 0 };
  if (hub.z - radius * 1.2 <= NEAR) return;
  const half = (o.x1 - o.x0) / 2;
  const pal = v.pal;
  const line = Math.max(1, (v.F / hub.z) * 1.2);
  const body = circle(radius, 16, o.spin);
  const rim = circle(radius * 1.14, 16, o.spin);
  const step = Math.PI / 16;
  const drum = () => wheel(ctx, v, hub, -half + 6, half - 6, body, {
    cap: pal.hazardDark,
    edge: pal.hazardDark,
    line,
    side: i => (i % 4 < 2 ? pal.hazard : pal.hazardDark),
    light: i => overhead(body[i][1] + step)
  });
  const band = (u0, u1) => {
    const end = wheel(ctx, v, hub, u0, u1, rim, {
      cap: pal.hazardDark,
      edge: pal.hazard,
      line,
      side: i => (i % 4 === 0 ? pal.hazardLight : pal.hazardDark),
      light: i => overhead(rim[i][1] + step)
    });
    if (Math.abs(end) === half && Math.sign(end) === Math.sign(v.x - hub.x)) {
      ring(ctx, v, hub, end * 1.01, radius * 0.6, pal.hazard);
      ring(ctx, v, hub, end * 1.02, radius * 0.24, pal.hazardLight);
    }
  };
  const left = () => band(-half, -half + 7);
  const right = () => band(half - 7, half);
  const fromRight = v.x > hub.x;
  (fromRight ? left : right)();
  drum();
  (fromRight ? right : left)();
}

function spikes(ctx, v, o) {
  box(ctx, v, v.hazard, o.x0, o.x1, 0, 4, o.z, o.z + o.d);
  const pal = v.pal;
  const HW = 9;
  const SH = 24;
  for (const t of [0.75, 0.25]) {
    const zc = o.z + o.d * t;
    const z0 = zc - HW;
    const z1 = zc + HW;
    if (z0 <= NEAR) continue;
    for (let a = o.a; a <= o.b; a++) {
      for (let i = -1; i <= 1; i++) {
        const xc = a * LANE_W + i * LANE_W * 0.28;
        const nl = sidePoint(v, xc - HW, 4, z0);
        const nr = sidePoint(v, xc + HW, 4, z0);
        const fl = sidePoint(v, xc - HW, 4, z1);
        const fr = sidePoint(v, xc + HW, 4, z1);
        const ap = sidePoint(v, xc, SH, zc);
        const left = v.x < xc;
        ctx.fillStyle = pal.hazardDark;
        ctx.beginPath();
        if (left) {
          ctx.moveTo(nl[0], nl[1]);
          ctx.lineTo(fl[0], fl[1]);
        } else {
          ctx.moveTo(nr[0], nr[1]);
          ctx.lineTo(fr[0], fr[1]);
        }
        ctx.lineTo(ap[0], ap[1]);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = pal.hazard;
        ctx.beginPath();
        ctx.moveTo(nl[0], nl[1]);
        ctx.lineTo(nr[0], nr[1]);
        ctx.lineTo(ap[0], ap[1]);
        ctx.closePath();
        ctx.fill();
        const g = ctx.createLinearGradient(0, ap[1], 0, nl[1]);
        g.addColorStop(0, 'rgba(255,255,255,0.45)');
        g.addColorStop(1, 'rgba(0,0,0,0.2)');
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = pal.hazardDark;
        ctx.lineWidth = Math.max(0.6, (nr[0] - nl[0]) * 0.05);
        ctx.stroke();
      }
    }
  }
}

function warn(ctx, v, o) {
  const k = v.F / FAR;
  const x = v.cx + ((o.x0 + o.x1) / 2 - v.x) * k;
  const y = v.hy + 38;
  ctx.globalAlpha = 0.55 + Math.sin(v.time * 14) * 0.35;
  ctx.fillStyle = v.pal.hazard;
  ctx.beginPath();
  ctx.moveTo(x, y - 12);
  ctx.lineTo(x + 12, y + 9);
  ctx.lineTo(x - 12, y + 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = v.pal.hazardLight;
  ctx.fillRect(x - 1.5, y - 4, 3, 7);
  ctx.fillRect(x - 1.5, y + 5, 3, 2);
  ctx.globalAlpha = 1;
}

function softShadow(ctx, v, x, z, rx, rz, yaw) {
  const base = ctx.globalAlpha;
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  ctx.fillStyle = '#000';
  for (let i = 0; i < SHADOW_LAYERS; i++) {
    const grow = 1.5 - i * 0.17;
    ctx.globalAlpha = base * 0.075;
    ctx.beginPath();
    for (let j = 0; j < 20; j++) {
      const a = (j / 20) * Math.PI * 2;
      const u = Math.cos(a) * rx * grow;
      const w = Math.sin(a) * rz * grow;
      const depth = Math.max(NEAR, z - u * sin + w * cos);
      const k = v.F / depth;
      ctx.lineTo(v.cx + (x + u * cos + w * sin - v.x) * k, v.hy + v.eye * k);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = base;
}

function shadow(ctx, v, o) {
  const m = (o.x0 + o.x1) / 2;
  let x0 = o.x0;
  let x1 = o.x1;
  if (o.kind === 'missile') {
    x0 = m - 9;
    x1 = m + 9;
  } else if (o.kind === 'saw') {
    const yaw = sawYaw(v, o);
    softShadow(ctx, v, m, o.z + o.d / 2, 9, 26, yaw);
    return;
  } else if (o.kind === 'roller') {
    softShadow(ctx, v, m, o.z + o.d / 2, 24, 17, 0);
    return;
  }
  const dark = o.kind === 'drone' || o.kind === 'gate' || o.kind === 'missile' ? 0.1 : 0.2;
  ctx.fillStyle = `rgba(0,0,0,${dark})`;
  ground(ctx, v, x0, x1, o.z, o.z + o.d);
}

function trail(ctx, v, o) {
  if (o.closing < 25) return;
  const len = clamp(o.closing * 0.7, 20, 210);
  const m = (o.x0 + o.x1) / 2;
  const half = Math.min((o.x1 - o.x0) / 2, 30) * 0.8;
  const za = o.z + o.d;
  const base = ctx.globalAlpha;
  const segs = 5;
  ctx.fillStyle = v.pal.hazardLight;
  for (let i = 0; i < segs; i++) {
    const z0 = Math.max(za + (len * i) / segs, NEAR);
    const z1 = za + (len * (i + 1)) / segs;
    if (z1 <= NEAR) continue;
    ctx.globalAlpha = base * 0.4 * (1 - i / segs);
    for (const f of [-0.6, 0, 0.6]) {
      const w = f === 0 ? 2.4 : 1.6;
      ground(ctx, v, m + f * half - w, m + f * half + w, z0, z1);
    }
  }
  ctx.globalAlpha = base;
}

const MARKED = { crate: 1, wall: 1, spikes: 1, saw: 1, roller: 1, field: 1, drone: 0 };

function marks(ctx, v, o) {
  if (!MARKED[o.kind]) return;
  const pal = v.pal;
  const base = ctx.globalAlpha;
  ctx.strokeStyle = pal.hazard;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let j = 0; j < 3; j++) {
    const zc = o.z - 14 - j * 18;
    if (zc <= NEAR) continue;
    const k = v.F / zc;
    const kb = v.F / (zc + 9);
    ctx.globalAlpha = base * (0.6 - j * 0.17);
    ctx.lineWidth = Math.max(1, 3.4 * k);
    const a0 = o.kind === 'saw' || o.kind === 'roller' ? Math.round(o.a) : o.a;
    const a1 = o.kind === 'saw' || o.kind === 'roller' ? Math.round(o.a) : o.b;
    for (let a = a0; a <= a1; a++) {
      const xc = a * LANE_W;
      const y = v.hy + v.eye * k;
      const yb = v.hy + v.eye * kb;
      ctx.beginPath();
      ctx.moveTo(v.cx + (xc - 17 - v.x) * kb, yb);
      ctx.lineTo(v.cx + (xc - v.x) * k, y);
      ctx.lineTo(v.cx + (xc + 17 - v.x) * kb, yb);
      ctx.stroke();
    }
  }
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
  ctx.globalAlpha = base;
}

const CAR = 120;

function sidePoint(v, xe, y, z) {
  const k = v.F / Math.max(z, NEAR);
  return [v.cx + (xe - v.x) * k, v.hy + (v.eye - y) * k];
}

function sideQuad(ctx, v, xe, y0, y1, za, zb) {
  const a = sidePoint(v, xe, y0, za);
  const b = sidePoint(v, xe, y1, za);
  const c = sidePoint(v, xe, y1, zb);
  const d = sidePoint(v, xe, y0, zb);
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.lineTo(c[0], c[1]);
  ctx.lineTo(d[0], d[1]);
  ctx.closePath();
}

function trainSide(ctx, v, o, z1) {
  const xe = v.x < o.x0 ? o.x0 : v.x > o.x1 ? o.x1 : null;
  if (xe === null) return;
  const pal = v.pal;
  const h = o.y1 - o.y0;
  const cars = Math.max(1, Math.round((z1 - o.z) / CAR));
  const len = (z1 - o.z) / cars;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  sideQuad(ctx, v, xe, o.y0 + h * 0.08, o.y0 + h * 0.2, Math.max(o.z, NEAR), z1);
  ctx.fill();
  ctx.fillStyle = pal.hazardLight;
  sideQuad(ctx, v, xe, o.y0 + h * 0.34, o.y0 + h * 0.4, Math.max(o.z, NEAR), z1);
  ctx.fill();
  for (let i = 0; i < cars; i++) {
    const a = o.z + i * len;
    const b = a + len;
    if (b <= NEAR) continue;
    for (let w = 0; w < 3; w++) {
      const wa = a + len * (0.12 + w * 0.27);
      const wb = wa + len * 0.2;
      if (wb <= NEAR) continue;
      ctx.fillStyle = 'rgba(20,28,40,0.85)';
      sideQuad(ctx, v, xe, o.y0 + h * 0.52, o.y0 + h * 0.82, Math.max(wa, NEAR), wb);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      sideQuad(ctx, v, xe, o.y0 + h * 0.7, o.y0 + h * 0.82, Math.max(wa, NEAR), wb);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    sideQuad(ctx, v, xe, o.y0, o.y1, Math.max(a - 0.8, NEAR), a + 0.8);
    ctx.fill();
  }
}

function wallFace(ctx, pal) {
  const { x, y, w, h } = face;
  const lw = clamp(w * 0.03, 1, 6);
  const rows = 6;
  ctx.fillStyle = pal.hazardDark;
  ctx.globalAlpha *= 0.22;
  for (let r = 0; r < rows; r += 2) ctx.fillRect(x, y + (h / rows) * r, w, h / rows - lw);
  ctx.globalAlpha /= 0.22;
  ctx.strokeStyle = pal.hazardDark;
  ctx.lineWidth = lw;
  ctx.beginPath();
  for (let r = 1; r < rows; r++) {
    ctx.moveTo(x, y + (h / rows) * r);
    ctx.lineTo(x + w, y + (h / rows) * r);
    const off = r % 2 ? 0.25 : 0.75;
    ctx.moveTo(x + w * off, y + (h / rows) * r);
    ctx.lineTo(x + w * off, y + (h / rows) * (r + 1));
  }
  ctx.stroke();
  const sw = Math.max(4, h * 0.05);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, sw * 2);
  ctx.clip();
  ctx.fillStyle = pal.hazardDark;
  ctx.fillRect(x, y, w, sw * 2);
  ctx.fillStyle = pal.hazardLight;
  for (let sx = x - sw * 2; sx < x + w; sx += sw * 2) {
    ctx.beginPath();
    ctx.moveTo(sx, y + sw * 2);
    ctx.lineTo(sx + sw, y + sw * 2);
    ctx.lineTo(sx + sw * 3, y);
    ctx.lineTo(sx + sw * 2, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = pal.hazardDark;
  ctx.lineWidth = Math.max(1, w * 0.025);
  ctx.strokeRect(x, y, w, h);
}

function barrierFace(ctx, v, pal) {
  const { x, y, w, h } = face;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = pal.hazardLight;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = pal.hazardDark;
  const sw = Math.max(4, h * 0.3);
  for (let sx = x - h; sx < x + w; sx += sw * 2) {
    ctx.beginPath();
    ctx.moveTo(sx, y + h);
    ctx.lineTo(sx + sw, y + h);
    ctx.lineTo(sx + sw + h, y);
    ctx.lineTo(sx + h, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = pal.hazardDark;
  ctx.fillRect(x, y, w, Math.max(2, h * 0.16));
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x, y + h * 0.16, w, Math.max(1, h * 0.04));
  ctx.strokeStyle = pal.hazardDark;
  ctx.lineWidth = Math.max(1, w * 0.03);
  ctx.strokeRect(x, y, w, h);
}

function signFace(ctx, v, pal, band) {
  const { x, y, w, h } = face;
  tape(ctx, v, band, pal.hazardDark, pal.hazardLight);
  const ph = h - band;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + w * 0.05, y + ph * 0.12, w * 0.9, ph * 0.76);
  ctx.strokeStyle = pal.hazardLight;
  ctx.globalAlpha *= 0.7;
  ctx.lineWidth = Math.max(1, w * 0.015);
  ctx.strokeRect(x + w * 0.05, y + ph * 0.12, w * 0.9, ph * 0.76);
  ctx.globalAlpha /= 0.7;
  const cx = x + w / 2;
  const cy = y + ph * 0.5;
  const t = Math.min(ph * 0.26, w * 0.14);
  ctx.fillStyle = pal.hazardLight;
  ctx.beginPath();
  ctx.moveTo(cx - t, cy - t * 0.7);
  ctx.lineTo(cx + t, cy - t * 0.7);
  ctx.lineTo(cx, cy + t * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.hazard;
  for (const lx of [0.1, 0.9]) {
    ctx.beginPath();
    ctx.arc(x + w * lx, y + ph * 0.5, Math.max(1.5, w * 0.018), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = pal.hazardDark;
  ctx.lineWidth = Math.max(1, w * 0.02);
  ctx.strokeRect(x, y, w, h);
}

function posts(ctx, v, o, height, za, zb) {
  const c = { front: v.pal.hazardDark, top: v.pal.hazard, side: v.pal.hazardDark };
  for (const [xa, xb] of [[o.x0, o.x0 + 7], [o.x1 - 7, o.x1]]) {
    box(ctx, v, c, xa - 2, xb + 2, 0, 3, za - 2, zb + 2);
    box(ctx, v, c, xa, xb, 3, height, za, zb);
  }
}

export function drawObstacle(ctx, v, o) {
  if (o.z >= FAR) {
    if (o.kind === 'missile') warn(ctx, v, o);
    return;
  }
  if (o.z + o.d <= NEAR) return;
  ctx.globalAlpha = clamp((FAR - o.z) / FADE, 0, 1) * v.fade;
  const pal = v.pal;
  const z1 = o.z + o.d;
  shadow(ctx, v, o);
  marks(ctx, v, o);
  trail(ctx, v, o);
  switch (o.kind) {
    case 'crate':
      if (box(ctx, v, v.hazard, o.x0, o.x1, o.y0, o.y1, o.z, z1)) barrierFace(ctx, v, pal);
      break;
    case 'wall':
      if (box(ctx, v, v.hazard, o.x0, o.x1, o.y0, o.y1, o.z, z1)) wallFace(ctx, pal);
      break;
    case 'gate':
      posts(ctx, v, o, o.y0 + 8, o.z + o.d * 0.38, o.z + o.d * 0.62);
      if (box(ctx, v, v.gate, o.x0, o.x1, o.y0, o.y1, o.z, z1)) signFace(ctx, v, pal, (face.h * 22) / (o.y1 - o.y0));
      break;
    case 'spikes':
      spikes(ctx, v, o);
      break;
    case 'ramp': {
      ramp(ctx, v, o, z1);
      break;
    }
    case 'train': {
      const drewFront = box(ctx, v, v.train, o.x0, o.x1, o.y0, o.y1, o.z, z1);
      roof(ctx, v, o, z1);
      trainSide(ctx, v, o, z1);
      if (drewFront) {
        const { x, y, w, h } = face;
        ctx.fillStyle = pal.hazard;
        ctx.fillRect(x, y + h * 0.5, w, h * 0.12);
        ctx.fillStyle = 'rgba(20,28,40,0.9)';
        ctx.beginPath();
        ctx.roundRect(x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.34, w * 0.04);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.beginPath();
        ctx.moveTo(x + w * 0.16, y + h * 0.42);
        ctx.lineTo(x + w * 0.34, y + h * 0.12);
        ctx.lineTo(x + w * 0.46, y + h * 0.12);
        ctx.lineTo(x + w * 0.28, y + h * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = pal.hazardDark;
        ctx.fillRect(x + w * 0.485, y + h * 0.1, w * 0.03, h * 0.34);
        ctx.fillStyle = pal.hazardLight;
        ctx.fillRect(x + w * 0.38, y + h * 0.02, w * 0.24, h * 0.05);
        ctx.fillStyle = pal.hazardLight;
        ctx.fillRect(x + w * 0.4, y + h * 0.68, w * 0.2, h * 0.1);
        ctx.fillStyle = '#fff4b8';
        ctx.beginPath();
        ctx.arc(x + w * 0.2, y + h * 0.78, w * 0.07, 0, Math.PI * 2);
        ctx.arc(x + w * 0.8, y + h * 0.78, w * 0.07, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha *= 0.3;
        ctx.beginPath();
        ctx.arc(x + w * 0.2, y + h * 0.78, w * 0.12, 0, Math.PI * 2);
        ctx.arc(x + w * 0.8, y + h * 0.78, w * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha /= 0.3;
        const sw = Math.max(3, h * 0.05);
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y + h * 0.9, w, h * 0.1);
        ctx.clip();
        ctx.fillStyle = pal.hazardLight;
        for (let sx = x - h * 0.1; sx < x + w; sx += sw * 2) {
          ctx.beginPath();
          ctx.moveTo(sx, y + h);
          ctx.lineTo(sx + sw, y + h);
          ctx.lineTo(sx + sw + h * 0.1, y + h * 0.9);
          ctx.lineTo(sx + h * 0.1, y + h * 0.9);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        ctx.strokeStyle = 'rgba(0,0,0,0.55)';
        ctx.lineWidth = Math.max(1, w * 0.02);
        ctx.strokeRect(x, y, w, h);
      }
      break;
    }
    case 'drone':
      if (o.bob) {
        const m = (o.x0 + o.x1) / 2;
        if (box(ctx, v, v.hazard, m - 20, m + 20, o.y0, o.y1, o.z, z1)) {
          ctx.fillStyle = pal.hazardLight;
          ctx.fillRect(face.x + face.w * 0.2, face.y + face.h * 0.3, face.w * 0.18, face.h * 0.34);
          ctx.fillRect(face.x + face.w * 0.62, face.y + face.h * 0.3, face.w * 0.18, face.h * 0.34);
        }
        box(ctx, v, v.gate, m - 32, m + 32, o.y1, o.y1 + 3, o.z + o.d * 0.3, o.z + o.d * 0.7);
      } else {
        posts(ctx, v, o, o.y1 + 10, o.z + o.d * 0.4, o.z + o.d * 0.6);
        if (box(ctx, v, v.gate, o.x0, o.x1, o.y0, o.y1, o.z + o.d * 0.12, o.z + o.d * 0.88)) tape(ctx, v, face.h, pal.hazardDark, pal.hazardLight);
      }
      break;
    case 'saw':
      disc(ctx, v, o, 22);
      break;
    case 'roller':
      barrel(ctx, v, o, 17, 17);
      break;
    case 'missile': {
      const m = (o.x0 + o.x1) / 2;
      if (box(ctx, v, v.hazard, m - 9, m + 9, o.y0, o.y1, o.z, z1)) {
        const { x, y, w, h } = face;
        ctx.fillStyle = pal.hazardDark;
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.hazardLight;
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      box(ctx, v, v.gate, m - 17, m - 9, o.y0 + 2, o.y1 - 2, z1 - 6, z1);
      box(ctx, v, v.gate, m + 9, m + 17, o.y0 + 2, o.y1 - 2, z1 - 6, z1);
      ctx.globalAlpha *= 0.8;
      box(ctx, v, { front: pal.hazardLight, top: pal.hazardLight, side: pal.hazardLight }, m - 5, m + 5, o.y0 + 3, o.y1 - 3, z1, z1 + 26 + Math.sin(v.time * 50) * 8);
      break;
    }
    case 'field':
      ctx.globalAlpha *= 0.75;
      box(ctx, v, { front: pal.hazardLight, top: pal.hazardLight, side: pal.hazard }, o.x0, o.x1, 0, o.y1, o.z, z1);
      ctx.globalAlpha = clamp((FAR - o.z) / FADE, 0, 1) * v.fade;
      box(ctx, v, v.hazard, o.x0, o.x0 + 8, 0, 40, o.z, z1);
      box(ctx, v, v.hazard, o.x1 - 8, o.x1, 0, 40, o.z, z1);
      break;
  }
  ctx.globalAlpha = 1;
}

export function drawCoin(ctx, v, c) {
  if (c.z >= FAR || c.z <= NEAR) return;
  const k = v.F / c.z;
  const ph = c.ph || 0;
  const bob = Math.sin(v.time * 2 + ph * 0.3) * 0.6;
  const x = v.cx + (c.x - v.x) * k;
  const y = v.hy + (v.eye - c.up - bob) * k;
  const gy = v.hy + v.eye * k;
  const fade = clamp((FAR - c.z) / FADE, 0, 1) * v.fade;
  const spin = 0.6 + 0.4 * Math.abs(Math.cos(v.time * 1.5 + ph * 0.2));
  const r = 13 * k;
  ctx.globalAlpha = fade * clamp(0.32 - c.up / 400, 0.1, 0.32);
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(x, gy, r * 0.8, r * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  const w = r * (0.25 + spin * 0.75);
  ctx.globalAlpha = fade * 0.14;
  ctx.fillStyle = v.pal.coin;
  ctx.beginPath();
  ctx.ellipse(x, y, w * 1.35, r * 1.35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = fade;
  ctx.fillStyle = v.pal.coinDark;
  ctx.beginPath();
  ctx.ellipse(x, y, w, r, 0, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createLinearGradient(x - w, y - r, x + w, y + r);
  g.addColorStop(0, '#fff3b0');
  g.addColorStop(0.5, v.pal.coin);
  g.addColorStop(1, v.pal.coinDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, w * 0.84, r * 0.86, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = v.pal.coinDark;
  ctx.lineWidth = Math.max(1, r * 0.1);
  ctx.beginPath();
  ctx.ellipse(x, y, w * 0.58, r * 0.6, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = v.pal.coinDark;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.32);
  ctx.lineTo(x + w * 0.26, y);
  ctx.lineTo(x, y + r * 0.32);
  ctx.lineTo(x - w * 0.26, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = fade * 0.7 * spin;
  ctx.beginPath();
  ctx.ellipse(x - w * 0.45, y - r * 0.5, w * 0.12, r * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawRush(ctx, v, speed) {
  if (v.reduced || speed < 420) return;
  const strength = Math.min(0.2, ((speed - 420) / 340) * 0.2);
  const maxR = Math.hypot(v.w, v.h) * 0.6;
  ctx.strokeStyle = v.p.sun;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = strength;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + (i % 3) * 0.2;
    const t = (v.time * 1.4 + i * 0.37) % 1;
    const r0 = maxR * (0.45 + t * 0.4);
    const r1 = r0 + maxR * 0.12 * t;
    ctx.moveTo(v.cx + Math.cos(a) * r0, v.hy + Math.sin(a) * r0);
    ctx.lineTo(v.cx + Math.cos(a) * r1, v.hy + Math.sin(a) * r1);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
}