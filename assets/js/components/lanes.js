import { clamp, pick, rand, randInt } from '../core/utils.js';
import { BASE_SPEED, BODY_LIFT, doubleJumpArc, jumpHeight, jumpReach, jumpTime, tempoAt } from './runner.js';
import { spacingOf, tierOf } from './obstacles.js';

export const LANE_W = 82;
export const SPAWN_Z = 1500;

const HALF = LANE_W * 0.46;
const TRAIN_HALF = LANE_W * 0.4;
const CRATE_D = 34;
const BARRIER_D = 28;
const WALL_D = 26;
const WALL_H = 124;
const SPIKE_H = 18;
const SPIKE_D = 30;
const GATE_D = 28;
const TRAIN_H = 128;
const RAMP_D = 170;
const COIN_GAP = 34;
const ARC_COINS = 7;
const WALL_COINS = 9;
const COIN_UP = 24;
const COIN_CHANCE = 0.4;
const GUIDE_CHANCE = 0.3;
const GATE_CLEARANCE = 36;
const GATE_TOP = 150;
const DRONE_D = 36;
const DRONE_H = 18;
const DRONE_LIFT = 34;
const DRONE_HIGH = 92;
const ROLLER_EXTRA = 130;
const SAW_EXTRA_BASE = 30;
const SAW_EXTRA_RATE = 0.28;
const SAW_BASE_SPEED = 300;
const SEEN = 0.3;
const SPACE = 24;
const MAX_PUSH = 1000;
const RETRY_DISTANCE = 60;
const SAW_SPIN = 11;
const PACE_RATE = 0.5;
const DENSITY = 0.6;
const MISSILE_D = 46;
const MISSILE_EXTRA = 320;
const MISSILE_WARN = 0.75;

const ROLLER_R = 17;
const rollRate = surface => Math.min(7, surface / ROLLER_R);
const lane = () => randInt(-1, 1);
const pace = speed => BASE_SPEED + Math.max(0, speed - BASE_SPEED) * PACE_RATE;
const arrival = (z, speed, extra = 0) => z / (speed + extra);
const atTime = (t, speed, extra = 0) => t * (speed + extra);
const sawExtra = speed => SAW_EXTRA_BASE + Math.max(0, speed - SAW_BASE_SPEED) * SAW_EXTRA_RATE;

function piece(kind, a, b, y0, y1, d, extra = {}) {
  const half = extra.half || HALF;
  return { kind, a, b, x0: a * LANE_W - half, x1: b * LANE_W + half, y0, y1, d, z: 0, passed: false, main: true, closing: 0, ...extra };
}

const crateOf = (a, b, d, h) => piece('crate', a, b, 0, h, d);

