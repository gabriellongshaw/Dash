import { PickupClock, PowerState } from '../core/powerups.js';

const PX_PER_METER = 30;

export class RunStats {
  constructor() {
    this.power = new PowerState();
    this.clock = new PickupClock();
    this.reset();
  }

  reset(levels) {
    if (levels) this.power.setLevels(levels);
    this.power.reset();
    this.clock.reset();
    this.waiting = null;
    this.noJump = 0;
    this.noSlide = 0;
    this.lastJump = 0;
    this.lastSlide = 0;
    this.droneSlides = 0;
    this.lanes = 0;
    this.airCoins = 0;
    this.bonus = 0;
    this.prevBase = 0;
  }

  jumped(dist) {
    this.noJump = Math.max(this.noJump, (dist - this.lastJump) / PX_PER_METER);
    this.lastJump = dist;
  }

  slid(dist) {
    this.noSlide = Math.max(this.noSlide, (dist - this.lastSlide) / PX_PER_METER);
    this.lastSlide = dist;
  }

  score(base) {
    const gain = base - this.prevBase;
    this.prevBase = base;
    if (gain > 0 && this.power.mult > 1) this.bonus += gain * (this.power.mult - 1);
    return base + Math.floor(this.bonus);
  }

  summary(dist) {
    this.jumped(dist);
    this.slid(dist);
    return {
      bonus: Math.floor(this.bonus),
      picked: { ...this.power.picked },
      maxMult: this.power.maxMult,
      noJump: Math.floor(this.noJump),
      noSlide: Math.floor(this.noSlide),
      droneSlides: this.droneSlides,
      lanes: this.lanes,
      airCoins: this.airCoins,
      shieldSaves: this.power.saves
    };
  }
}