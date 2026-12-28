import { Runner } from './runner.js';
import { drawDaze, fallPose } from './fall.js';
import { World } from './world.js';
import { Spawner } from './obstacles.js';
import { Particles } from './particles.js';
import { fitStage } from './stage.js';
import { readPalette, isDark } from '../core/theme.js';
import { clamp, overlaps } from '../core/utils.js';
import { audio } from '../core/audio.js';
import { speedAt } from '../core/difficulty.js';
import { POWERUPS } from '../core/powerups.js';
import { RunStats } from './runstats.js';
import { drawStrip } from './roadside.js';
import { PICKUP_R, Pickup, PowerFx, drawBreak, drawMagnetAura, drawShieldAura } from './pickups.js';

const MAGNET_RANGE = 320;
const MAGNET_PULL = 9;
const ARC_PULL = 16;
const PICKUP_CLEAR = 90;

const STEP = 1 / 90;
const SOFT = 4;

export class Game {
  constructor(canvas, hooks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.hooks = hooks;
    this.best = hooks.best || 0;
    this.world = new World();
    this.world.bindSky(mode => {
      document.documentElement.dataset.sky = mode;
    });
    this.theme = hooks.getWorld ? hooks.getWorld() : null;
    this.palette = this.buildPalette();
    if (this.theme) this.world.setTheme(this.theme, isDark());
    this.runner = new Runner();
    this.runner.scaleTempo = false;
    this.spawner = new Spawner();
    this.particles = new Particles();
    this.track = new RunStats();
    this.powerClock = 0;
    this.fx = new PowerFx();
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.look = hooks.getLook ? hooks.getLook() : {};
    this.time = 0;
    this.shake = 0;
    this.dustClock = 0;
    this.sparkClock = 0;
    this.speed = 0;
    this.coast = 0;
    this.last = 0;
    this.state = 'ready';
    this.frame = this.frame.bind(this);
    this.resize();
    this.reset();
    requestAnimationFrame(t => {
      this.last = t;
      this.frame(t);
    });
  }

  resize() {
    const view = fitStage(this.canvas, this.hooks.fill);
    this.viewW = view.viewW;
    this.viewH = view.viewH;
    this.groundY = view.groundY;
    this.pxScale = view.pxScale;
    this.runner.x = clamp(this.viewW * 0.18, 70, 170);
    this.runner.groundY = this.groundY;
    if (this.runner.grounded) this.runner.y = this.groundY;
    this.world.resize(this.viewW, this.viewH, this.groundY);
  }

  buildPalette() {
    return { ...readPalette(), ...((this.theme && this.theme.hazard) || {}) };
  }

  setPalette() {
    this.palette = this.buildPalette();
    this.world.setTheme(this.theme || this.world.theme, isDark());
  }

  setWorld(theme) {
    if (!theme || theme === this.theme) return;
    this.theme = theme;
    this.palette = this.buildPalette();
    this.world.setTheme(theme, isDark());
  }

  setLook(look) {
    this.look = look;
  }

  reset() {
    this.dist = 0;
    this.coins = 0;
    this.slides = 0;
    this.dodged = 0;
    this.score = -1;
    this.speed = speedAt(0);
    this.coast = 0;
    this.shake = 0;
    this.crash = 0;
    this.particles.clear();
    this.fx.reset();
    this.track.reset(this.hooks.getPowerLevels ? this.hooks.getPowerLevels() : null);
    this.world.restart();
    this.spawner.reset(false);
    this.runner.reset(this.runner.x, this.groundY);
    this.state = 'ready';
    this.emitScore();
  }

  start() {
    this.reset();
    this.spawner.reset(this.hooks.hints ? this.hooks.hints() : false);
    if (!this.spawner.hints) this.spawner.fill(speedAt(0), this.viewW);
    this.state = 'playing';
    this.emitPower(true);
  }

  pause() {
    if (this.state !== 'playing') return false;
    this.state = 'paused';
    this.runner.setSlide(false);
    return true;
  }

  resume() {
    if (this.state !== 'paused') return;
    this.state = 'playing';
    this.runner.setSlide(false);
  }

