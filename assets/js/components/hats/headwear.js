const TAU = Math.PI * 2;

export const headwearHats = {
  'hat:beanie'(ctx) {
    ctx.fillStyle = '#8b5cf6';
    ctx.beginPath();
    ctx.moveTo(-15, 1);
    ctx.quadraticCurveTo(-15, -18, 0, -18);
    ctx.quadraticCurveTo(15, -18, 15, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c4b5fd';
    ctx.beginPath();
    ctx.roundRect(-16, -4, 32, 7, 3.5);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -20, 4, 0, TAU);
    ctx.fill();
  },
  'hat:cap'(ctx, info) {
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.moveTo(-14, 1);
    ctx.quadraticCurveTo(-14, -15, 0, -15);
    ctx.quadraticCurveTo(14, -15, 14, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    if (info.back) ctx.roundRect(-7, -3, 14, 4, 2);
    else ctx.roundRect(4, -4, 19, 5, 2.5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -8, 2.5, 0, TAU);
    ctx.fill();
  },
  'hat:tophat'(ctx) {
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.roundRect(-10, -25, 20, 26, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-17, -3, 34, 5, 2.5);
    ctx.fill();
    ctx.fillStyle = '#10b981';
    ctx.fillRect(-10, -9, 20, 5);
  },
  'hat:bowler'(ctx) {
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.arc(0, 1, 12.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-12.2, -4, 24.4, 3);
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.ellipse(0, 1, 17, 3.2, 0, 0, TAU);
    ctx.fill();
  },
  'hat:fedora'(ctx) {
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(-10, -15, 20, 17, [7, 7, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.ellipse(0, 1, 20, 4.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-10, -6, 20, 4);
    ctx.fillStyle = '#5b2c0a';
    ctx.beginPath();
    ctx.roundRect(-3, -17, 6, 5, 2.5);
    ctx.fill();
  },
  'hat:beret'(ctx) {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(-1, -4, 17, 8, -0.12, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.roundRect(-14, -1, 28, 4, 2);
    ctx.fill();
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.arc(-1, -12, 1.8, 0, TAU);
    ctx.fill();
  },
  'hat:bucket'(ctx) {
    ctx.fillStyle = '#a3a380';
    ctx.beginPath();
    ctx.moveTo(-11, -14);
    ctx.lineTo(11, -14);
    ctx.lineTo(14, 0);
    ctx.lineTo(-14, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8b8b66';
    ctx.beginPath();
    ctx.ellipse(0, 1, 21, 4.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#d6d3a8';
    ctx.fillRect(-12.5, -5, 25, 3);
  },
  'hat:headband'(ctx, info) {
    const sw = Math.sin(info.time * 9) * 2.5;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(-15, -5, 30, 6, 3);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(info.back ? 0 : 5, -2, 2.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -2);
    ctx.quadraticCurveTo(-22, 0 + sw, -27, 5 + sw * 1.5);
    ctx.moveTo(-14, -2);
    ctx.quadraticCurveTo(-21, -5 + sw, -26, -1 + sw * 1.5);
    ctx.stroke();
  },
  'hat:visor'(ctx, info) {
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.roundRect(-15, -5, 30, 5.5, 2.7);
    ctx.fill();
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.roundRect(-15, -1.4, 30, 2, 1);
    ctx.fill();
    if (!info.back) {
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.roundRect(2, -3, 21, 4.4, 2.2);
      ctx.fill();
    }
  },
  'hat:sunhat'(ctx) {
    ctx.fillStyle = '#fcd34d';
    ctx.beginPath();
    ctx.ellipse(0, 0, 23, 5.4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, 0, 11.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-11.5, -5, 23, 3.2);
    ctx.fillStyle = '#f87171';
    ctx.beginPath();
    ctx.arc(8, -4, 2.2, 0, TAU);
    ctx.fill();
  },
  'hat:sombrero'(ctx) {
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.ellipse(0, 1, 25, 5.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.roundRect(-8, -17, 16, 18, [8, 8, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-8, -6, 16, 3.5);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-4, -4.2, 1, 0, TAU);
    ctx.arc(0, -4.2, 1, 0, TAU);
    ctx.arc(4, -4.2, 1, 0, TAU);
    ctx.fill();
  },
  'hat:cowboy'(ctx) {
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.roundRect(-9, -15, 18, 16, [6, 6, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(-20, -6);
    ctx.quadraticCurveTo(-14, 5, 0, 3);
    ctx.quadraticCurveTo(14, 5, 20, -6);
    ctx.quadraticCurveTo(14, -1, 0, -1);
    ctx.quadraticCurveTo(-14, -1, -20, -6);
    ctx.fill();
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-9, -6, 18, 3);
  },
  'hat:fez'(ctx, info) {
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.moveTo(-11, 1);
    ctx.lineTo(-8, -15);
    ctx.lineTo(8, -15);
    ctx.lineTo(11, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(0, -15, 8, 2.2, 0, 0, TAU);
    ctx.fill();
    const sway = Math.sin(info.time * 5) * 1.5;
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(5, -15);
    ctx.quadraticCurveTo(12 + sway, -13, 11 + sway, -6);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(11 + sway, -5, 2, 0, TAU);
    ctx.fill();
  },
  'hat:turban'(ctx) {
    ctx.fillStyle = '#f5f0e1';
    ctx.beginPath();
    ctx.ellipse(0, -7, 15, 9, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#d6cfb8';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, -7 + i * 2.4 - 2, 13 - i * 0.8, 5.5, -0.18 + i * 0.12, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
    }
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, -8, 3.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -8, 2.2, 0, TAU);
    ctx.fill();
  },
  'hat:sailor'(ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(-13, -9, 26, 10, 4);
    ctx.fill();
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(-13, -2, 26, 3.4);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(-16, 0, 32, 3.4, 1.7);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -10, 2.6, 0, TAU);
    ctx.fill();
  },
  'hat:bandana'(ctx, info) {
    const sway = Math.sin(info.time * 6) * 1.6;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, 1, 14, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(-14, -3.4, 28, 4.6);
    ctx.fillStyle = '#ffffff';
    for (const [x, y] of [[-7, -8], [0, -10], [7, -8], [-3, -5], [4, -5]]) {
      ctx.beginPath();
      ctx.arc(x, y, 1.1, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-13, -1);
    ctx.lineTo(-22, 3 + sway);
    ctx.lineTo(-20, -4);
    ctx.closePath();
    ctx.moveTo(-13, -1);
    ctx.lineTo(-21, -8 - sway);
    ctx.lineTo(-17, -2);
    ctx.closePath();
    ctx.fill();
  },
  'hat:hardhat'(ctx) {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 1, 14, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.roundRect(-18, -2, 36, 4.5, 2.2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.roundRect(-3.5, -16, 7, 15, 2);
    ctx.fill();
  },
  'hat:cone'(ctx) {
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(-10, 1);
    ctx.lineTo(0, -25);
    ctx.lineTo(10, 1);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-12, -17, 24, 4.5);
    ctx.fillRect(-12, -8, 24, 4.5);
    ctx.restore();
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.roundRect(-13, -1, 26, 3.6, 1.8);
    ctx.fill();
  },
  'hat:graduate'(ctx) {
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.roundRect(-9, -7, 18, 9, 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(-19, -8);
    ctx.lineTo(0, -15);
    ctx.lineTo(19, -8);
    ctx.lineTo(0, -1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(15, -8);
    ctx.lineTo(15, 0);
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(15, 1, 2, 0, TAU);
    ctx.fill();
  },
  'hat:chef'(ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#d1d5db';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-8, -10, 7, 0, TAU);
    ctx.arc(0, -14, 8, 0, TAU);
    ctx.arc(8, -10, 7, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-12, -6, 24, 9, 2);
    ctx.fill();
    ctx.stroke();
  },
  'hat:sheriff'(ctx) {
    ctx.fillStyle = '#ca8a04';
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#d4a017';
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.quadraticCurveTo(-12, -16, -3, -14);
    ctx.quadraticCurveTo(0, -11, 3, -14);
    ctx.quadraticCurveTo(12, -16, 11, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(-11.4, -4, 22.8, 2.6);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 2 : 4.4;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(Math.cos(a) * r, -9 + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  },
  'hat:racer'(ctx, info) {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, 2, 14.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-2.6, -12.4, 5.2, 12.4);
    if (!info.back) {
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.roundRect(3, -9, 12, 7, 3);
      ctx.fill();
      ctx.fillStyle = 'rgba(148,163,184,0.6)';
      ctx.fillRect(5, -7.6, 4, 1.4);
    } else {
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(-14.5, -1, 29, 3);
    }
  },
  'hat:mohawk'(ctx, info) {
    const cols = ['#f43f5e', '#f97316', '#facc15', '#22c55e', '#38bdf8'];
    for (let i = 0; i < 5; i++) {
      const x = info.back ? 0 : -9 + i * 4.5;
      const hgt = 11 + Math.sin(i * 1.7) * 3 + (i === 2 ? 5 : 0);
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.moveTo(x - 3.2, 1);
      ctx.lineTo(x + Math.sin(info.time * 6 + i) * 1.2, -hgt);
      ctx.lineTo(x + 3.2, 1);
      ctx.closePath();
      ctx.fill();
      if (info.back) break;
    }
  },
  'hat:party'(ctx) {
    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.moveTo(-10, 1);
    ctx.lineTo(0, -26);
    ctx.lineTo(10, 1);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#fde047';
    for (let i = -2; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-14, -6 + i * 9);
      ctx.lineTo(14, -16 + i * 9);
      ctx.lineTo(14, -12 + i * 9);
      ctx.lineTo(-14, -2 + i * 9);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, -27, 3.4, 0, TAU);
    ctx.fill();
  }
};