const builders = {
  crate(s, z, speed) {
    const a = lane();
    s.add(crateOf(a, a, CRATE_D, pick([34, 44])), z);
    s.jumpCoins(a, z + CRATE_D / 2);
    return CRATE_D;
  },
  pair(s, z) {
    const open = lane();
    const h = pick([34, 44]);
    let first = true;
    for (let a = -1; a <= 1; a++) {
      if (a === open) continue;
      s.add(crateOf(a, a, CRATE_D, h), z, first);
      first = false;
    }
    s.coinLine(open, z, 5);
    return CRATE_D;
  },
  barrier(s, z, speed) {
    s.add(crateOf(-1, 1, BARRIER_D, pick([34, 44])), z);
    s.jumpCoins(0, z + BARRIER_D / 2);
    return BARRIER_D;
  },
  double(s, z, speed) {
    const a = lane();
    s.add(piece('wall', a, a, 0, WALL_H, WALL_D), z);
    s.ladderCoins(a, z + WALL_D / 2);
    return WALL_D;
  },
  wall(s, z, speed) {
    const open = lane();
    let first = true;
    let ladder = null;
    for (let a = -1; a <= 1; a++) {
      if (a === open) continue;
      s.add(piece('wall', a, a, 0, WALL_H, WALL_D), z, first);
      if (first) ladder = a;
      first = false;
    }
    s.ladderCoins(ladder, z + WALL_D / 2);
    return WALL_D;
  },
  spikes(s, z, speed) {
    const a = lane();
    s.add(piece('spikes', a, a, 0, SPIKE_H, SPIKE_D), z);
    s.jumpCoins(a, z + SPIKE_D / 2);
    return SPIKE_D;
  },
  wideSpikes(s, z, speed) {
    s.add(piece('spikes', -1, 1, 0, SPIKE_H, SPIKE_D), z);
    s.jumpCoins(0, z + SPIKE_D / 2);
    return SPIKE_D;
  },
  gate(s, z) {
    const full = Math.random() < 0.5;
    const a = full ? -1 : lane();
    s.add(piece('gate', a, full ? 1 : a, GATE_CLEARANCE, GATE_TOP, GATE_D), z);
    return GATE_D;
  },
  drone(s, z) {
    const a = lane();
    s.add(drone(a, false), z);
    s.coinLine(a, z + DRONE_D, 3);
    return DRONE_D;
  },
  bobDrone(s, z) {
    s.add(drone(lane(), true), z);
    return DRONE_D;
  },
  combo(s, z, speed) {
    const gap = pace(speed) * 0.9 + 80;
    s.add(crateOf(-1, 1, BARRIER_D, pick([34, 44])), z);
    s.add(piece('gate', -1, 1, GATE_CLEARANCE, GATE_TOP, GATE_D), z + BARRIER_D + gap);
    s.jumpCoins(0, z + BARRIER_D / 2);
    return BARRIER_D + gap + GATE_D;
  },
  wallGate(s, z, speed) {
    const gap = pace(speed) * 1.05 + 90;
    builders.wall(s, z, speed);
    s.add(piece('gate', -1, 1, GATE_CLEARANCE, GATE_TOP, GATE_D), z + WALL_D + gap);
    return WALL_D + gap + GATE_D;
  },
  triple(s, z, speed) {
    const a = lane();
    const d = randInt(28, 32);
    const h = pick([30, 36]);
    const gap = pace(speed) * 0.62 + 50;
    for (let i = 0; i < 3; i++) s.add(crateOf(a, a, d, h), z + i * (d + gap));
    return d * 3 + gap * 2;
  },
  roller(s, z) {
    const a = lane();
    s.add(piece('roller', a, a, 0, 34, 34, { half: 18, closing: ROLLER_EXTRA, spin: 0, tick(dt, speed) { this.spin += dt * rollRate(speed + ROLLER_EXTRA); } }), z);
    return 34;
  },
  saw(s, z, speed) {
    s.add(saw(lane(), speed), z);
    return 34;
  },
  sawPair(s, z, speed) {
    const open = lane();
    let first = true;
    for (let a = -1; a <= 1; a++) {
      if (a === open) continue;
      s.add(saw(a, speed), z, first);
      first = false;
    }
    return 34;
  },
  missile(s, z, speed) {
    const offset = (speed + MISSILE_EXTRA) * MISSILE_WARN;
    s.add(missile(lane()), z + offset);
    return offset + MISSILE_D;
  },
  field(s, z, speed) {
    const span = randInt(60, 100);
    s.add(piece('field', -1, 1, 0, 22, span), z);
    s.jumpCoins(0, z + span / 2);
    return span;
  },
  crateDrone(s, z, speed) {
    const a = lane();
    const gap = pace(speed) * 0.9 + 80;
    s.add(crateOf(a, a, CRATE_D, pick([34, 44])), z);
    s.add(drone(a, false), z + CRATE_D + gap);
    s.jumpCoins(a, z + CRATE_D / 2);
    return CRATE_D + gap + DRONE_D;
  },
  droneCrate(s, z, speed) {
    const a = lane();
    const gap = pace(speed) * 0.9 + 80;
    s.add(drone(a, false), z);
    s.add(crateOf(a, a, CRATE_D, pick([34, 44])), z + DRONE_D + gap);
    return DRONE_D + gap + CRATE_D;
  },
  spikeDrone(s, z, speed) {
    const a = lane();
    const gap = pace(speed) * 0.9 + 80;
    s.add(piece('spikes', a, a, 0, SPIKE_H, SPIKE_D), z);
    s.add(drone(a, false), z + SPIKE_D + gap);
    s.jumpCoins(a, z + SPIKE_D / 2);
    return SPIKE_D + gap + DRONE_D;
  },
  wallDrone(s, z, speed) {
    const gap = pace(speed) * 1.05 + 90;
    builders.wall(s, z, speed);
    s.add(drone(lane(), Math.random() < 0.5), z + WALL_D + gap);
    return WALL_D + gap + DRONE_D;
  },
  fieldGate(s, z) {
    const span = randInt(60, 90);
    const gap = 300 + span;
    s.add(piece('field', -1, 1, 0, 22, span), z);
    s.add(piece('gate', -1, 1, GATE_CLEARANCE, GATE_TOP, GATE_D), z + span + gap);
    return span + gap + GATE_D;
  },
  fieldDrone(s, z) {
    const span = randInt(60, 90);
    const gap = 300 + span;
    s.add(piece('field', -1, 1, 0, 22, span), z);
    s.add(drone(lane(), false), z + span + gap);
    return span + gap + DRONE_D;
  },
  sawGate(s, z, speed) {
    const extra = sawExtra(speed);
    const gz = atTime(arrival(z, speed, extra) + 0.95, speed);
    s.add(saw(lane(), speed), z);
    s.add(piece('gate', -1, 1, GATE_CLEARANCE, GATE_TOP, GATE_D), gz);
    return gz - z + GATE_D;
  },
  missileCrate(s, z, speed) {
    const a = lane();
    const mz = atTime(arrival(z, speed) + 0.95, speed, MISSILE_EXTRA);
    s.add(crateOf(a, a, CRATE_D, pick([34, 44])), z);
    s.add(missile(lane()), mz);
    s.jumpCoins(a, z + CRATE_D / 2);
    return mz - z + MISSILE_D;
  },
  missileSpikes(s, z, speed) {
    const a = lane();
    const mz = atTime(arrival(z, speed) + 0.95, speed, MISSILE_EXTRA);
    s.add(piece('spikes', a, a, 0, SPIKE_H, SPIKE_D), z);
    s.add(missile(lane()), mz);
    s.jumpCoins(a, z + SPIKE_D / 2);
    return mz - z + MISSILE_D;
  },
  gauntlet(s, z, speed) {
    const gap = pace(speed) * 0.85 + 70;
    const parts = ['crate', 'spikes', 'drone', 'gate', 'pair', 'barrier'];
    let at = z;
    for (let i = 0; i < 3; i++) at += builders[pick(parts)](s, at, speed) + gap;
    return at - z - gap;
  },
  marathon(s, z, speed) {
    const gap = pace(speed) * 0.72 + 60;
    const parts = ['crate', 'spikes', 'drone', 'gate', 'pair', 'barrier', 'field'];
    const count = randInt(4, 5);
    let at = z;
    for (let i = 0; i < count; i++) at += builders[pick(parts)](s, at, speed) + gap;
    return at - z - gap;
  },
  coins(s, z) {
    const count = randInt(8, 14);
    const a = lane();
    s.coinLine(a, z, count);
    return count * COIN_GAP;
  },
  snake(s, z) {
    const count = randInt(12, 18);
    let a = lane();
    let at = 0;
    for (let i = 0; i < count; i++) {
      s.coin(a, z + at, COIN_UP);
      at += COIN_GAP;
      if (i % 5 === 4 && i < count - 1) {
        const next = a === 0 ? pick([-1, 1]) : 0;
        for (let j = 1; j <= 2; j++) {
          s.coin(a + ((next - a) * j) / 3, z + at, COIN_UP);
          at += COIN_GAP;
        }
        a = next;
      }
    }
    return at;
  },
  parked(s, z) {
    const a = pick([-1, 1]);
    const d = randInt(260, 380);
    s.add(piece('train', a, a, 0, TRAIN_H, d, { half: TRAIN_HALF }), z);
    const open = pick([0, -a]);
    for (let i = 0; i < Math.floor(d / COIN_GAP); i++) s.coin(open, z + i * COIN_GAP, COIN_UP);
    return d;
  },
  train(s, z) {
    const a = lane();
    const d = randInt(240, 420);
    const closing = Math.random() < 0.4 ? 110 : 0;
    s.add(piece('train', a, a, 0, TRAIN_H, d, { half: TRAIN_HALF, closing }), z);
    if (!closing) for (let i = 1; i < Math.floor(d / COIN_GAP); i++) s.coin(a, z + i * COIN_GAP, TRAIN_H + COIN_UP);
    return d;
  },
  ramp(s, z) {
    const a = lane();
    const d = randInt(300, 460);
    s.add(piece('ramp', a, a, 0, TRAIN_H, RAMP_D, { half: TRAIN_HALF }), z);
    s.add(piece('train', a, a, 0, TRAIN_H, d, { half: TRAIN_HALF }), z + RAMP_D, false);
    for (let i = 1; i < Math.floor(d / COIN_GAP); i++) s.coin(a, z + RAMP_D + i * COIN_GAP, TRAIN_H + COIN_UP);
    return RAMP_D + d;
  },
  trainPair(s, z) {
    const open = lane();
    const d = randInt(240, 380);
    let first = true;
    const roof = pick([-1, 0, 1].filter(a => a !== open));
    for (let i = 1; i < Math.floor(d / COIN_GAP); i++) s.coin(roof, z + i * COIN_GAP, TRAIN_H + COIN_UP);
    for (let a = -1; a <= 1; a++) {
      if (a === open) continue;
      s.add(piece('train', a, a, 0, TRAIN_H, d, { half: TRAIN_HALF }), z, first);
      first = false;
    }
    s.coinLine(open, z, Math.floor(d / COIN_GAP));
    return d;
  }
};

