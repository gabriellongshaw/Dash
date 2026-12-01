export const POWERUP_IDS = ['magnet', 'shield', 'multiplier'];

export const MAX_LEVEL = 5;
export const MAX_MULT = 5;

export const POWERUPS = {
  magnet: {
    id: 'magnet',
    name: 'Coin Magnet',
    short: 'Magnet',
    colour: '#f43f5e',
    base: 8,
    perLevel: 2,
    blurb: 'Pulls nearby coins straight to you.'
  },
  shield: {
    id: 'shield',
    name: 'Shield',
    short: 'Shield',
    colour: '#38bdf8',
    base: 10,
    perLevel: 2,
    blurb: 'Absorbs one hit before it runs out.'
  },
  multiplier: {
    id: 'multiplier',
    name: 'Score Multiplier',
    short: 'Score x2',
    colour: '#a78bfa',
    base: 8,
    perLevel: 2,
    blurb: 'Doubles the score you earn. Grab more to stack up to x5.'
  }
};

export const UPGRADE_COSTS = [120, 250, 450, 700, 1000];

export const cleanLevel = v => (Number.isFinite(v) ? Math.max(0, Math.min(MAX_LEVEL, Math.floor(v))) : 0);

export const cleanLevels = raw => {
  const src = raw && typeof raw === 'object' ? raw : {};
  return Object.fromEntries(POWERUP_IDS.map(id => [id, cleanLevel(src[id])]));
};

export const emptyLevels = () => cleanLevels(null);

export const durationOf = (id, level) => POWERUPS[id].base + POWERUPS[id].perLevel * cleanLevel(level);

export const maxDuration = id => durationOf(id, MAX_LEVEL);

export const upgradeCost = level => (cleanLevel(level) >= MAX_LEVEL ? null : UPGRADE_COSTS[cleanLevel(level)]);

export const FIRST_PICKUP_M = 120;
export const PICKUP_GAP_M = [180, 360];
export const PICKUP_CAP_BASE = 2;
export const PICKUP_CAP_PER_METER = 1 / 150;

export const pickupCap = meters => PICKUP_CAP_BASE + Math.floor(meters * PICKUP_CAP_PER_METER);

const GRACE = 0.7;

export class PowerState {
  constructor(levels) {
    this.levels = cleanLevels(levels);
    this.reset();
  }

  setLevels(levels) {
    this.levels = cleanLevels(levels);
  }

  reset() {
    this.left = { magnet: 0, shield: 0, multiplier: 0 };
    this.span = { magnet: 1, shield: 1, multiplier: 1 };
    this.picked = { magnet: 0, shield: 0, multiplier: 0 };
    this.mult = 1;
    this.maxMult = 1;
    this.saves = 0;
    this.grace = 0;
    this.events = [];
  }

  get total() {
    return POWERUP_IDS.reduce((sum, id) => sum + this.picked[id], 0);
  }

  has(id) {
    return this.left[id] > 0;
  }

  collect(id) {
    if (!POWERUPS[id]) return;
    this.picked[id] += 1;
    const length = durationOf(id, this.levels[id]);
    this.left[id] = length;
    this.span[id] = length;
    if (id === 'multiplier') {
      this.mult = this.mult > 1 ? Math.min(MAX_MULT, this.mult + 1) : 2;
      this.maxMult = Math.max(this.maxMult, this.mult);
    }
    this.events.push({ type: 'collect', id });
  }

  update(h) {
    this.grace = Math.max(0, this.grace - h);
    for (const id of POWERUP_IDS) {
      if (this.left[id] <= 0) continue;
      this.left[id] -= h;
      if (this.left[id] <= 0) {
        this.left[id] = 0;
        if (id === 'multiplier') this.mult = 1;
        this.events.push({ type: 'expire', id });
      }
    }
  }

  absorb() {
    if (this.grace > 0) return true;
    if (this.left.shield <= 0) return false;
    this.left.shield = 0;
    this.grace = GRACE;
    this.saves += 1;
    this.events.push({ type: 'absorb', id: 'shield' });
    return true;
  }

  active() {
    return POWERUP_IDS.filter(id => this.left[id] > 0).map(id => ({
      id,
      left: this.left[id],
      fraction: Math.max(0, Math.min(1, this.left[id] / this.span[id])),
      mult: id === 'multiplier' ? this.mult : 1
    }));
  }

  drain() {
    const out = this.events;
    this.events = [];
    return out;
  }
}

export class PickupClock {
  constructor(random = Math.random) {
    this.random = random;
    this.reset();
  }

  reset() {
    this.nextAt = FIRST_PICKUP_M;
    this.last = null;
  }

  due(meters) {
    if (meters < this.nextAt) return null;
    const pool = POWERUP_IDS.filter(id => id !== this.last);
    const id = pool[Math.floor(this.random() * pool.length)];
    this.last = id;
    const [lo, hi] = PICKUP_GAP_M;
    this.nextAt = meters + lo + this.random() * (hi - lo);
    return id;
  }
}