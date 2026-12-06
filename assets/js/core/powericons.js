import { POWERUPS } from './powerups.js';

const mix = (hex, to, t) => {
  const n = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const a = n(hex);
  const b = n(to);
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};

const star = (cx, cy, outer, inner) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? inner : outer;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`);
  }
  return pts.join(' ');
};

const SHAPES = {
  magnet: id => `
    <linearGradient id="${id}-s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#aab4c0"/></linearGradient>
    <g transform="translate(0 2.2)" opacity=".28"><path d="M22 21v14a10 10 0 0 0 20 0V21" fill="none" stroke="#000" stroke-width="12"/></g>
    <path d="M22 21v14a10 10 0 0 0 20 0V21" fill="none" stroke="#5b1020" stroke-width="12.5"/>
    <path d="M22 21v14a10 10 0 0 0 20 0V21" fill="none" stroke="url(#${id}-s)" stroke-width="8.5"/>
    <path d="M19 28v-7.5h6V28zM39 28v-7.5h6V28z" fill="#e11d48" stroke="#5b1020" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M19 22.8h6M39 22.8h6" stroke="#fff" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M25 34a7 7 0 0 0 7 7" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>`,
  shield: id => `
    <linearGradient id="${id}-s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#9fb4c8"/></linearGradient>
    <linearGradient id="${id}-i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#0369a1"/></linearGradient>
    <path d="M32 14.5l14.5 5.3v11.4c0 9.6-6 16-14.5 19.8-8.5-3.800-14.500-10.200-14.500-19.800V19.800z" transform="translate(0 2.2)" fill="#000" opacity=".28"/>
    <path d="M32 14.5l14.5 5.3v11.4c0 9.6-6 16-14.5 19.8-8.5-3.800-14.500-10.200-14.500-19.800V19.800z" fill="url(#${id}-s)" stroke="#0c4a6e" stroke-width="2" stroke-linejoin="round"/>
    <path d="M32 19.500l10 3.700v8c0 6.800-4.200 11.500-10 14.500-5.800-3-10-7.700-10-14.500v-8z" fill="url(#${id}-i)"/>
    <path d="M32 19.500v26.200c-5.800-3-10-7.700-10-14.500v-8z" fill="#fff" opacity=".14"/>
    <path d="M26.500 32l4.200 4.200 7-8" fill="none" stroke="#fff" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>`,
  multiplier: id => `
    <linearGradient id="${id}-s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3a8"/><stop offset=".55" stop-color="#fbbf24"/><stop offset="1" stop-color="#d97706"/></linearGradient>
    <polygon points="${star(32, 34.2, 17.500, 7.500)}" fill="#000" opacity=".28"/>
    <polygon points="${star(32, 32, 17.500, 7.500)}" fill="url(#${id}-s)" stroke="#7c3a05" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="${star(32, 32, 17.500, 7.500).split(' ').filter((_, i) => i >= 5 && i <= 9).join(' ')} 32,32" fill="#fff" opacity=".0"/>
    <path d="M32 32l-2.200-6.200L32 16.500zM32 32l-6.600.5-7.300-4.800z" fill="#fff" opacity=".4"/>`
};

export const powerBadgeSvg = (id, size = 64) => {
  const c = POWERUPS[id].colour;
  const u = `pb-${id}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="${u}-o" cx=".34" cy=".26" r=".95"><stop offset="0" stop-color="${mix(c, '#ffffff', 0.5)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#000000', 0.5)}"/></radialGradient>
    <linearGradient id="${u}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="${u}-b" cx=".5" cy="1" r=".6"><stop offset="0" stop-color="${mix(c, '#ffffff', 0.7)}" stop-opacity=".7"/><stop offset="1" stop-color="${mix(c, '#ffffff', 0.7)}" stop-opacity="0"/></radialGradient>
  </defs>
  <circle cx="32" cy="32" r="31" fill="${mix(c, '#000000', 0.6)}"/>
  <circle cx="32" cy="32" r="28.500" fill="url(#${u}-o)"/>
  <circle cx="32" cy="32" r="28.500" fill="url(#${u}-b)"/>
  <circle cx="32" cy="32" r="28.500" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.500"/>
  <ellipse cx="25" cy="15.500" rx="14.500" ry="7.500" transform="rotate(-22 25 15.500)" fill="url(#${u}-g)"/>
  ${SHAPES[id](u)}
</svg>`;
};

const imgs = {};

export function drawPowerBadge(ctx, id, r) {
  if (typeof Image === 'undefined') return;
  let img = imgs[id];
  if (!img) {
    img = imgs[id] = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(powerBadgeSvg(id, 256))}`;
  }
  if (!img.complete || !img.naturalWidth) return;
  const d = (r * 2 * 32) / 28.5;
  ctx.drawImage(img, -d / 2, -d / 2, d, d);
}