function drone(a, bob) {
  return piece('drone', a, a, DRONE_LIFT, DRONE_LIFT + DRONE_H, DRONE_D, {
    half: bob ? 22 : undefined,
    bob,
    t: rand(0, 6),
    tick(dt) {
      this.t += dt;
      if (!this.bob) return;
      this.y0 = DRONE_LIFT + ((Math.sin(this.t * 3) + 1) / 2) * (DRONE_HIGH - DRONE_LIFT);
      this.y1 = this.y0 + DRONE_H;
    }
  });
}

function saw(a, speed) {
  const extra = sawExtra(speed);
  return piece('saw', a, a, 0, 38, 34, {
    half: 22,
    closing: extra,
    spin: rand(0, 6),
    tick(dt) {
      this.spin += dt * SAW_SPIN;
    }
  });
}

function missile(a) {
  const low = Math.random() < 0.5;
  const y0 = low ? 8 : 26;
  return piece('missile', a, a, y0, y0 + 16, MISSILE_D, { half: 12, closing: MISSILE_EXTRA });
}

const POOLS = [
  ['crate', 'crate', 'crate', 'pair', 'spikes', 'spikes', 'gate', 'gate', 'wall', 'drone', 'barrier', 'coins', 'snake', 'train', 'train', 'ramp', 'ramp'],
  ['crate', 'crate', 'pair', 'pair', 'spikes', 'spikes', 'gate', 'gate', 'gate', 'wall', 'wall', 'drone', 'drone', 'combo', 'droneCrate', 'barrier', 'coins', 'train', 'ramp', 'snake'],
  ['crate', 'pair', 'spikes', 'gate', 'gate', 'wall', 'wall', 'double', 'drone', 'bobDrone', 'combo', 'combo', 'wallGate', 'wallGate', 'droneCrate', 'crateDrone', 'triple', 'roller', 'saw', 'saw', 'coins', 'train', 'trainPair', 'ramp', 'ramp', 'snake'],
  ['pair', 'spikes', 'wideSpikes', 'gate', 'gate', 'wall', 'wall', 'double', 'bobDrone', 'bobDrone', 'combo', 'wallGate', 'wallGate', 'droneCrate', 'crateDrone', 'wallDrone', 'spikeDrone', 'triple', 'triple', 'roller', 'roller', 'saw', 'saw', 'missile', 'missile', 'field', 'coins', 'train', 'trainPair', 'ramp', 'ramp', 'snake'],
  ['wideSpikes', 'wideSpikes', 'gate', 'wall', 'bobDrone', 'bobDrone', 'wallGate', 'wallGate', 'crateDrone', 'wallDrone', 'wallDrone', 'spikeDrone', 'triple', 'triple', 'roller', 'roller', 'gauntlet', 'gauntlet', 'gauntlet', 'saw', 'missile', 'missile', 'field', 'sawPair', 'fieldGate', 'train', 'trainPair', 'ramp', 'ramp'],
  ['wideSpikes', 'bobDrone', 'bobDrone', 'wallGate', 'wallGate', 'crateDrone', 'wallDrone', 'spikeDrone', 'triple', 'roller', 'gauntlet', 'gauntlet', 'missile', 'missile', 'field', 'sawPair', 'sawGate', 'fieldGate', 'fieldDrone', 'missileCrate', 'missileSpikes', 'train', 'trainPair', 'ramp', 'ramp'],
  ['wideSpikes', 'bobDrone', 'wallGate', 'wallDrone', 'spikeDrone', 'triple', 'gauntlet', 'gauntlet', 'marathon', 'marathon', 'missile', 'sawPair', 'sawGate', 'fieldGate', 'fieldDrone', 'missileCrate', 'missileSpikes', 'train', 'trainPair', 'ramp', 'ramp'],
  ['wallDrone', 'spikeDrone', 'triple', 'gauntlet', 'marathon', 'marathon', 'marathon', 'sawPair', 'sawGate', 'fieldGate', 'fieldDrone', 'missileCrate', 'missileSpikes', 'train', 'trainPair', 'ramp', 'ramp']
];

