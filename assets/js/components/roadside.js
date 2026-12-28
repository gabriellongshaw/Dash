import { parseColor, tintColor, toCss } from '../core/utils.js';

const TAU = Math.PI * 2;
const cache = new Map();

export function tone(c, night) {
  const key = `${c}|${Math.round(night * 16)}`;
  let out = cache.get(key);
  if (!out) {
    out = toCss(tintColor(parseColor(c), [8, 14, 34, 1], night * 0.55));
    if (cache.size > 600) cache.clear();
    cache.set(key, out);
  }
  return out;
}

function blob(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
  ctx.fill();
}

const KINDS = {
  building(ctx, o) {
    const w = 36 + o.r * 26;
    const h = 90 + o.r * 110;
    ctx.fillStyle = tone(o.c, o.n);
    ctx.fillRect(-w / 2, -h, w, h);
    ctx.fillStyle = tone('#000000', o.n * 0.2 + 0.6);
    ctx.globalAlpha = 0.18;
    ctx.fillRect(w / 2 - 7, -h, 7, h);
    ctx.globalAlpha = 1;
    const lit = o.n > 0.35 ? '#fde68a' : tone('#ffffff', o.n);
    ctx.fillStyle = lit;
    ctx.globalAlpha = o.n > 0.35 ? 0.9 : 0.4;
    for (let y = 10; y < h - 8; y += 14) {
      for (let x = -w / 2 + 6; x < w / 2 - 12; x += 11) {
        if (((x * 7 + y * 3 + o.r * 50) | 0) % 3 === 0) continue;
        ctx.fillRect(x, -h + y, 6, 7);
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = tone(o.c, o.n + 0.15);
    ctx.fillRect(-w / 2 - 2, -h - 3, w + 4, 4);
  },
  lamp(ctx, o) {
    ctx.strokeStyle = tone('#475569', o.n);
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -82);
    ctx.quadraticCurveTo(0, -92, -12, -92);
    ctx.stroke();
    const glow = o.n > 0.3;
    if (glow) {
      ctx.fillStyle = o.c;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.arc(-13, -90, 20, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = glow ? o.c : tone('#e5e7eb', o.n);
    ctx.beginPath();
    ctx.ellipse(-13, -90, 6, 3.6, 0, 0, TAU);
    ctx.fill();
  },
  tuft(ctx, o) {
    ctx.strokeStyle = tone(o.c, o.n);
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      const lean = i * 2.6 + (o.r - 0.5) * 4;
      ctx.beginPath();
      ctx.moveTo(i * 3.4, 0);
      ctx.quadraticCurveTo(i * 3.4 + lean * 0.4, -7 - (2 - Math.abs(i)) * 3, i * 3.4 + lean, -12 - (2 - Math.abs(i)) * 4 - o.r * 5);
      ctx.stroke();
    }
  },
  pebbles(ctx, o) {
    const n = 3 + Math.floor(o.r * 3);
    for (let i = 0; i < n; i++) {
      const x = (i - n / 2) * 9 + o.r * 6;
      const r = 3.5 + ((i * 37 + o.r * 100) % 5);
      ctx.fillStyle = tone(o.c, o.n + (i % 2) * 0.1);
      ctx.beginPath();
      ctx.ellipse(x, -r * 0.5, r * 1.3, r * 0.8, 0, 0, TAU);
      ctx.fill();
    }
  },
  drift(ctx, o) {
    const w = 22 + o.r * 22;
    ctx.fillStyle = tone(o.c, o.n);
    ctx.beginPath();
    ctx.ellipse(0, 0, w, 9 + o.r * 5, 0, Math.PI, TAU);
    ctx.fill();
    ctx.fillStyle = tone('#93c5fd', o.n);
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.ellipse(w * 0.2, 0, w * 0.7, 5, 0, Math.PI, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  },
  glint(ctx, o) {
    const h = 14 + o.r * 22;
    ctx.fillStyle = o.c;
    ctx.globalAlpha = 0.14;
    ctx.beginPath();
    ctx.ellipse(0, -h / 2, 9, h * 0.8, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(3.2, -h / 2);
    ctx.lineTo(0, 0);
    ctx.lineTo(-3.2, -h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  },
  sprinkle(ctx, o) {
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.translate((i - 2) * 6 + o.r * 5, -3 - ((i * 53) % 7));
      ctx.rotate(i * 1.3 + o.r * 4);
      ctx.fillStyle = tone(i % 2 ? o.c : '#ffffff', o.n * 0.6);
      ctx.beginPath();
      ctx.roundRect(-5, -1.8, 10, 3.6, 1.8);
      ctx.fill();
      ctx.restore();
    }
  },
  post(ctx, o) {
    ctx.fillStyle = tone(o.c, o.n);
    ctx.beginPath();
    ctx.roundRect(-3.5, -34 - o.r * 10, 7, 34 + o.r * 10, 2);
    ctx.fill();
    ctx.fillStyle = tone('#000000', o.n);
    ctx.globalAlpha = 0.2;
    ctx.fillRect(0.5, -34 - o.r * 10, 3, 34 + o.r * 10);
    ctx.globalAlpha = 1;
  },
  cactus(ctx, o) {
    const h = 55 + o.r * 40;
    ctx.fillStyle = tone(o.c, o.n);
    ctx.beginPath();
    ctx.roundRect(-6, -h, 12, h, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-20, -h * 0.62, 6, h * 0.3, 3);
    ctx.roundRect(-20, -h * 0.4, 20, 6, 3);
    ctx.roundRect(14, -h * 0.74, 6, h * 0.34, 3);
    ctx.roundRect(0, -h * 0.46, 20, 6, 3);
    ctx.fill();
    ctx.fillStyle = tone('#ffffff', o.n);
    ctx.globalAlpha = 0.18;
    ctx.fillRect(-2, -h + 4, 2, h - 8);
    ctx.globalAlpha = 1;
  },
  rock(ctx, o) {
    const w = 26 + o.r * 24;
    const h = 24 + o.r * 26;
    ctx.fillStyle = tone(o.c, o.n);
    blob(ctx, [-w, 0, -w * 0.7, -h * 0.7, -w * 0.2, -h, w * 0.4, -h * 0.85, w * 0.9, -h * 0.3, w, 0]);
    ctx.fillStyle = tone('#000000', o.n);
    ctx.globalAlpha = 0.2;
    blob(ctx, [w * 0.2, 0, w * 0.4, -h * 0.85, w * 0.9, -h * 0.3, w, 0]);
    ctx.globalAlpha = 1;
  },
  mesa(ctx, o) {
    const w = 30 + o.r * 20;
    const h = 70 + o.r * 60;
    const bands = 4;
    for (let i = 0; i < bands; i++) {
      const y0 = -h + (h / bands) * i;
      const inset = i === 0 ? 2 : i === bands - 1 ? -3 : 0;
      ctx.fillStyle = tone(o.c, o.n + (i % 2) * 0.08);
      if (i % 2) ctx.globalAlpha = 0.86;
      ctx.fillRect(-w / 2 + inset, y0, w - inset * 2, h / bands + 0.5);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = tone('#000000', o.n);
    ctx.globalAlpha = 0.16;
    ctx.fillRect(w / 2 - 8, -h, 8, h);
    ctx.globalAlpha = 1;
  },
  pine(ctx, o) {
    const h = 80 + o.r * 50;
    ctx.fillStyle = tone('#5b3a1f', o.n);
    ctx.fillRect(-3, -14, 6, 14);
    for (let i = 0; i < 3; i++) {
      const y = -10 - i * h * 0.26;
      const w = (30 - i * 7) * (0.8 + o.r * 0.3);
      ctx.fillStyle = tone(o.c, o.n + i * 0.04);
      blob(ctx, [-w, y, 0, y - h * 0.42, w, y]);
      if (o.snow) {
        ctx.fillStyle = tone('#ffffff', o.n);
        blob(ctx, [-w * 0.55, y - h * 0.18, 0, y - h * 0.42, w * 0.55, y - h * 0.18]);
      }
    }
  },
  tree(ctx, o) {
    const h = 50 + o.r * 30;
    ctx.fillStyle = tone('#6b4423', o.n);
    ctx.fillRect(-4, -h * 0.6, 8, h * 0.6);
    ctx.fillStyle = tone(o.c, o.n);
    ctx.beginPath();
    ctx.arc(0, -h * 0.8, 24, 0, TAU);
    ctx.arc(-15, -h * 0.62, 17, 0, TAU);
    ctx.arc(15, -h * 0.62, 17, 0, TAU);
    ctx.fill();
    ctx.fillStyle = tone('#ffffff', o.n);
    ctx.globalAlpha = 0.14;
    ctx.beginPath();
    ctx.arc(-6, -h * 0.9, 12, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  },
  deadtree(ctx, o) {
    ctx.strokeStyle = tone(o.c, o.n);
    ctx.lineCap = 'round';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-4, -34, 2, -64);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-1, -34);
    ctx.lineTo(-18, -52);
    ctx.moveTo(1, -48);
    ctx.lineTo(16, -66);
    ctx.moveTo(2, -62);
    ctx.lineTo(-6, -80);
    ctx.stroke();
  },
  palm(ctx, o) {
    const h = 80 + o.r * 30;
    const lean = (o.r - 0.5) * 16;
    ctx.strokeStyle = tone('#8b5e34', o.n);
    ctx.lineCap = 'round';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(lean * 0.2, -h * 0.5, lean, -h);
    ctx.stroke();
    ctx.strokeStyle = tone(o.c, o.n);
    ctx.lineWidth = 5;
    const sway = Math.sin(o.t * 1.6 + o.r * 6) * 3;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI + (i / 4) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(lean, -h);
      ctx.quadraticCurveTo(lean + Math.cos(a) * 18, -h - 16 + sway * 0.4, lean + Math.cos(a) * 34, -h + 10 + Math.abs(Math.sin(a)) * -6 + sway);
      ctx.stroke();
    }
  },
  buoy(ctx, o) {
    ctx.fillStyle = tone('#64748b', o.n);
    ctx.fillRect(-2, -70, 4, 70);
    ctx.fillStyle = tone(o.c, o.n);
    ctx.beginPath();
    ctx.arc(0, -36, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = tone('#ffffff', o.n);
    ctx.fillRect(-16, -42, 32, 6);
    ctx.fillStyle = tone(o.c, o.n);
    ctx.fillRect(-16, -36, 32, 8);
    ctx.fillStyle = o.n > 0.3 ? '#fde68a' : tone('#fde68a', o.n);
    ctx.beginPath();
    ctx.arc(0, -75, 4, 0, TAU);
    ctx.fill();
  },
  lollipop(ctx, o) {
    ctx.fillStyle = tone('#f8fafc', o.n);
    ctx.fillRect(-2.5, -70, 5, 70);
    ctx.fillStyle = tone(o.c, o.n);
    ctx.beginPath();
    ctx.arc(0, -82, 22, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = tone('#ffffff', o.n);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -82, 6, 0, TAU * 0.85);
    ctx.arc(0, -82, 14, 0, TAU * 0.85);
    ctx.stroke();
  },
  cane(ctx, o) {
    ctx.lineCap = 'round';
    ctx.lineWidth = 9;
    ctx.strokeStyle = tone('#ffffff', o.n);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -64);
    ctx.arc(-12, -64, 12, 0, -Math.PI, true);
    ctx.stroke();
    ctx.strokeStyle = tone(o.c, o.n);
    ctx.lineWidth = 9;
    ctx.setLineDash([7, 9]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -64);
    ctx.arc(-12, -64, 12, 0, -Math.PI, true);
    ctx.stroke();
    ctx.setLineDash([]);
  },
  spire(ctx, o) {
    const h = 80 + o.r * 70;
    const w = 20 + o.r * 12;
    ctx.fillStyle = tone(o.c, o.n);
    blob(ctx, [-w, 0, -w * 0.5, -h * 0.55, -w * 0.1, -h, w * 0.3, -h * 0.6, w, 0]);
    ctx.fillStyle = tone('#000000', o.n);
    ctx.globalAlpha = 0.25;
    blob(ctx, [w * 0.1, 0, -w * 0.1, -h, w * 0.3, -h * 0.6, w, 0]);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 2.4;
    ctx.globalAlpha = 0.65 + Math.sin(o.t * 3 + o.r * 9) * 0.3;
    ctx.beginPath();
    ctx.moveTo(-w * 0.4, -4);
    ctx.lineTo(-w * 0.1, -h * 0.3);
    ctx.lineTo(-w * 0.25, -h * 0.55);
    ctx.stroke();
    ctx.globalAlpha = 1;
  },
  asteroid(ctx, o) {
    const bob = Math.sin(o.t * 1.2 + o.r * 8) * 5;
    const w = 20 + o.r * 18;
    ctx.save();
    ctx.translate(0, -50 - o.r * 50 + bob);
    ctx.rotate(o.t * 0.15 + o.r * 5);
    ctx.fillStyle = tone(o.c, o.n);
    blob(ctx, [-w, 2, -w * 0.6, -w * 0.8, w * 0.2, -w, w * 0.9, -w * 0.3, w * 0.8, w * 0.6, -w * 0.2, w * 0.9]);
    ctx.fillStyle = tone('#000000', o.n);
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(-w * 0.2, -w * 0.1, w * 0.25, 0, TAU);
    ctx.arc(w * 0.35, w * 0.25, w * 0.16, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();
  },
  crystal(ctx, o) {
    const n = 3;
    for (let i = 0; i < n; i++) {
      const h = (40 + o.r * 40) * (i === 1 ? 1.45 : 0.85);
      const x = (i - 1) * 13;
      const w = 8 + (i === 1 ? 4 : 0);
      ctx.fillStyle = tone(o.c, o.n);
      ctx.globalAlpha = 0.92;
      blob(ctx, [x - w, 0, x - w * 0.8, -h * 0.7, x, -h, x + w * 0.8, -h * 0.7, x + w, 0]);
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.3;
      blob(ctx, [x - w, 0, x - w * 0.8, -h * 0.7, x, -h, x - 1, -h * 0.3]);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = o.c;
    ctx.globalAlpha = 0.12 + (o.n > 0.3 ? 0.14 : 0);
    ctx.beginPath();
    ctx.ellipse(0, -30, 34, 40, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  },
  neon(ctx, o) {
    const h = 90 + o.r * 90;
    const w = 24;
    ctx.fillStyle = tone('#0b1020', o.n * 0.3);
    ctx.fillRect(-w / 2, -h, w, h);
    ctx.shadowColor = o.c;
    ctx.shadowBlur = 8;
    ctx.fillStyle = o.c;
    ctx.fillRect(-w / 2, -h, 3, h);
    ctx.fillRect(w / 2 - 3, -h, 3, h);
    for (let y = 18; y < h - 10; y += 22) {
      if (((y + o.r * 40) | 0) % 2) ctx.fillRect(-w / 2 + 3, -h + y, w - 6, 3);
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = o.c;
    ctx.globalAlpha = 0.9 - (Math.sin(o.t * 6 + o.r * 20) > 0.92 ? 0.6 : 0);
    ctx.fillRect(-w / 2 - 3, -h - 4, w + 6, 4);
    ctx.globalAlpha = 1;
  },
  code(ctx, o) {
    const h = 80 + o.r * 110;
    ctx.fillStyle = tone('#041a0c', o.n * 0.2);
    ctx.fillRect(-10, -h, 20, h);
    ctx.fillStyle = o.c;
    for (let y = 0; y < h; y += 9) {
      const on = Math.sin(o.t * 4 + y * 0.3 + o.r * 30) > -0.2;
      ctx.globalAlpha = on ? 0.35 + ((y * 7 + o.r * 90) % 5) * 0.12 : 0.1;
      ctx.fillRect(-7, -h + y, 5, 6);
      ctx.fillRect(1, -h + y + 3, 5, 6);
    }
    ctx.globalAlpha = 1;
  },
  flowers(ctx, o) {
    for (let i = -2; i <= 2; i++) {
      const h = 36 + ((i * 17 + o.r * 40) % 18);
      ctx.strokeStyle = tone('#4d7c0f', o.n);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(i * 6, 0);
      ctx.lineTo(i * 6 + i, -h);
      ctx.stroke();
      ctx.fillStyle = tone(o.c, o.n);
      ctx.beginPath();
      ctx.ellipse(i * 6 + i, -h - 6, 3.4, 9, 0, 0, TAU);
      ctx.fill();
    }
  },
  acacia(ctx, o) {
    const h = 60 + o.r * 30;
    ctx.strokeStyle = tone('#6b4423', o.n);
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-5, -h * 0.5, 0, -h);
    ctx.stroke();
    ctx.fillStyle = tone(o.c, o.n);
    ctx.beginPath();
    ctx.ellipse(0, -h - 4, 34, 10, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = tone('#ffffff', o.n);
    ctx.beginPath();
    ctx.ellipse(-6, -h - 7, 20, 4, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  },
  ice(ctx, o) {
    const w = 20 + o.r * 16;
    const h = 30 + o.r * 26;
    ctx.fillStyle = tone(o.c, o.n);
    ctx.globalAlpha = 0.9;
    blob(ctx, [-w, 0, -w * 0.7, -h * 0.8, -w * 0.1, -h, w * 0.6, -h * 0.7, w, 0]);
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.35;
    blob(ctx, [-w * 0.7, -h * 0.1, -w * 0.5, -h * 0.7, -w * 0.1, -h * 0.9, -w * 0.15, -h * 0.2]);
    ctx.globalAlpha = 1;
  },
  pylon(ctx, o) {
    const h = 120 + o.r * 40;
    ctx.strokeStyle = tone('#475569', o.n);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(0, -h);
    ctx.lineTo(16, 0);
    ctx.moveTo(-11, -h * 0.3);
    ctx.lineTo(11, -h * 0.3);
    ctx.moveTo(-6, -h * 0.62);
    ctx.lineTo(6, -h * 0.62);
    ctx.moveTo(-26, -h * 0.82);
    ctx.lineTo(26, -h * 0.82);
    ctx.stroke();
    if (Math.sin(o.t * 5 + o.r * 30) > 0.8) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(26, -h * 0.82);
      ctx.lineTo(34, -h * 0.55);
      ctx.lineTo(28, -h * 0.5);
      ctx.lineTo(38, -h * 0.2);
      ctx.stroke();
    }
  }
};

const SETS = {
  'world:skyline': [['building', ['#6fb89a', '#8fc9b0', '#5aa387']], ['lamp', ['#fde68a']], ['building', ['#79c2a4', '#4f9c80']]],
  'world:desert': [['cactus', ['#4d8f3a', '#5da04a']], ['rock', ['#b8864b', '#a37440']], ['cactus', ['#4d8f3a']], ['mesa', ['#d98f4e']]],
  'world:arctic': [['pine', ['#2f6f5e', '#3b8070'], { snow: true }], ['ice', ['#a5e8f7', '#7dd3fc']], ['pine', ['#2f6f5e'], { snow: true }]],
  'world:neon': [['neon', ['#22d3ee', '#f472b6', '#a78bfa']], ['lamp', ['#f472b6']], ['neon', ['#22d3ee', '#facc15']]],
  'world:volcano': [['spire', ['#3b2320', '#4a2b27']], ['rock', ['#4a2b27']], ['spire', ['#2f1b1a']]],
  'world:forest': [['pine', ['#1f6f3a', '#2b8a47']], ['tree', ['#2e9a4d', '#3fae5c']], ['tree', ['#237a40']], ['flowers', ['#f472b6', '#fde047']]],
  'world:ocean': [['palm', ['#22a06b', '#2dbd7e']], ['buoy', ['#ef4444', '#f97316']], ['palm', ['#1f9a63']]],
  'world:candy': [['lollipop', ['#f472b6', '#60a5fa', '#a78bfa', '#fb923c']], ['cane', ['#ef4444', '#ec4899']], ['lollipop', ['#34d399', '#facc15']]],
  'world:space': [['asteroid', ['#6b7280', '#7c6f8a', '#5b6475']], ['crystal', ['#a78bfa', '#60a5fa']], ['asteroid', ['#6b7280']]],
  'world:sunset': [['palm', ['#1f8a6a', '#0f766e']], ['lamp', ['#fbbf24']], ['palm', ['#157a5c']], ['building', ['#7c3a62', '#a14a6c']]],
  'world:canyon': [['mesa', ['#c2693a', '#b45a30']], ['rock', ['#9a5530']], ['cactus', ['#4d8f3a']], ['mesa', ['#d9824a']]],
  'world:swamp': [['deadtree', ['#4a3b2a', '#3b2f22']], ['tree', ['#4a7a3a', '#3f6a30']], ['deadtree', ['#3b2f22']], ['flowers', ['#a3e635', '#65a30d']]],
  'world:matrix': [['code', ['#22c55e', '#4ade80', '#16a34a']], ['building', ['#0b3d1e', '#0f5a2c']], ['code', ['#22c55e']]],
  'world:lavender': [['flowers', ['#a78bfa', '#c084fc', '#e879f9']], ['tree', ['#9d7be0', '#b794f4']], ['flowers', ['#a78bfa']], ['lamp', ['#f0abfc']]],
  'world:storm': [['pylon', ['#475569']], ['rock', ['#475569', '#334155']], ['pylon', ['#475569']], ['spire', ['#334155']]],
  'world:savanna': [['acacia', ['#5f8a2c', '#6b9a34']], ['rock', ['#a8844a']], ['acacia', ['#557a28']], ['mesa', ['#b8893f']]],
  'world:crystal': [['crystal', ['#38bdf8', '#a78bfa', '#f472b6', '#34d399']], ['crystal', ['#38bdf8', '#a78bfa']], ['rock', ['#334155']]],
  'world:autumn': [['tree', ['#d9731c', '#e8a317', '#b9461f']], ['flowers', ['#f97316', '#facc15']], ['tree', ['#c2410c', '#ea580c']], ['deadtree', ['#5b3a24']]],
  'world:blossom': [['tree', ['#f9a8d4', '#f472b6', '#fbcfe8']], ['lamp', ['#fbcfe8']], ['tree', ['#f472b6', '#f9a8d4']], ['flowers', ['#f9a8d4', '#ffffff']]],
  'world:jungle': [['palm', ['#16a34a', '#22c55e']], ['tree', ['#15803d', '#166534']], ['flowers', ['#f472b6', '#facc15', '#fb923c']], ['palm', ['#15803d']]],
  'world:haunted': [['deadtree', ['#2b1d3d', '#3a2652']], ['spire', ['#2b1d3d', '#3a2652']], ['lamp', ['#fb923c']], ['deadtree', ['#2b1d3d']]],
  'world:pyramids': [['mesa', ['#e0b25f', '#d29d46']], ['palm', ['#4d8f3a', '#5da04a']], ['rock', ['#c49a50']], ['mesa', ['#d6a954']]],
  'world:synthwave': [['neon', ['#ff4fd8', '#22d3ee', '#facc15']], ['lamp', ['#22d3ee']], ['neon', ['#a78bfa', '#ff4fd8']], ['pylon', ['#6d28d9']]],
  'world:mushroom': [['flowers', ['#fb7185', '#f472b6', '#a78bfa']], ['crystal', ['#a78bfa', '#34d399']], ['flowers', ['#fda4af', '#fde047']], ['tree', ['#7e57c2', '#9575cd']]],
  'world:abyss': [['crystal', ['#22d3ee', '#34d399', '#38bdf8']], ['ice', ['#67e8f9', '#22d3ee']], ['crystal', ['#34d399', '#a78bfa']], ['rock', ['#0f3d5c']]],
  'world:mars': [['rock', ['#b5593a', '#9c4a30']], ['mesa', ['#c9714f', '#b8603f']], ['spire', ['#7a3524', '#8c4030']], ['rock', ['#a24d33']]],
  'world:aurora': [['pine', ['#2f7f7a', '#3b9088'], { snow: true }], ['ice', ['#a5f3fc', '#99f6e4']], ['pine', ['#2f7f7a'], { snow: true }], ['crystal', ['#5eead4', '#a78bfa']]],
  'world:oasis': [['palm', ['#22a06b', '#2dbd7e']], ['flowers', ['#fbbf24', '#f472b6']], ['palm', ['#1f9a63']], ['rock', ['#c9a86a']]],
  'world:steampunk': [['building', ['#a67c4a', '#8c6a3c', '#b98f5c']], ['lamp', ['#fbbf24']], ['pylon', ['#7c5a2c']], ['building', ['#946b3a', '#7a5a30']]],
  'world:moon': [['rock', ['#8a93a8', '#707a91']], ['asteroid', ['#8a93a8', '#6b7488']], ['crystal', ['#cbd5e1', '#94a3b8']], ['rock', ['#7b8499']]],
  'world:reef': [['crystal', ['#fb7185', '#f472b6', '#fda4af']], ['flowers', ['#fb7185', '#fdba74', '#f9a8d4']], ['buoy', ['#ef4444', '#f97316']], ['crystal', ['#2dd4bf', '#f472b6']]],
  'world:dunes': [['cactus', ['#6b8e23', '#7aa22c']], ['mesa', ['#e8b04a', '#d9a038']], ['rock', ['#c99a45']], ['acacia', ['#8aa33a']]],
  'world:bamboo': [['tree', ['#6fb04a', '#84c45a']], ['pine', ['#4f9a3a', '#5fae48']], ['flowers', ['#fde047', '#f9a8d4']], ['tree', ['#5fa23f']]]
};

export const propsFor = id => SETS[id] || SETS['world:skyline'];

const STYLE_OF = {
  'world:skyline': 'tiles',
  'world:steampunk': 'tiles',
  'world:storm': 'tiles',
  'world:volcano': 'tiles',
  'world:haunted': 'tiles',
  'world:sunset': 'tiles',
  'world:neon': 'glow',
  'world:synthwave': 'glow',
  'world:matrix': 'glow',
  'world:space': 'glow',
  'world:crystal': 'glow',
  'world:abyss': 'glow',
  'world:desert': 'path',
  'world:canyon': 'path',
  'world:savanna': 'path',
  'world:dunes': 'path',
  'world:mars': 'path',
  'world:pyramids': 'path',
  'world:oasis': 'path',
  'world:moon': 'path',
  'world:forest': 'planks',
  'world:jungle': 'planks',
  'world:swamp': 'planks',
  'world:bamboo': 'planks',
  'world:autumn': 'planks',
  'world:ocean': 'planks',
  'world:reef': 'planks',
  'world:mushroom': 'planks',
  'world:arctic': 'ice',
  'world:aurora': 'ice',
  'world:candy': 'checker',
  'world:blossom': 'checker',
  'world:lavender': 'checker'
};

export const styleFor = id => STYLE_OF[id] || 'tiles';

const COVER_OF = {
  'world:forest': [['tuft', ['#2f8a3e', '#3fae5c', '#237a40']], ['flowers', ['#f472b6', '#fde047']], ['tuft', ['#4ba85a']]],
  'world:jungle': [['tuft', ['#16a34a', '#22c55e']], ['flowers', ['#f472b6', '#fb923c']], ['tuft', ['#15803d']]],
  'world:swamp': [['tuft', ['#5a7a2e', '#4a6a28']], ['pebbles', ['#4a3b2a']], ['tuft', ['#6b8a34']]],
  'world:bamboo': [['tuft', ['#6fb04a', '#84c45a']], ['pebbles', ['#8a8f7a']], ['tuft', ['#5fa23f']]],
  'world:autumn': [['tuft', ['#d9731c', '#e8a317']], ['flowers', ['#f97316', '#facc15']], ['tuft', ['#b9461f']]],
  'world:ocean': [['tuft', ['#5fbf9a', '#3da97e']], ['pebbles', ['#e5d3a8']], ['tuft', ['#7ad1b0']]],
  'world:reef': [['pebbles', ['#fda4af', '#f9a8d4']], ['sprinkle', ['#fb7185', '#2dd4bf']], ['tuft', ['#2dd4bf']]],
  'world:mushroom': [['tuft', ['#9575cd', '#7e57c2']], ['flowers', ['#fb7185', '#fde047']], ['sprinkle', ['#a78bfa']]],
  'world:desert': [['pebbles', ['#b8864b', '#a37440']], ['tuft', ['#a8a04a', '#8f9a3e']], ['pebbles', ['#c99a55']]],
  'world:canyon': [['pebbles', ['#9a5530', '#b45a30']], ['tuft', ['#8f8a3e']], ['pebbles', ['#c2693a']]],
  'world:savanna': [['tuft', ['#b8a24a', '#c9b45a']], ['pebbles', ['#a8844a']], ['tuft', ['#a89040']]],
  'world:dunes': [['pebbles', ['#c99a45', '#e0b05a']], ['tuft', ['#a8a04a']], ['pebbles', ['#d9a038']]],
  'world:mars': [['pebbles', ['#9c4a30', '#b5593a']], ['pebbles', ['#7a3524']], ['pebbles', ['#a24d33']]],
  'world:pyramids': [['pebbles', ['#c49a50', '#d29d46']], ['tuft', ['#a8a04a']], ['pebbles', ['#e0b25f']]],
  'world:oasis': [['tuft', ['#3fae5c', '#2dbd7e']], ['flowers', ['#fbbf24', '#f472b6']], ['pebbles', ['#c9a86a']]],
  'world:moon': [['pebbles', ['#8a93a8', '#707a91']], ['pebbles', ['#aab2c4']], ['pebbles', ['#6b7488']]],
  'world:arctic': [['drift', ['#f1f9ff', '#dbeafe']], ['drift', ['#ffffff']], ['pebbles', ['#a5c8e6']]],
  'world:aurora': [['drift', ['#e6fbff', '#d1faf5']], ['glint', ['#5eead4', '#a78bfa']], ['drift', ['#ffffff']]],
  'world:candy': [['sprinkle', ['#f472b6', '#60a5fa', '#facc15']], ['sprinkle', ['#34d399', '#a78bfa']], ['sprinkle', ['#fb923c']]],
  'world:blossom': [['flowers', ['#f9a8d4', '#ffffff']], ['sprinkle', ['#f9a8d4', '#fbcfe8']], ['tuft', ['#86c97a']]],
  'world:lavender': [['flowers', ['#a78bfa', '#c084fc']], ['tuft', ['#9d7be0']], ['sprinkle', ['#e879f9']]],
  'world:neon': [['glint', ['#22d3ee', '#f472b6']], ['glint', ['#a78bfa']], ['glint', ['#facc15']]],
  'world:synthwave': [['glint', ['#ff4fd8', '#22d3ee']], ['glint', ['#facc15']], ['glint', ['#a78bfa']]],
  'world:matrix': [['glint', ['#22c55e', '#4ade80']], ['glint', ['#16a34a']], ['glint', ['#86efac']]],
  'world:space': [['glint', ['#a78bfa', '#60a5fa']], ['pebbles', ['#6b7280']], ['glint', ['#f472b6']]],
  'world:crystal': [['glint', ['#38bdf8', '#a78bfa', '#f472b6']], ['pebbles', ['#334155']], ['glint', ['#34d399']]],
  'world:abyss': [['glint', ['#22d3ee', '#34d399']], ['pebbles', ['#0f3d5c']], ['glint', ['#38bdf8']]],
  'world:skyline': [['post', ['#8fc9b0', '#6fb89a']], ['pebbles', ['#6b8f80']], ['post', ['#5aa387']]],
  'world:steampunk': [['post', ['#8c6a3c', '#a67c4a']], ['pebbles', ['#7a5a30']], ['post', ['#946b3a']]],
  'world:storm': [['post', ['#475569', '#334155']], ['pebbles', ['#475569']], ['post', ['#64748b']]],
  'world:volcano': [['pebbles', ['#4a2b27', '#3b2320']], ['glint', ['#f97316']], ['pebbles', ['#5a3530']]],
  'world:haunted': [['pebbles', ['#2b1d3d', '#3a2652']], ['glint', ['#fb923c']], ['tuft', ['#3a2652']]],
  'world:sunset': [['post', ['#7c3a62', '#a14a6c']], ['pebbles', ['#8a4a6a']], ['tuft', ['#1f8a6a']]]
};

export const coverFor = id => COVER_OF[id] || COVER_OF['world:skyline'];

export function drawStrip(ctx, id, scroll, w, g, h, night, time) {
  const set = propsFor(id);
  const cover = coverFor(id).filter(entry => entry[0] !== 'post');
  const o = { r: 0, c: '', n: night, t: time, snow: false };
  const row = (list, gap, rate, y, scale, alpha) => {
    const shift = scroll * rate;
    const first = Math.floor(shift / gap) - 1;
    for (let i = first; i * gap - shift < w + gap; i++) {
      const hsh = Math.imul(i + 7919, 0x45d9f3b) >>> 0;
      o.r = ((hsh >>> 8) % 1000) / 1000;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(i * gap - shift + (hsh % Math.floor(gap * 0.6)), y);
      ctx.scale(scale, scale);
      drawProp(ctx, list[(hsh >>> 3) % list.length], o);
      ctx.restore();
    }
  };
  row(set, 210, 0.45, g + 1, 0.85, 0.6);
  if (h - g > 40) row(cover, 120, 1, Math.min(h - 6, g + 52), 0.8, 0.9);
}

export function drawProp(ctx, entry, o) {
  const [kind, colors, opts] = entry;
  const draw = KINDS[kind];
  if (!draw) return;
  o.c = colors[Math.floor(o.r * 997) % colors.length];
  o.snow = !!(opts && opts.snow);
  draw(ctx, o);
}