const TAU = Math.PI * 2;

const tone = (ctx, light) => {
  ctx.fillStyle = light > 0 ? `rgba(255,255,255,${(light * 0.3).toFixed(3)})` : `rgba(0,0,0,${(-light * 0.45).toFixed(3)})`;
  ctx.fill();
};

function trace(ctx, points) {
  ctx.beginPath();
  for (const p of points) ctx.lineTo(p[0], p[1]);
  ctx.closePath();
}

export function extrude(ctx, a, b, paint) {
  const sides = a.map((p, i) => {
    const j = (i + 1) % a.length;
    const quad = [p, a[j], b[j], b[i]];
    return { quad, i, depth: (p[2] + a[j][2] + b[j][2] + b[i][2]) / 4 };
  });
  sides.sort((m, n) => n.depth - m.depth);
  const sum = points => points.reduce((total, p) => total + p[2], 0);
  const flip = sum(a) > sum(b);
  const near = flip ? b : a;
  const far = flip ? a : b;
  const fill = (points, colour, light) => {
    trace(ctx, points);
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.strokeStyle = colour;
    ctx.lineWidth = 0.6;
    ctx.stroke();
    tone(ctx, light);
  };
  fill(far, paint.side(0), -0.6);
  for (const s of sides) fill(s.quad, paint.side(s.i), paint.light(s.i));
  fill(near, paint.cap, 0);
  trace(ctx, near);
  ctx.strokeStyle = paint.edge;
  ctx.lineWidth = paint.line;
  ctx.stroke();
  return flip;
}

export const circle = (radius, steps, turn = 0) => Array.from({ length: steps }, (_, i) => {
  const a = turn + (i / steps) * TAU;
  return [radius, a];
});

export const teeth = (radius, count, turn = 0) => {
  const out = [];
  const step = TAU / count;
  for (let i = 0; i < count; i++) {
    const a = turn + i * step;
    out.push([radius, a], [radius * 0.74, a + step * 0.3], [radius * 0.74, a + step * 0.72]);
  }
  return out;
};