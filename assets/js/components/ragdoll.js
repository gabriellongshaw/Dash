import { clamp, rand } from '../core/utils.js';

const STEP = 1 / 240;
const GRAVITY = 1000;
const ITERATIONS = 6;
const BOUNCE = 0.28;
const DRAG = 0.999;
const GRIP = 0.965;
const LIMIT = 2.6;
const REST = 2.6;
const LOW = 24;
const NEAREST = -34;

const JOINTS = {
  head: [0, 40, 0, 10.5],
  sl: [-10.5, 27, 0, 5.5],
  sr: [10.5, 27, 0, 5.5],
  hl: [-5.5, 15, 0, 5],
  hr: [5.5, 15, 0, 5],
  kl: [-5.6, 9, 1.5, 4.2],
  kr: [5.6, 9, 1.5, 4.2],
  fl: [-5.8, 3, 0, 3.2],
  fr: [5.8, 3, 0, 3.2],
  el: [-18, 20, 0, 3],
  er: [18, 20, 0, 3],
  wl: [-17, 13, 1, 3.5],
  wr: [17, 13, 1, 3.5]
};

const BONES = [
  ['sl', 'sr'], ['hl', 'hr'], ['sl', 'hl'], ['sr', 'hr'], ['sl', 'hr'], ['sr', 'hl'],
  ['head', 'sl'], ['head', 'sr'],
  ['hl', 'kl'], ['kl', 'fl'], ['hr', 'kr'], ['kr', 'fr'],
  ['sl', 'el'], ['el', 'wl'], ['sr', 'er'], ['er', 'wr']
];

const NECK = [['head', 'hl'], ['head', 'hr']];

const SPACERS = [
  ['hl', 'fl', 8], ['hr', 'fr', 8], ['sl', 'kl', 13], ['sr', 'kr', 13],
  ['kl', 'kr', 8], ['fl', 'fr', 8], ['sl', 'wl', 8], ['sr', 'wr', 8],
  ['el', 'hl', 10], ['er', 'hr', 10], ['wl', 'hl', 8], ['wr', 'hr', 8],
  ['head', 'wl', 13], ['head', 'wr', 13], ['head', 'kl', 17], ['head', 'kr', 17]
];

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

export class Ragdoll {
  constructor(start, boxes) {
    this.front = start.killer && start.killer.z0 > -20 ? start.killer.z0 : Infinity;
    this.boxes = boxes;
    this.time = 0;
    this.clock = 0;
    this.impact = 0;
    this.points = {};
    const stride = Math.sin(start.phase) * (start.sliding || start.air ? 0 : 1);
    for (const [name, [x, y, z, r]] of Object.entries(JOINTS)) {
      let px = x;
      let py = y;
      let pz = z;
      const side = name.endsWith('l') ? 1 : -1;
      if (name[0] === 'f' || name[0] === 'k') {
        pz += stride * side * (name[0] === 'f' ? 7 : 4);
        py += Math.max(0, stride * side) * 4;
      } else if (name[0] === 'w' || name[0] === 'e') pz -= stride * side * 4;
      if (start.sliding) {
        if (name[0] === 'f') {
          py = 4;
          pz = 14;
        } else if (name[0] === 'k') {
          py = 9;
          pz = 8;
        } else if (py > 15) {
          const up = py - 15;
          pz = -up * 0.82;
          py = 9 + up * 0.57;
        } else py = 8;
      }
      this.points[name] = { name, x: start.x + px, y: start.y + py, z: pz, r, height: py };
    }
    this.bones = BONES.map(([a, b]) => [this.points[a], this.points[b], gap(this.points[a], this.points[b])]);
    this.neck = NECK.map(([a, b]) => [this.points[a], this.points[b], gap(this.points[a], this.points[b])]);
    this.spacers = SPACERS.map(([a, b, d]) => [this.points[a], this.points[b], Math.min(d, gap(this.points[a], this.points[b]))]);
    this.clear(start.killer);
    this.launch(start);
  }

  clear(box) {
    if (!box) return;
    let back = 0;
    for (const p of Object.values(this.points)) {
      if (p.x < box.x0 - p.r || p.x > box.x1 + p.r || p.y < box.y0 - p.r || p.y > box.y1 + p.r) continue;
      if (p.z + p.r > box.z0) back = Math.max(back, p.z + p.r - box.z0);
    }
    back = Math.min(back, 40);
    for (const p of Object.values(this.points)) p.z -= back;
  }