  jump() {
    if (this.state !== 'playing') return;
    const result = this.runner.jump();
    if (result) this.track.jumped(this.dist);
    if (result === 'jump') {
      audio.sfx('jump');
      this.emitDust(8, -3, -0.2, 40, 120);
    } else if (result === 'double') {
      audio.sfx('double');
      this.particles.emit(this.runner.x + 17, this.runner.y - 4, 10, {
        a0: 0,
        a1: Math.PI,
        s0: 60,
        s1: 160,
        l0: 0.3,
        l1: 0.5,
        z0: 2,
        z1: 4,
        color: this.bodyColor(),
        vx: -this.speed * 0.3
      });
    }
  }

  slide(down) {
    if (down && this.state === 'playing') this.runner.drop();
    if (this.state === 'playing' || this.state === 'ready') this.runner.setSlide(down);
  }

  bodyColor() {
    const skin = this.look.skin;
    if (skin && skin.rainbow) return `hsl(${(this.time * 90) % 360} 85% 58%)`;
    return (skin && skin.runner) || this.palette.runner;
  }

  emitScore() {
    const score = this.track.score(Math.floor(this.dist / 30) + this.coins * 5);
    if (score !== this.score) {
      this.score = score;
      this.hooks.onScore(score, this.coins);
    }
  }

  emitPower(force = false) {
    if (!this.hooks.onPower) return;
    this.powerClock = force ? 0 : this.powerClock;
    this.hooks.onPower(this.track.power.active());
  }

  handlePowerEvents() {
    for (const e of this.track.power.drain()) {
      if (e.type === 'collect') audio.sfx('power');
      else if (e.type === 'absorb') audio.sfx('shield');
      else if (e.type === 'expire') audio.sfx('expire');
    }
  }

  spawnPickup() {
    const track = this.track;
    if (!track.waiting) track.waiting = track.clock.due(this.dist / 30);
    if (!track.waiting) return;
    const x = this.viewW + 40;
    for (const o of this.spawner.obstacles) if (o.x < x + PICKUP_CLEAR && o.x + o.w > x - PICKUP_CLEAR) return;
    const pickup = new Pickup(track.waiting, x);
    pickup.edge = this.viewW - 24;
    this.spawner.coins.push(pickup);
    track.waiting = null;
  }

  pullCoins(h) {
    const rb = this.runner.box();
    const cx = rb.x + rb.w / 2;
    const cy = rb.y + rb.h / 2;
    const k = Math.min(1, MAGNET_PULL * h);
    for (const c of this.spawner.coins) {
      if (c.taken || c.pk || c.x - cx > MAGNET_RANGE || c.x < cx - 40) continue;
      c.x += (cx - c.x) * k;
      c.up += (this.groundY - cy - c.up) * k;
    }
  }

  pullArcs(h) {
    const rb = this.runner.box();
    const cx = rb.x + rb.w / 2;
    const up = this.groundY - rb.y - rb.h / 2;
    const k = Math.min(1, ARC_PULL * h);
    for (const c of this.spawner.coins) {
      if (c.taken || !c.arc?.caught) continue;
      c.x += this.speed * h;
      c.x += (cx - c.x) * k;
      c.up += (up - c.up) * k;
    }
  }

  emitDust(count, a0, a1, s0, s1, dx = 17) {
    this.particles.emit(this.runner.x + dx, this.groundY - 2, count, {
      a0,
      a1,
      s0,
      s1,
      l0: 0.25,
      l1: 0.5,
      z0: 2,
      z1: 4.5,
      color: this.world.p.dust,
      vx: -this.speed * 0.35
    });
  }

  emitSpark() {
    this.particles.emit(this.runner.x + 8, this.groundY - 3, 1, {
      a0: -2.9,
      a1: -2.0,
      s0: 60,
      s1: 150,
      l0: 0.15,
      l1: 0.32,
      z0: 1.5,
      z1: 3,
      color: (this.look.skin && this.look.skin.scarf) || this.palette.scarf,
      vx: -this.speed * 0.4
    });
  }

