const TAU = Math.PI * 2;

export const foodHats = {
  'hat:pizza'(ctx) {
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.lineTo(13, 0);
    ctx.lineTo(0, -26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-10.5, -4);
    ctx.lineTo(10.5, -4);
    ctx.lineTo(0, -23);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    for (const [x, y] of [[-3, -8], [4, -11], [-1, -16], [2, -5]]) {
      ctx.beginPath();
      ctx.arc(x, y, 2.3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.roundRect(-13.5, -2, 27, 3.5, 1.7);
    ctx.fill();
  },
  'hat:donut'(ctx) {
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.ellipse(0, -5, 16, 7.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.ellipse(0, -6.5, 15, 6.2, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath();
    ctx.ellipse(0, -6, 5, 2.2, 0, 0, TAU);
    ctx.fill();
    const sprinkles = ['#ffffff', '#fde047', '#38bdf8', '#a3e635'];
    [[-10, -8], [-6, -11], [6, -11], [10, -7], [-9, -4], [9, -3], [0, -12]].forEach(([x, y], i) => {
      ctx.fillStyle = sprinkles[i % 4];
      ctx.fillRect(x - 1.4, y, 2.8, 1.2);
    });
  },
  'hat:strawberry'(ctx) {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.quadraticCurveTo(-14, -18, 0, -18);
    ctx.quadraticCurveTo(14, -18, 14, -8);
    ctx.quadraticCurveTo(10, 2, 0, 2);
    ctx.quadraticCurveTo(-10, 2, -14, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fde047';
    for (const [x, y] of [[-7, -10], [0, -12], [7, -10], [-4, -5], [4, -5], [-10, -5], [10, -5]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 0.9, 1.5, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#22c55e';
    for (const a of [-0.9, -0.3, 0.3, 0.9]) {
      ctx.save();
      ctx.translate(0, -17);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(-2.4, 0);
      ctx.lineTo(0, -8);
      ctx.lineTo(2.4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  },
  'hat:cherry'(ctx, info) {
    const sway = Math.sin(info.time * 4) * 0.8;
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-6.5, -5);
    ctx.quadraticCurveTo(-5, -18, sway, -23);
    ctx.moveTo(7, -4);
    ctx.quadraticCurveTo(5, -18, sway, -23);
    ctx.stroke();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(4 + sway, -24, 5, 2.4, -0.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(-7, -3, 5.4, 0, TAU);
    ctx.arc(7.5, -2.5, 5.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(-8.6, -5, 1.5, 0, TAU);
    ctx.arc(5.9, -4.5, 1.5, 0, TAU);
    ctx.fill();
  },
  'hat:icecream'(ctx) {
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.roundRect(-12, -2, 24, 4, 2);
    ctx.fill();
    ctx.fillStyle = '#f9a8d4';
    ctx.beginPath();
    ctx.arc(0, -8, 10.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.arc(0, -17, 7.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, -25, 2.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.arc(-4, -10, 2.4, 0, TAU);
    ctx.fill();
  },
  'hat:cake'(ctx, info) {
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath();
    ctx.roundRect(-12.5, -10, 25, 11, 2);
    ctx.fill();
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.moveTo(-12.5, -10);
    for (let i = 0; i < 5; i++) ctx.quadraticCurveTo(-12.5 + i * 5 + 2.5, -3, -12.5 + i * 5 + 5, -10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-1.5, -20, 3, 10);
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.ellipse(0, -23 + Math.sin(info.time * 10) * 0.5, 2, 3.4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(0, -22.4, 0.9, 1.6, 0, 0, TAU);
    ctx.fill();
  },
  'hat:pineapple'(ctx) {
    ctx.fillStyle = '#22c55e';
    for (const a of [-0.8, -0.4, 0, 0.4, 0.8]) {
      ctx.save();
      ctx.translate(0, -14);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(-2.6, 0);
      ctx.lineTo(0, -(11 - Math.abs(a) * 5));
      ctx.lineTo(2.6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(0, -6, 11, 10, 0, 0, TAU);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -6, 11, 10, 0, 0, TAU);
    ctx.clip();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 5 - 12, -17);
      ctx.lineTo(i * 5 + 12, 5);
      ctx.moveTo(i * 5 + 12, -17);
      ctx.lineTo(i * 5 - 12, 5);
      ctx.stroke();
    }
    ctx.restore();
  },
  'hat:lollipop'(ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-1, -14, 2, 15);
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(0, -21, 9, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -21, 6, 0.4, Math.PI * 1.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -21, 2.6, 0, Math.PI * 1.5);
    ctx.stroke();
  },
  'hat:mushroom'(ctx) {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(0, -1, 18, 14, 0, Math.PI, TAU);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.roundRect(-16, -3, 32, 5, 2.5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-8, -9, 2.8, 0, TAU);
    ctx.arc(3, -12, 3.2, 0, TAU);
    ctx.arc(11, -7, 2.2, 0, TAU);
    ctx.fill();
  },
  'hat:pumpkin'(ctx) {
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.roundRect(-2, -19, 4.5, 7, 1.5);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.ellipse(-6, -6, 7, 9, 0, 0, TAU);
    ctx.ellipse(6, -6, 7, 9, 0, 0, TAU);
    ctx.ellipse(0, -6, 7.5, 10, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#c2410c';
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(-3, -14);
    ctx.quadraticCurveTo(-5, -6, -3, 2);
    ctx.moveTo(3, -14);
    ctx.quadraticCurveTo(5, -6, 3, 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  },
  'hat:teapot'(ctx, info) {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(0, -8, 11.5, 8.4, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(9, -9);
    ctx.quadraticCurveTo(17, -9, 16, -18);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-12, -8, 4, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.ellipse(0, -15.5, 6.4, 2.4, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -18.4, 2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(-5, -10, 2.4, 0, TAU);
    ctx.fill();
    const t = (info.time * 1.4) % 1;
    ctx.globalAlpha = 0.55 * (1 - t);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(16 + Math.sin(t * 6) * 1.5, -22 - t * 9, 2 + t * 2, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
};