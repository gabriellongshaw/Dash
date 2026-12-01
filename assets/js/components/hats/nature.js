const TAU = Math.PI * 2;

export const natureHats = {
  'hat:sprout'(ctx, info) {
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(0, -8);
    ctx.stroke();
    const sway = Math.sin(info.time * 4) * 0.12;
    ctx.fillStyle = '#4ade80';
    ctx.save();
    ctx.translate(0, -8);
    ctx.rotate(-0.6 + sway);
    ctx.beginPath();
    ctx.ellipse(-6, 0, 7, 3.2, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#22c55e';
    ctx.save();
    ctx.translate(0, -8);
    ctx.rotate(0.6 - sway);
    ctx.beginPath();
    ctx.ellipse(6, 0, 7, 3.2, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  },
  'hat:bow'(ctx) {
    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.quadraticCurveTo(-8, -16, -15, -10);
    ctx.quadraticCurveTo(-13, -2, 0, -6);
    ctx.moveTo(0, -6);
    ctx.quadraticCurveTo(8, -16, 15, -10);
    ctx.quadraticCurveTo(13, -2, 0, -6);
    ctx.fill();
    ctx.fillStyle = '#be185d';
    ctx.beginPath();
    ctx.arc(0, -6, 3, 0, TAU);
    ctx.fill();
  },
  'hat:flower'(ctx, info) {
    const sway = Math.sin(info.time * 3) * 0.06;
    ctx.save();
    ctx.translate(2, -9);
    ctx.rotate(sway);
    ctx.fillStyle = '#f472b6';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 5.5, Math.sin(a) * 5.5, 4.2, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, 0, 3.4, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(-9, -1, 5, 2.4, -0.5, 0, TAU);
    ctx.fill();
  },
  'hat:bunny'(ctx, info) {
    const flop = Math.sin(info.time * 5) * 0.05;
    for (const [x, a] of [[-6, -0.18], [6, 0.18]]) {
      ctx.save();
      ctx.translate(x, 0);
      ctx.rotate(a + flop);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(0, -11, 4.6, 12, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.ellipse(0, -10, 2.4, 8.5, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  },
  'hat:catears'(ctx, info) {
    ctx.fillStyle = info.dark;
    ctx.beginPath();
    ctx.moveTo(-14, 2);
    ctx.lineTo(-11, -13);
    ctx.lineTo(-2, 0);
    ctx.moveTo(14, 2);
    ctx.lineTo(11, -13);
    ctx.lineTo(2, 0);
    ctx.fill();
    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.moveTo(-11, -1);
    ctx.lineTo(-10, -8);
    ctx.lineTo(-5, -1);
    ctx.moveTo(11, -1);
    ctx.lineTo(10, -8);
    ctx.lineTo(5, -1);
    ctx.fill();
  },
  'hat:antennae'(ctx, info) {
    ctx.strokeStyle = info.dark;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      const bob = Math.sin(info.time * 6 + side) * 2;
      const tx = side * 11 + bob;
      ctx.beginPath();
      ctx.moveTo(side * 5, 0);
      ctx.quadraticCurveTo(side * 6, -10, tx, -17);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(tx, -18, 3.2, 0, TAU);
      ctx.fill();
    }
  },
  'hat:bee'(ctx, info) {
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4, -1);
    ctx.quadraticCurveTo(-8, -14, -10, -19);
    ctx.moveTo(4, -1);
    ctx.quadraticCurveTo(8, -14, 10, -19);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(-10, -20, 2.6, 0, TAU);
    ctx.arc(10, -20, 2.6, 0, TAU);
    ctx.fill();
    const flap = Math.sin(info.time * 30) * 0.25;
    ctx.fillStyle = 'rgba(224,242,254,0.85)';
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(s * 9, -3);
      ctx.rotate(s * (0.6 + flap));
      ctx.beginPath();
      ctx.ellipse(0, -5, 3.2, 6.4, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.roundRect(-14, -4, 28, 5.4, 2.7);
    ctx.fill();
    ctx.fillStyle = '#111827';
    for (let i = -2; i <= 2; i++) ctx.fillRect(i * 5.4 - 1.2, -4, 2.4, 5.4);
  },
  'hat:fish'(ctx, info) {
    const flap = Math.sin(info.time * 8) * 2;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(0, -8, 12, 6.8, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9, -8);
    ctx.lineTo(-18, -14 + flap);
    ctx.lineTo(-18, -2 - flap);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.moveTo(-3, -14);
    ctx.quadraticCurveTo(0, -21, 5, -14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.ellipse(1, -5, 8, 2.6, 0, 0, TAU);
    ctx.fill();
    if (!info.back) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(7, -9.6, 2.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(7.6, -9.6, 1.2, 0, TAU);
      ctx.fill();
    }
  },
  'hat:crab'(ctx, info) {
    const snap = Math.sin(info.time * 7) * 0.18;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(0, -5, 12.5, 6.2, 0, 0, TAU);
    ctx.fill();
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(s * 11, -8);
      ctx.rotate(s * (-0.5 + snap));
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, -6, 4.6, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(s * 2.4, -12);
      ctx.lineTo(s * -1, -10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-3, -9);
    ctx.lineTo(-4, -15);
    ctx.moveTo(3, -9);
    ctx.lineTo(4, -15);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4, -16, 2.2, 0, TAU);
    ctx.arc(4, -16, 2.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(-4, -16, 1, 0, TAU);
    ctx.arc(4, -16, 1, 0, TAU);
    ctx.fill();
  },
  'hat:leaf'(ctx, info) {
    const sway = Math.sin(info.time * 3) * 0.08;
    const leaf = (rot, s, col) => {
      ctx.save();
      ctx.translate(0, 1);
      ctx.rotate(rot + sway);
      ctx.scale(s, s);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-13, -11, 0, -26);
      ctx.quadraticCurveTo(13, -11, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(21,128,61,0.8)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.lineTo(0, -23);
      ctx.stroke();
      ctx.restore();
    };
    leaf(-0.7, 0.7, '#4ade80');
    leaf(0.7, 0.7, '#4ade80');
    leaf(0, 0.95, '#22c55e');
  },
  'hat:feather'(ctx, info) {
    const sway = Math.sin(info.time * 3) * 0.08;
    const cols = ['#ef4444', '#facc15', '#3b82f6'];
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(8, -2);
      ctx.rotate(-0.25 + i * 0.38 + sway);
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.ellipse(0, -10, 2.8, 10, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.lineTo(0, -19);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.roundRect(-14, -3, 28, 4.4, 2.2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    for (let i = -2; i <= 2; i++) ctx.fillRect(i * 5.4 - 1, -2, 2, 2);
  },
  'hat:wings'(ctx, info) {
    const flap = Math.sin(info.time * 6) * 0.1;
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.scale(s, 1);
      ctx.rotate(-flap);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.quadraticCurveTo(22, -2, 26, -17);
      ctx.quadraticCurveTo(20, -14, 18, -15);
      ctx.quadraticCurveTo(18, -9, 12, -10);
      ctx.quadraticCurveTo(14, -5, 9, -6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.quadraticCurveTo(17, -2, 20, -10);
      ctx.quadraticCurveTo(14, -7, 9, -6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.roundRect(-10, -2, 20, 3, 1.5);
    ctx.fill();
  },
  'hat:cactus'(ctx) {
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.roundRect(-4, -23, 8, 20, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-11, -16, 3.6, 10, 1.8);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-11, -8.4, 8, 3.6, 1.8);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(7.4, -19, 3.6, 10, 1.8);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(3, -11.4, 8, 3.6, 1.8);
    ctx.fill();
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(0, -24, 3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#c2410c';
    ctx.beginPath();
    ctx.moveTo(-9, -4);
    ctx.lineTo(9, -4);
    ctx.lineTo(7, 2);
    ctx.lineTo(-7, 2);
    ctx.closePath();
    ctx.fill();
  },
  'hat:duckie'(ctx, info) {
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(0, -7, 11.5, 7.5, 0, 0, TAU);
    ctx.fill();
    const hx = info.back ? 0 : 5;
    ctx.beginPath();
    ctx.arc(hx, -14, 5.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(-2, -6, 5, 3.4, 0, 0, TAU);
    ctx.fill();
    if (!info.back) {
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.ellipse(10.6, -13.4, 3.2, 1.8, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(6.6, -15.2, 1, 0, TAU);
      ctx.fill();
    }
  }
};