  launch(start) {
    const { killer } = start;
    const pace = clamp(start.speed, 300, 700) / 300;
    const twist = rand(20, 55) * (Math.random() < 0.5 ? -1 : 1);
    for (const p of Object.values(this.points)) {
      const h = clamp(p.height, 0, 44);
      const side = p.name.endsWith('l') ? -1 : p.name.endsWith('r') ? 1 : 0;
      let vx = start.drift + twist * (h / 44) + rand(-14, 14);
      let vy = start.rise + 70 + h * 0.8 + rand(-12, 12);
      let vz;
      if (killer && killer.kind === 'missile') {
        vz = -(55 + h * 1.8);
        vy += 90;
      } else if (killer && killer.y0 >= 20) {
        vz = -(30 + h * 1.6) * pace;
      } else if (killer && killer.y1 > LOW && killer.y1 <= 60) {
        vz = -(20 + h * 1.2) * Math.sqrt(pace);
        vy += h * 3.4;
        vx += twist * (h / 16 - 1);
      } else {
        vz = -(5 + h * 2) * Math.sqrt(pace);
        if (killer && killer.y1 <= LOW) vy += 90;
      }
      vz += twist * side * 0.7;
      if (p.name[0] === 'w' || p.name[0] === 'e') {
        vx += side * rand(30, 110);
        vy += rand(20, 150);
      }
      p.px = p.x - vx * STEP;
      p.py = p.y - vy * STEP;
      p.pz = p.z - vz * STEP;
    }
  }

  get settled() {
    return this.time >= REST;
  }

  update(dt) {
    this.clock += dt;
    while (this.clock >= STEP && !this.settled) {
      this.clock -= STEP;
      this.step();
    }
  }

  step() {
    this.time += STEP;
    const list = Object.values(this.points);
    for (const p of list) {
      let vx = (p.x - p.px) * DRAG;
      let vy = (p.y - p.py) * DRAG - GRAVITY * STEP * STEP;
      let vz = (p.z - p.pz) * DRAG;
      const speed = Math.hypot(vx, vy, vz);
      if (speed > LIMIT) {
        const k = LIMIT / speed;
        vx *= k;
        vy *= k;
        vz *= k;
      }
      p.px = p.x;
      p.py = p.y;
      p.pz = p.z;
      p.x += vx;
      p.y += vy;
      p.z = Math.min(p.z + vz, this.front);
      p.vx = vx;
      p.vy = vy;
      p.vz = vz;
      p.touch = null;
    }
    for (let i = 0; i < ITERATIONS; i++) {
      for (const [a, b, d] of this.bones) this.link(a, b, d, 1);
      for (const [a, b, d] of this.neck) this.link(a, b, d, 0.06);
      for (const [a, b, d] of this.spacers) if (gap(a, b) < d) this.link(a, b, d, 0.5);
      for (const p of list) {
        for (const box of this.boxes) this.collide(p, box);
        this.fence(p);
      }
    }
    for (const p of list) if (p.touch) this.settle(p);
  }

  settle(p) {
    const { axis, side } = p.touch;
    const into = p['v' + axis] * side < 0 ? p['v' + axis] : 0;
    if (axis === 'y' && side > 0) {
      const speed = -into / STEP;
      if (speed > this.impact && /^(head|s|h)/.test(p.name)) this.impact = speed;
    }
    p['p' + axis] = p[axis] + (Math.abs(into) / STEP > 70 ? into * BOUNCE : 0);
    for (const other of ['x', 'y', 'z']) {
      if (other !== axis) p['p' + other] = p[other] - (p[other] - p['p' + other]) * GRIP;
    }
  }

  link(a, b, length, stiffness) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dz = b.z - a.z;
    const d = Math.hypot(dx, dy, dz) || 1;
    const k = ((d - length) / d) * 0.5 * stiffness;
    a.x += dx * k;
    a.y += dy * k;
    a.z += dz * k;
    b.x -= dx * k;
    b.y -= dy * k;
    b.z -= dz * k;
  }

  fence(p) {
    if (p.z < NEAREST) p.z = NEAREST;
    if (p.y >= p.r) return;
    p.y = p.r;
    p.touch = { axis: 'y', side: 1 };
  }

  collide(p, box) {
    const x0 = box.x0 - p.r;
    const x1 = box.x1 + p.r;
    const y0 = box.y0 - p.r;
    const y1 = box.y1 + p.r;
    const z0 = box.z0 - p.r;
    const z1 = box.z1 + p.r;
    if (p.x <= x0 || p.x >= x1 || p.y <= y0 || p.y >= y1 || p.z <= z0 || p.z >= z1) return;
    let face = ['z', z0, -1];
    if (p.pz > z0) {
      if (p.py >= y1 - 0.5) face = ['y', y1, 1];
      else if (box.y0 > 0 && p.py <= y0 + 0.5) face = ['y', y0, -1];
      else if (p.px <= x0 + 0.5) face = ['x', x0, -1];
      else if (p.px >= x1 - 0.5) face = ['x', x1, 1];
      else if (y1 - p.y < p.z - z0) face = ['y', y1, 1];
    }
    const [axis, edge, side] = face;
    p[axis] = edge;
    p.touch = { axis, side };
  }
}