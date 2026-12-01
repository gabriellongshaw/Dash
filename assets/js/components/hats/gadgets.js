const TAU = Math.PI * 2;

export const gadgetsHats = {
  'hat:headphones'(ctx, info) {
    const p = Math.min(1, Math.max(0, info.pose || 0));
    const mix = (a, b) => a + (b - a) * p;
    const ear = mix(12, 10);
    const cx = mix(0, -1);
    const rx = mix(16, 3);
    const ry = mix(16, ear + 3);
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(cx, ear, rx, ry, 0, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    const cupW = mix(7, 8);
    const cupH = mix(14, 14);
    ctx.roundRect(cx - rx - cupW / 2, ear - cupH / 2, cupW, cupH, 3.5);
    if (p < 0.98) ctx.roundRect(cx + rx - cupW / 2, ear - cupH / 2, cupW, cupH, 3.5);
    ctx.fill();
  },
  'hat:propeller'(ctx, info) {
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(0, 1, 13, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.arc(0, 1, 13, Math.PI * 1.34, Math.PI * 1.66);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6b7280';
    ctx.fillRect(-1, -17, 2, 5);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(0, -18, 1 + Math.abs(Math.cos(info.time * 22)) * 13, 2.2, 0, 0, TAU);
    ctx.fill();
  },
  'hat:ufo'(ctx, info) {
    ctx.fillStyle = '#a5f3fc';
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(0, -4, 8, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.ellipse(0, -3, 19, 5.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.ellipse(0, -1.5, 15, 3, 0, 0, Math.PI);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = Math.floor(info.time * 6 + i) % 2 ? '#fde047' : '#f472b6';
      ctx.beginPath();
      ctx.arc(-11 + i * 7.3, -3, 1.4, 0, TAU);
      ctx.fill();
    }
  },
  'hat:rocket'(ctx) {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.lineTo(-13, 2);
    ctx.lineTo(-6, 1);
    ctx.closePath();
    ctx.moveTo(6, -4);
    ctx.lineTo(13, 2);
    ctx.lineTo(6, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(-6.5, 1);
    ctx.lineTo(-6.5, -13);
    ctx.quadraticCurveTo(0, -32, 6.5, -13);
    ctx.lineTo(6.5, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(-5, -17);
    ctx.quadraticCurveTo(0, -30, 5, -17);
    ctx.quadraticCurveTo(0, -19, -5, -17);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, -10, 2.8, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.stroke();
  },
  'hat:rainbow'(ctx) {
    const cols = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#8b5cf6'];
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'butt';
    cols.forEach((c, i) => {
      ctx.strokeStyle = c;
      ctx.beginPath();
      ctx.arc(0, 2, 20 - i * 2.5, Math.PI, 0);
      ctx.stroke();
    });
  },
  'hat:cloud'(ctx, info) {
    const bob = Math.sin(info.time * 3) * 1.2;
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(-8, -8 + bob, 6.5, 0, TAU);
    ctx.arc(0, -13 + bob, 8, 0, TAU);
    ctx.arc(8, -8 + bob, 6.5, 0, TAU);
    ctx.roundRect(-14, -8 + bob, 28, 7, 3.5);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.roundRect(-14, -3 + bob, 28, 2.5, 1.2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#38bdf8';
    for (let i = 0; i < 3; i++) {
      const t = (info.time * 1.6 + i / 3) % 1;
      ctx.globalAlpha = 1 - t;
      ctx.beginPath();
      ctx.ellipse(-7 + i * 7, -1 + t * 12, 1.2, 2.2, 0, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  'hat:disco'(ctx, info) {
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(0, -27);
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -12, 10.5, 0, TAU);
    ctx.clip();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-11, -23, 22, 22);
    const cols = ['#38bdf8', '#f472b6', '#facc15', '#a78bfa', '#ffffff'];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const k = Math.floor(info.time * 6 + r * 2 + c * 3) % 5;
        ctx.fillStyle = cols[(k + 5) % 5];
        ctx.globalAlpha = 0.55;
        ctx.fillRect(-10 + c * 4.2, -22 + r * 4.2, 3.4, 3.4);
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.arc(-4, -16, 2.2, 0, TAU);
    ctx.fill();
  }
};