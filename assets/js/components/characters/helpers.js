const TAU = Math.PI * 2;

export function bodyPath(ctx, g, radius) {
  ctx.beginPath();
  ctx.roundRect(-g.w / 2, -g.h / 2, g.w, g.bodyH, radius);
}

export function shine(ctx, g) {
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-g.w / 2 + 5, -g.h / 2 + 4, g.w - 18, 4, 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function eye(ctx, x, y, r, pupil) {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = pupil;
  ctx.beginPath();
  ctx.arc(x + r * 0.3, y + r * 0.1, r * 0.55, 0, TAU);
  ctx.fill();
}