  die() {
    this.state = 'over';
    audio.sfx('hit');
    this.runner.knockDown();
    this.crash = 0;
    this.thudded = false;
    this.coast = this.speed;
    this.shake = 0;
    try {
      navigator.vibrate?.(40);
    } catch {}
    const extra = this.track.summary(this.dist);
    const score = this.score;
    const isBest = score > this.best;
    if (isBest) this.best = score;
    this.hooks.onOver({
      score,
      coins: this.coins,
      meters: Math.floor(this.dist / 30),
      best: this.best,
      isBest,
      jumps: this.runner.jumpCount,
      doubles: this.runner.doubleCount,
      slides: this.slides,
      dodged: this.dodged,
      ...extra
    });
  }

  tick(h) {
    const runner = this.runner;
    if (this.state === 'ready') {
      this.world.update(h, 150);
      runner.update(h, 150);
      return;
    }
    if (this.state === 'over') {
      this.coast -= this.coast * Math.min(1, 6 * h);
      this.world.update(h, this.coast);
      return;
    }
    if (this.state !== 'playing') return;

    this.speed = speedAt(this.dist);
    this.dist += this.speed * h;
    this.world.update(h, this.speed);

    let low = false;
    for (const o of this.spawner.obstacles) {
      if (o.kind === 'gate' && o.x < runner.x + 46 && o.x + o.w > runner.x) {
        low = true;
        break;
      }
    }
    runner.update(h, this.speed, low);
    this.spawner.update(h, this.speed, this.dist, this.viewW);
    this.track.power.update(h);
    this.spawnPickup();
    if (this.track.power.has('magnet')) this.pullCoins(h);
    this.pullArcs(h);

    if (runner.slid) {
      audio.sfx('slide');
      this.slides++;
      this.track.slid(this.dist);
      this.emitDust(6, -3, -1.8, 40, 110, 8);
    }
    if (runner.landed) this.emitDust(8, -3, -0.15, 60, 160);
    this.dustClock += h;
    this.sparkClock += h;
    if (runner.grounded && runner.sliding) {
      if (this.sparkClock > 0.035) {
        this.sparkClock = 0;
        this.emitSpark();
      }
    } else if (runner.grounded && this.dustClock > 0.06) {
      this.dustClock = 0;
      this.emitDust(1, -2.4, -0.8, 20, 70);
    }

    const rb = runner.box();
    for (const o of this.spawner.obstacles) {
      if (o.neutral) continue;
      if (o.kind === 'drone' && runner.sliding && o.x < rb.x + rb.w && o.x + o.w > rb.x) o.slidUnder = true;
      if (overlaps({ x: rb.x + SOFT, y: rb.y + 3, w: rb.w - SOFT * 2, h: rb.h - 5 }, o.box(this.groundY))) {
        if (this.track.power.absorb()) {
          o.neutral = true;
          this.shieldBurst();
          continue;
        }
        this.die();
        return;
      }
    }
    for (const o of this.spawner.obstacles) {
      if (!o.passed && o.x + o.w < runner.x) {
        o.passed = true;
        this.dodged++;
        if (o.slidUnder) this.track.droneSlides++;
      }
    }
    for (const c of this.spawner.coins) {
      if (c.taken) continue;
      const cb = { x: c.x - c.r, y: this.groundY - c.up - c.r, w: c.r * 2, h: c.r * 2 };
      const extra = c.pk && runner.sliding ? PICKUP_R + 9 : 0;
      if (overlaps({ x: rb.x - 6, y: rb.y - 6 - extra, w: rb.w + 12, h: rb.h + 12 + extra }, cb)) {
        c.taken = true;
        if (c.pk) {
          this.track.power.collect(c.pk);
          this.fx.collect(c.pk, c.x, this.groundY - c.up, 17, c.pk === 'multiplier' ? `x${this.track.power.mult}` : '');
          this.particles.emit(c.x, this.groundY - c.up, 14, { s0: 60, s1: 220, l0: 0.3, l1: 0.6, z0: 2, z1: 5, color: POWERUPS[c.pk].colour });
          continue;
        }
        this.coins++;
        if (!runner.grounded) {
          this.track.airCoins++;
          if (c.arc) c.arc.caught = true;
        }
        audio.sfx('coin');
        this.particles.emit(c.x, this.groundY - c.up, 8, {
          s0: 40,
          s1: 160,
          l0: 0.25,
          l1: 0.5,
          z0: 2,
          z1: 4,
          color: this.palette.coin
        });
      }
    }
    this.handlePowerEvents();
    this.emitScore();
  }