const OPENING = ['parked', 'crate', 'parked', 'gate', 'parked', 'spikes', 'parked', 'pair', 'parked'];

export class LaneSpawner {
  constructor() {
    this.cull = -60;
    this.spawnZ = SPAWN_Z;
    this.reset();
  }

  reset() {
    this.speed = BASE_SPEED;
    this.obstacles = [];
    this.coins = [];
    this.travel = 0;
    this.nextAt = 150;
    this.intro = [];
  }

  add(o, z, main = true) {
    o.z = z;
    o.main = main;
    this.obstacles.push(o);
    return o;
  }

  coin(a, z, up, arc = false) {
    this.coins.push({ x: a * LANE_W, z, up, arc, taken: false, ph: z * 0.011 });
  }

  coinLine(a, z, count) {
    if (Math.random() > COIN_CHANCE) return;
    for (let i = 0; i < count; i++) this.coin(a, z + i * COIN_GAP, COIN_UP);
  }

  jumpCoins(a, zc) {
    if (Math.random() > COIN_CHANCE) return;
    const T = jumpTime();
    for (let i = 0; i < ARC_COINS; i++) {
      const t = (T * i) / (ARC_COINS - 1);
      this.coin(a, zc + jumpReach(this.speed) * (t / T - 0.5), BODY_LIFT + jumpHeight(t), true);
    }
  }

