const LIFE = 0.12;

export class CoinFx {
  constructor() {
    this.list = [];
  }

  clear() {
    this.list.length = 0;
  }

  add(x, y, r) {
    this.list.push({ x, y, r, t: 0 });
  }

  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      this.list[i].t += dt;
      if (this.list[i].t >= LIFE) this.list.splice(i, 1);
    }
  }

  draw(ctx, p) {
    for (const c of this.list) {
      const k = c.t / LIFE;
      const r = c.r * (1 - k * 0.5);
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.globalAlpha = 1 - k;
      ctx.fillStyle = p.coin;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = p.coinDark;
      ctx.lineWidth = r * 0.2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}