  shieldBurst() {
    const cx = this.runner.x + 17;
    const cy = this.runner.y - 22;
    this.particles.emit(cx, cy, 18, { s0: 120, s1: 320, l0: 0.3, l1: 0.6, z0: 2, z1: 5, color: POWERUPS.shield.colour });
    this.shake = this.reducedMotion ? 0 : 0.35;
  }

  frame(now) {
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    if (this.state !== 'paused') {
      this.time += dt;
      const steps = Math.max(1, Math.ceil(dt / STEP));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) this.tick(h);
      this.particles.update(dt);
      if (this.state === 'over') {
        this.crash += dt;
        this.runner.fall(dt);
        const pose = fallPose(this.crash);
        this.runner.airK = this.reducedMotion ? 0 : pose.flail;
        if (pose.landed && !this.thudded) {
          this.thudded = true;
          this.thud();
        }
      }
      this.fx.update(dt, this.track.power);
      this.shake = Math.max(0, this.shake - dt * 2.5);
      this.powerClock += dt;
      if (this.state === 'playing' && this.powerClock > 0.1) {
        this.powerClock = 0;
        this.emitPower();
      }
    }
    this.draw();
    requestAnimationFrame(this.frame);
  }

  thud() {
    this.particles.emit(this.runner.x - 24, this.groundY - 2, 14, {
      a0: -3,
      a1: -0.15,
      s0: 40,
      s1: 150,
      l0: 0.3,
      l1: 0.6,
      z0: 2,
      z1: 5,
      color: this.world.p.dust
    });
  }

  drawCrash(ctx, speed) {
    const pose = fallPose(this.reducedMotion ? 1 : this.crash);
    const x = this.runner.x + 17;
    const y = this.runner.y;
    ctx.save();
    ctx.translate(x - pose.back * 26, y - pose.hop * 20 - pose.tip * 16);
    ctx.rotate(-pose.tip * Math.PI * 0.5);
    ctx.translate(-x, -y);
    this.runner.draw(ctx, this.palette, speed, this.time, this.look);
    ctx.restore();
    drawDaze(ctx, x - pose.back * 26 - 36, y - 46, 17, this.time, this.crash);
  }

  drawAuras(ctx) {
    const power = this.track.power;
    const runner = this.runner;
    const slide = clamp(runner.vis, 0, 1);
    const cx = runner.x + 17;
    const cy = runner.y - 24 + slide * 7;
    const magnet = this.fx.aura('magnet');
    const shield = this.fx.aura('shield');
    if (magnet) drawMagnetAura(ctx, cx, cy, 52 * magnet.scale, this.time, magnet.alpha);
    if (!shield) return;
    const left = shield.out ? 1 : power.left.shield / power.span.shield;
    drawShieldAura(ctx, cx, cy, 36 * shield.scale, this.time, left, shield.alpha);
    drawBreak(ctx, cx, cy, 36, POWERUPS.shield.colour, shield.out);
  }

  draw() {
    const ctx = this.ctx;
    ctx.setTransform(this.pxScale, 0, 0, this.pxScale, 0, 0);
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake * 10, (Math.random() - 0.5) * this.shake * 10);
    }
    const speed = this.state === 'over' ? this.coast : this.state === 'ready' ? 150 : this.speed;
    this.world.draw(ctx, speed);
    drawStrip(ctx, this.theme && this.theme.id, this.world.nearX, this.viewW, this.groundY, this.viewH, this.world.s || 0, this.time);
    this.spawner.draw(ctx, this.palette, this.groundY, this.time, this.viewW);
    if (this.runner.alive) {
      this.runner.draw(ctx, this.palette, speed, this.time, this.look);
      this.drawAuras(ctx);
    } else this.drawCrash(ctx, speed);
    this.particles.draw(ctx);
    this.fx.draw(ctx);
  }
}