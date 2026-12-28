const HIT = 0.1;
const DOWN = 0.52;
const REST = 0.75;

const clamp01 = k => Math.min(1, Math.max(0, k));

export function fallPose(t) {
  const back = 1 - Math.pow(1 - clamp01(t / DOWN), 2);
  let tip;
  if (t < HIT) tip = (t / HIT) * 0.12;
  else if (t < DOWN) tip = 0.12 + 0.88 * Math.pow((t - HIT) / (DOWN - HIT), 2);
  else tip = 1 - Math.sin(clamp01((t - DOWN) / (REST - DOWN)) * Math.PI) * 0.09;
  return {
    tip,
    back,
    hop: Math.sin(clamp01(t / DOWN) * Math.PI),
    flail: Math.sin(clamp01(t / REST) * Math.PI),
    landed: t >= DOWN
  };
}

export function drawDaze(ctx, x, y, r, time, t) {
  const alpha = clamp01((t - DOWN) / 0.2);
  if (!alpha) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffd23f';
  ctx.strokeStyle = 'rgba(60,40,0,0.7)';
  ctx.lineWidth = r * 0.07;
  ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const a = time * 4 + (i / 3) * Math.PI * 2;
    const cx = x + Math.cos(a) * r;
    const cy = y + Math.sin(a) * r * 0.35;
    const size = r * (0.24 + Math.sin(a) * 0.05);
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const angle = (p / 10) * Math.PI * 2 - Math.PI / 2;
      const d = p % 2 ? size * 0.45 : size;
      ctx.lineTo(cx + Math.cos(angle) * d, cy + Math.sin(angle) * d);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}