const TAU = Math.PI * 2;

export const regalHats = {
  'hat:crown'(ctx) {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-13, 1);
    ctx.lineTo(-14, -13);
    ctx.lineTo(-7, -6);
    ctx.lineTo(0, -16);
    ctx.lineTo(7, -6);
    ctx.lineTo(14, -13);
    ctx.lineTo(13, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(-13, -3, 26, 4);
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(0, -8, 2.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(-8, -3, 1.6, 0, TAU);
    ctx.arc(8, -3, 1.6, 0, TAU);
    ctx.fill();
  },
  'hat:tiara'(ctx, info) {
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(-13, 1);
    ctx.lineTo(-12, -6);
    ctx.lineTo(-7, -2);
    ctx.lineTo(-3.5, -11);
    ctx.lineTo(0, -4);
    ctx.lineTo(3.5, -11);
    ctx.lineTo(7, -2);
    ctx.lineTo(12, -6);
    ctx.lineTo(13, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(0, -1, 2.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.4 + Math.sin(info.time * 6) * 0.4;
    ctx.beginPath();
    ctx.arc(-3.5, -9.5, 1.5, 0, TAU);
    ctx.arc(3.5, -9.5, 1.5, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  },
  'hat:halo'(ctx, info) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -14 + Math.sin(info.time * 3) * 1.5, 11, 4, 0, 0, TAU);
    ctx.stroke();
  },
  'hat:laurel'(ctx) {
    ctx.fillStyle = '#16a34a';
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const a = Math.PI * (0.98 - i * 0.14);
        const x = side * Math.cos(a) * -13;
        const y = -Math.sin(a) * 9 + 1 - i * 0.2;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(side * (0.5 + i * 0.35));
        ctx.beginPath();
        ctx.ellipse(0, 0, 2.2, 5, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-14, -1.5, 28, 2.6);
  },
  'hat:viking'(ctx) {
    ctx.fillStyle = '#fde68a';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 11, -3);
      ctx.quadraticCurveTo(side * 22, -3, side * 21, -17);
      ctx.quadraticCurveTo(side * 17, -8, side * 8, -7);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#9ca3af';
    ctx.beginPath();
    ctx.arc(0, 1, 13, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6b7280';
    ctx.fillRect(-13, -4, 26, 4);
    ctx.fillStyle = '#d1d5db';
    ctx.fillRect(-1.5, -14, 3, 10);
  },
  'hat:pirate'(ctx) {
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(-19, 2);
    ctx.quadraticCurveTo(-14, -9, -6, -12);
    ctx.lineTo(6, -12);
    ctx.quadraticCurveTo(14, -9, 19, 2);
    ctx.quadraticCurveTo(0, -3, -19, 2);
    ctx.fill();
    ctx.fillStyle = '#f9fafb';
    ctx.beginPath();
    ctx.arc(0, -6, 2.6, 0, TAU);
    ctx.fill();
    ctx.fillRect(-3, -4, 6, 2);
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(-1, -6.3, 0.7, 0, TAU);
    ctx.arc(1, -6.3, 0.7, 0, TAU);
    ctx.fill();
  },
  'hat:knight'(ctx, info) {
    const sway = Math.sin(info.time * 7) * 2;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(-3, -13);
    ctx.quadraticCurveTo(-9 + sway, -26, -19 + sway, -19);
    ctx.quadraticCurveTo(-11 + sway, -18, -7, -11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#9ca3af';
    ctx.beginPath();
    ctx.arc(0, 1, 14, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6b7280';
    ctx.fillRect(-14, -3, 28, 4);
    if (!info.back) {
      ctx.fillStyle = '#374151';
      ctx.beginPath();
      ctx.roundRect(3, -9, 10, 3, 1.5);
      ctx.fill();
    }
    ctx.fillStyle = '#d1d5db';
    ctx.fillRect(-1.5, -15, 3, 6);
  },
  'hat:kabuto'(ctx) {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3, -12);
    ctx.quadraticCurveTo(-8, -22, -16, -24);
    ctx.moveTo(3, -12);
    ctx.quadraticCurveTo(8, -22, 16, -24);
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.arc(0, 1, 13, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-12.4, -4.6, 24.8, 2.4);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-13, -1, 26, 2.6);
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(2.4, -8);
    ctx.lineTo(0, -5);
    ctx.lineTo(-2.4, -8);
    ctx.closePath();
    ctx.fill();
  },
  'hat:wizard'(ctx) {
    ctx.fillStyle = '#6d28d9';
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.quadraticCurveTo(-4, -16, 6, -33);
    ctx.quadraticCurveTo(10, -14, 12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5b21b6';
    ctx.beginPath();
    ctx.roundRect(-18, -3, 36, 6, 3);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-1, -12, 2.4, 0, TAU);
    ctx.arc(5, -22, 1.6, 0, TAU);
    ctx.fill();
  },
  'hat:witch'(ctx, info) {
    ctx.fillStyle = '#1f1b2e';
    ctx.beginPath();
    ctx.ellipse(0, 1, 22, 5, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.quadraticCurveTo(-7, -14, 4, -22);
    ctx.quadraticCurveTo(10 + Math.sin(info.time * 5) * 1.5, -28, 15, -23);
    ctx.quadraticCurveTo(7, -17, 11, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(-10.5, -7, 21, 4);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-2, -7.6, 4.5, 5.2);
    ctx.fillStyle = '#1f1b2e';
    ctx.fillRect(-0.6, -6.4, 1.8, 2.8);
  },
  'hat:jester'(ctx, info) {
    const sway = Math.sin(info.time * 4) * 2;
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.moveTo(-1, 1);
    ctx.lineTo(-13, 1);
    ctx.quadraticCurveTo(-14, -12, -21 + sway, -10);
    ctx.quadraticCurveTo(-8, -15, -1, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.moveTo(1, 1);
    ctx.lineTo(13, 1);
    ctx.quadraticCurveTo(14, -12, 21 + sway, -10);
    ctx.quadraticCurveTo(8, -15, 1, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-5, 1);
    ctx.lineTo(0, -18);
    ctx.lineTo(5, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-13, -2, 26, 3.4);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(-21 + sway, -9, 2.4, 0, TAU);
    ctx.arc(21 + sway, -9, 2.4, 0, TAU);
    ctx.arc(0, -19, 2.4, 0, TAU);
    ctx.fill();
  },
  'hat:santa'(ctx, info) {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-14, 1);
    ctx.quadraticCurveTo(-14, -18, 4, -22);
    ctx.quadraticCurveTo(14, -20, 15, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(-17, -4, 34, 8, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(5 + Math.sin(info.time * 6) * 1.2, -22, 4.2, 0, TAU);
    ctx.fill();
  },
  'hat:unicorn'(ctx, info) {
    ctx.fillStyle = '#f8fafc';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 14, 1);
      ctx.lineTo(side * 12, -9);
      ctx.lineTo(side * 5, -1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(-4.5, 0);
    ctx.lineTo(0, -26);
    ctx.lineTo(4.5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = '#f9a8d4';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-6, -2 - i * 6);
      ctx.lineTo(6, -6 - i * 6);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#fde047';
    ctx.globalAlpha = 0.5 + Math.sin(info.time * 8) * 0.5;
    ctx.beginPath();
    ctx.arc(9, -22, 1.6, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  },
  'hat:icecrown'(ctx, info) {
    const hs = [9, 15, 22, 15, 9];
    ctx.fillStyle = '#7dd3fc';
    for (let i = 0; i < 5; i++) {
      const x = -12 + i * 6;
      ctx.beginPath();
      ctx.moveTo(x - 3.4, 0);
      ctx.lineTo(x, -hs[i]);
      ctx.lineTo(x + 3.4, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.lineTo(0, -22);
    ctx.lineTo(1.4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(-14, -3, 28, 4.5, 2);
    ctx.fill();
    ctx.globalAlpha = 0.5 + Math.sin(info.time * 6) * 0.4;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(6, -14, 1.5, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  },
  'hat:antlers'(ctx) {
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 7, 0);
      ctx.lineTo(side * 10, -13);
      ctx.lineTo(side * 8, -21);
      ctx.moveTo(side * 10, -13);
      ctx.lineTo(side * 16, -18);
      ctx.moveTo(side * 9, -7);
      ctx.lineTo(side * 16, -9);
      ctx.stroke();
    }
  },
  'hat:horns'(ctx) {
    ctx.fillStyle = '#dc2626';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 9, 1);
      ctx.quadraticCurveTo(side * 16, -4, side * 11, -16);
      ctx.quadraticCurveTo(side * 8, -8, side * 3, -1);
      ctx.closePath();
      ctx.fill();
    }
  },
  'hat:flames'(ctx, info) {
    for (let i = -1; i <= 1; i++) {
      const h = 14 + Math.sin(info.time * 9 + i * 1.7) * 4 + (i === 0 ? 6 : 0);
      const x = i * 8;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(x - 5, 1);
      ctx.quadraticCurveTo(x - 6, -h * 0.5, x, -h);
      ctx.quadraticCurveTo(x + 6, -h * 0.5, x + 5, 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(x - 2.5, 1);
      ctx.quadraticCurveTo(x - 3, -h * 0.25, x, -h * 0.55);
      ctx.quadraticCurveTo(x + 3, -h * 0.25, x + 2.5, 1);
      ctx.closePath();
      ctx.fill();
    }
  }
};