  ladderCoins(a, zc) {
    if (Math.random() > COIN_CHANCE) return;
    for (const { t, up } of doubleJumpArc(WALL_COINS)) this.coin(a, zc + (this.speed / tempoAt(this.speed)) * t, up, true);
  }

  update(dt, speed, dist) {
    this.speed = speed;
    const dz = speed * dt;
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.z -= dz + o.closing * dt;
      if (o.tick) o.tick(dt, speed);
      if (o.z + o.d < this.cull) this.obstacles.splice(i, 1);
    }
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      c.z -= dz;
      if (c.taken || c.z < this.cull) this.coins.splice(i, 1);
    }
    this.travel += dz;
    if (this.travel >= this.nextAt) this.spawn(speed, dist, this.spawnZ);
  }

  guide(first, coins, z, width) {
    if (this.coins.length > coins || Math.random() > GUIDE_CHANCE) return;
    const blocked = [false, false, false];
    for (const o of this.obstacles.slice(first)) for (let a = o.a; a <= o.b; a++) blocked[a + 1] = true;
    const free = [-1, 0, 1].filter(a => !blocked[a + 1]);
    if (!free.length) return;
    const a = pick(free);
    const count = clamp(Math.floor(Math.min(width, 420) / COIN_GAP) + 3, 5, 14);
    for (let i = 0; i < count; i++) this.coin(a, z - 3 * COIN_GAP + i * COIN_GAP, COIN_UP);
  }

  limit() {
    return this.cull * SEEN;
  }

  catchUp(rear, front, frontZ, speed) {
    const rate = rear.closing - front.closing;
    if (rate <= 0) return 0;
    return rate * Math.max(0, (frontZ + front.d - this.limit()) / (speed + front.closing));
  }

  clearance(first, coinsFirst, speed) {
    const fresh = this.obstacles.slice(first);
    const solid = this.obstacles.slice(0, first);
    const loose = [];
    for (let i = 0; i < coinsFirst; i++) {
      const c = this.coins[i];
      if (c.taken) continue;
      const item = { x0: c.x - 10, x1: c.x + 10, z: c.z - 10, d: 20, closing: 0 };
      (c.pk ? solid : loose).push(item);
    }
    let push = 0;
    let moved = true;
    while (moved && push <= MAX_PUSH) {
      moved = false;
      for (const m of fresh) {
        for (const o of m.closing > 0 ? solid.concat(loose) : solid) {
          if (o.x1 <= m.x0 || o.x0 >= m.x1 || o.z + o.d < this.limit()) continue;
          const z = m.z + push;
          let need = 0;
          if (z >= o.z) need = this.catchUp(m, o, o.z, speed) + SPACE - (z - o.z - o.d);
          else if (this.catchUp(o, m, z, speed) + SPACE > o.z - z - m.d) need = o.z + o.d + SPACE - z;
          if (need > 0.5) {
            push += need;
            moved = true;
          }
        }
      }
    }
    return push;
  }

  fouls(c, o, speed) {
    if (c.x <= o.x0 - 6 || c.x >= o.x1 + 6) return false;
    const top = o.bob ? DRONE_HIGH + DRONE_H : o.y1;
    if (c.up <= o.y0 - 8 || c.up >= top + 8) return false;
    if (c.z > o.z - 10 && c.z < o.z + o.d + 10) return true;
    return o.closing > 0 && o.z > c.z && (o.z - c.z - 10) / o.closing < (c.z - this.limit()) / speed;
  }

  blocked(c, speed) {
    return this.obstacles.some(o => this.fouls(c, o, speed));
  }

  prune(first, coinsFirst, speed) {
    const fresh = this.obstacles.slice(first);
    this.coins = this.coins.filter((c, i) => c.pk || c.taken || !(i < coinsFirst ? fresh : this.obstacles).some(o => this.fouls(c, o, speed)));
  }

  fill(speed, from) {
    let z = from;
    for (let i = 0; z < this.spawnZ; i++) {
      const width = builders[OPENING[i % OPENING.length]](this, z, speed);
      z += width + rand(300, 370);
    }
    this.prune(0, 0, speed);
    this.travel = 0;
    this.nextAt = z - this.spawnZ;
  }

  spawn(speed, dist, z) {
    const fromIntro = this.intro.length > 0;
    const kind = fromIntro ? this.intro.shift() : pick(POOLS[tierOf(dist)]);
    const first = this.obstacles.length;
    const coins = this.coins.length;
    const width = builders[kind](this, z, speed);
    const push = this.clearance(first, coins, speed);
    if (push > MAX_PUSH) {
      this.obstacles.length = first;
      this.coins.length = coins;
      this.nextAt = this.travel + RETRY_DISTANCE;
      if (fromIntro) this.intro.unshift(kind);
      return;
    }
    for (let i = first; i < this.obstacles.length; i++) this.obstacles[i].z += push;
    for (let i = coins; i < this.coins.length; i++) this.coins[i].z += push;
    this.guide(first, coins, z + push, width);
    this.prune(first, coins, speed);
    this.travel = 0;
    this.nextAt = width + push + pace(speed) * rand(0.8, 1.25) * spacingOf(dist) * DENSITY + 90;
  }
}