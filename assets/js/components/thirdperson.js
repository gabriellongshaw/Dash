import { Runner } from './runner.js';
import { drawDaze, fallPose } from './fall.js';
import { CoinFx } from './coinfx.js';
import { World } from './world.js';
import { LaneSpawner, LANE_W } from './lanes.js';
import { Particles } from './particles.js';
import { FAR, drawCoin, drawObstacle, drawRoad, drawRush, makeColors, makeView } from './perspective.js';
import { propsFor, coverFor, styleFor } from './roadside.js';
import { fitStage } from './stage.js';
import { readPalette, isDark } from '../core/theme.js';
import { clamp } from '../core/utils.js';
import { audio } from '../core/audio.js';
import { speedAt } from '../core/difficulty.js';
import { POWERUPS } from '../core/powerups.js';
import { RunStats } from './runstats.js';
import { PICKUP_UP, PowerFx, drawBreak, drawMagnet3D, drawPickup3D, drawShield3D } from './pickups.js';

const STEP = 1 / 90;
const HALF = 5;
const REACH = 12;
const HIT_Z = 6;
const INSET = 6;
const SOFT = 4;
const BUMP_Z = -10;
const BUMP_X = 12;
const WARY_TIME = 5;
const STUMBLE_TIME = 0.4;
const SHIFT = 10;
const LEAN_RATE = 22;
const SLIDE_TIME = 0.55;
const EYE_MIN = 120;
const EYE_MAX = 340;
const FOCAL = 0.9;
const TALL = 1.15;
const HORIZON = 0.27;
const FEET = 0.83;
const BACK_SCALE = 0.9;
const RUNNER_H = 340;
const LANE_FIT = 0.35;
const CAM_RATE = 9;
const LOOK = 0.6;
const START_Z = 640;
const FAR_DENSITY = 2.2;
const MAGNET_Z = 360;
const MAGNET_PULL = 8;
const PICKUP_CLEAR = 260;

export class ThirdPersonGame {
  constructor(canvas, hooks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.hooks = hooks;
    this.best = hooks.best || 0;
    this.world = new World();
    this.world.setDensity(FAR_DENSITY);
    this.world.bindSky(mode => {
      document.documentElement.dataset.sky = mode;
    });
    this.theme = hooks.getWorld ? hooks.getWorld() : null;
    this.palette = this.buildPalette();
    if (this.theme) this.world.setTheme(this.theme, isDark());
    this.runner = new Runner();
    this.runner.scaleTempo = false;
    this.spawner = new LaneSpawner();
    this.particles = new Particles();
    this.pops = new CoinFx();
    this.track = new RunStats();
    this.powerClock = 0;
    this.fx = new PowerFx();
    this.view = makeView();
    this.queue = [];
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.view.reduced = this.reducedMotion;
    this.look = hooks.getLook ? hooks.getLook() : {};
    this.time = 0;
    this.shake = 0;
    this.flash = 0;
    this.speed = 0;
    this.coast = 0;
    this.scroll = 0;
    this.last = 0;
    this.state = 'ready';
    this.lane = 0;
    this.x = 0;
    this.camPos = 0;
    this.baseEye = 112;
    this.back = 300;
    this.slideHeld = false;
    this.slideTimer = 0;
    this.appear = 1;
    this.frame = this.frame.bind(this);
    this.resize();
    this.reset();
    requestAnimationFrame(t => {
      this.last = t;
      this.frame(t);
    });
  }

  resize() {
    const fit = fitStage(this.canvas, this.hooks.fill);
    const v = this.view;
    this.viewW = fit.viewW;
    this.viewH = fit.viewH;
    this.pxScale = fit.pxScale;
    v.w = fit.viewW;
    v.h = fit.viewH;
    v.cx = fit.viewW / 2;
    v.hy = Math.round(fit.viewH * HORIZON);
    v.F = Math.min(fit.viewW * FOCAL, fit.viewH * TALL);
    const fit3 = Math.min(fit.viewH / RUNNER_H, (fit.viewW * LANE_FIT) / LANE_W);
    this.back = (v.F / fit3) * BACK_SCALE;
    this.baseEye = clamp(((FEET - HORIZON) * fit.viewH * this.back) / v.F, EYE_MIN, EYE_MAX);
    this.spawner.cull = -this.back;
    this.spawner.spawnZ = FAR - this.back;
    this.world.resize(v.w, v.h, v.hy);
    this.world.streaks = [];
  }

  buildPalette() {
    return { ...readPalette(), ...((this.theme && this.theme.hazard) || {}) };
  }

  paint() {
    this.view.pal = this.palette;
    this.view.props = propsFor(this.theme && this.theme.id);
    this.view.cover = coverFor(this.theme && this.theme.id);
    this.view.style = styleFor(this.theme && this.theme.id);
    this.view.night = this.world.s || 0;
    Object.assign(this.view, makeColors(this.palette, this.world.p));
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
    this.flash = 0;
    this.crash = 0;
    this.lane = 0;
    this.from = 0;
    this.wary = 0;
    this.stumble = 0;
    this.lean = 0;
    this.x = 0;
    this.camPos = 0;
    this.slideHeld = false;
    this.slideTimer = 0;
    this.particles.clear();
    this.pops.clear();
    this.fx.reset();
    this.track.reset(this.hooks.getPowerLevels ? this.hooks.getPowerLevels() : null);
    this.world.restart();
    this.spawner.reset();
    this.runner.reset(-17, 0);
    this.state = 'ready';
    this.emitScore();
  }

  start() {
    if (this.state !== 'ready') this.reset();
    this.appear = 0;
    this.spawner.fill(this.speed, START_Z);
    this.state = 'playing';
    this.emitScore();
    this.emitPower();
  }

  pause() {
    if (this.state !== 'playing') return false;
    this.state = 'paused';
    this.slideHeld = false;
    this.slideTimer = 0;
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
    if (result) {
      this.track.jumped(this.dist);
      this.slideTimer = 0;
      this.stumble = 0;
    }
    if (result === 'jump') audio.sfx('jump');
    else if (result === 'double') audio.sfx('double');
  }

  slide(down, timed = false) {
    if (this.state !== 'playing' && this.state !== 'ready') return;
    if (down) {
      this.runner.drop();
      this.stumble = 0;
    }
    if (timed) this.slideTimer = SLIDE_TIME;
    else this.slideHeld = down;
  }

  move(dir) {
    if (this.state !== 'playing') return;
    const next = clamp(this.lane + dir, -1, 1);
    if (next === this.lane) return;
    this.from = this.lane;
    this.lane = next;
    this.stumble = 0;
    this.track.lanes++;
    audio.sfx('lane');
  }

  emitScore() {
    const score = this.track.score(Math.floor(this.dist / 30) + this.coins * 5);
    if (score !== this.score) {
      this.score = score;
      this.hooks.onScore(score, this.coins);
    }
  }

  emitPower() {
    if (this.hooks.onPower) this.hooks.onPower(this.track.power.active());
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
    const z = this.spawner.spawnZ;
    const free = [-1, 0, 1].filter(a => !this.spawner.blocked({ x: a * LANE_W, z, up: PICKUP_UP }, this.speed) && !this.spawner.obstacles.some(o => o.a <= a && a <= o.b && o.z < z + PICKUP_CLEAR && o.z + o.d > z - PICKUP_CLEAR));
    if (!free.length) return;
    const a = free[Math.floor(Math.random() * free.length)];
    this.spawner.coins.push({ pk: track.waiting, x: a * LANE_W, z, up: PICKUP_UP, taken: false, ph: z * 0.011 });
    track.waiting = null;
  }

  pullCoins(h, lo, hi) {
    const k = Math.min(1, MAGNET_PULL * h);
    const mid = (lo + hi) / 2;
    for (const c of this.spawner.coins) {
      if (c.taken || c.pk || c.z > MAGNET_Z || c.z < -20) continue;
      c.x += (this.x - c.x) * k;
      c.z -= c.z * k * 0.6;
      c.up += (mid - c.up) * k;
    }
  }

  bump(o) {
    if (o.z > BUMP_Z || this.from === this.lane || Math.abs(this.lane * LANE_W - this.x) < BUMP_X) return false;
    if (this.wary > 0) return false;
    this.lane = this.from;
    this.wary = WARY_TIME;
    this.stumble = STUMBLE_TIME;
    audio.sfx('shield');
    try {
      navigator.vibrate?.(25);
    } catch {}
    return true;
  }

  shieldBurst() {
    this.particles.emit(this.viewW / 2 + (this.x - this.camPos) * this.scale(), this.feetY() - 40, 18, {
      s0: 120,
      s1: 320,
      l0: 0.3,
      l1: 0.6,
      z0: 2,
      z1: 5,
      color: POWERUPS.shield.colour
    });
    this.shake = this.reducedMotion ? 0 : 0.35;
  }

  die() {
    this.state = 'over';
    audio.sfx('hit');
    this.runner.knockDown();
    this.crash = 0;
    this.thudded = false;
    this.coast = this.speed;
    this.shake = 0;
    this.flash = this.reducedMotion ? 0 : 0.2;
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

  thud() {
    const k = this.scale();
    this.particles.emit(this.viewW / 2 + (this.x - this.camPos) * k, this.feetY() + 14 * k, 14, {
      s0: 30,
      s1: 130,
      l0: 0.3,
      l1: 0.6,
      z0: 2,
      z1: 6,
      color: this.world.p.dust
    });
  }

  drawFallen(ctx, speed) {
    const v = this.view;
    const k = this.scale();
    const pose = fallPose(this.reducedMotion ? 1 : this.crash);
    const res = k * this.pxScale;
    const W = 150;
    const UP = 130;
    const DOWN = 14;
    const art = (this.art ||= document.createElement('canvas'));
    art.width = Math.ceil(W * res);
    art.height = Math.ceil((UP + DOWN) * res);
    const a = art.getContext('2d');
    a.setTransform(res, 0, 0, res, (W / 2) * res, UP * res);
    this.runner.drawBack(a, this.palette, speed, this.time, this.look, 0);
    const shade = (this.shadeArt ||= document.createElement('canvas'));
    shade.width = art.width;
    shade.height = art.height;
    const d = shade.getContext('2d');
    d.drawImage(art, 0, 0);
    d.globalCompositeOperation = 'source-atop';
    d.fillStyle = 'rgba(0,0,0,0.34)';
    d.fillRect(0, 0, shade.width, shade.height);
    const angle = pose.tip * 1.4;
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    const depth = v.F / k;
    const near = depth - pose.back * 36;
    const thick = 20 * sin;
    const lift = pose.hop * 18 + sin * 2;
    const at = (h, up = 0) => {
      const z = near + h * sin;
      const s = v.F / z;
      return { s, x: v.cx + (this.x - this.camPos) * s, y: v.hy + (this.baseEye - h * cos - lift - up) * s };
    };
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    const mid = near + 32 * sin;
    const s = v.F / mid;
    ctx.beginPath();
    ctx.ellipse(v.cx + (this.x - this.camPos) * s, v.hy + this.baseEye * s, 25 * s, (6 + 34 * sin * (this.baseEye / mid)) * s, 0, 0, Math.PI * 2);
    ctx.fill();
    const step = 2;
    const layers = Math.ceil(thick / 2);
    for (let layer = 0; layer <= layers; layer++) {
      const source = layer === layers ? art : shade;
      const up = layers ? (thick * layer) / layers : 0;
      for (let h = -DOWN; h < UP; h += step) {
        const low = at(h, up);
        const high = at(h + step, up);
        const width = W * low.s;
        ctx.drawImage(source, 0, (UP - h - step) * res, art.width, step * res, low.x - width / 2, high.y, width, low.y - high.y + 0.8);
      }
    }
    const head = at(46, thick);
    drawDaze(ctx, head.x, head.y - 22 * head.s, 24 * head.s, this.time, this.crash);
    ctx.restore();
  }

  scale() {
    return this.view.F / this.back;
  }

  feetY() {
    const v = this.view;
    return v.hy + (this.baseEye * v.F) / this.back;
  }

  across(o, inset = 0) {
    const x = this.x + (this.lane * LANE_W - this.x) * 0.5;
    const trim = Math.min(inset, (o.x1 - o.x0) * 0.15);
    return x + HALF > o.x0 + trim && x - HALF < o.x1 - trim;
  }

  hits(o, lo, hi) {
    if (o.z > HIT_Z || o.z + o.d < -HIT_Z || !this.across(o, INSET)) return false;
    return lo + SOFT < o.y1 && hi - SOFT > o.y0;
  }

  tick(h) {
    const runner = this.runner;
    if (this.state === 'ready') {
      this.world.update(h, 150);
      this.scroll += 150 * h;
      runner.update(h, 150);
      return;
    }
    if (this.state === 'over') {
      this.coast -= this.coast * Math.min(1, 6 * h);
      this.world.update(h, this.coast);
      this.scroll += this.coast * h;
      return;
    }
    if (this.state !== 'playing') return;

    this.speed = speedAt(this.dist);
    this.dist += this.speed * h;
    this.scroll += this.speed * h;
    this.world.update(h, this.speed);
    this.x += (this.lane * LANE_W - this.x) * Math.min(1, SHIFT * h);

    this.wary = Math.max(0, this.wary - h);
    this.stumble = Math.max(0, this.stumble - h);
    this.slideTimer = Math.max(0, this.slideTimer - h);
    runner.setSlide(this.slideHeld || this.slideTimer > 0);
    let low = false;
    for (const o of this.spawner.obstacles) {
      if (o.kind === 'gate' && o.z < 46 && o.z + o.d > 0 && this.across(o)) {
        low = true;
        break;
      }
    }
    runner.update(h, this.speed, low);
    this.spawner.update(h, this.speed, this.dist);
    if (runner.slid) {
      audio.sfx('slide');
      this.slides++;
    }

    const box = runner.box();
    const lo = -(box.y + box.h);
    const hi = -box.y;
    this.track.power.update(h);
    this.spawnPickup();
    if (this.track.power.has('magnet')) this.pullCoins(h, lo, hi);
    for (const o of this.spawner.obstacles) {
      if (o.neutral) continue;
      if (o.kind === 'drone' && runner.sliding && o.z < REACH && o.z + o.d > -REACH && this.across(o)) o.slidUnder = true;
      if (this.hits(o, lo, hi)) {
        if (this.bump(o)) continue;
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
      if (!o.passed && o.z + o.d < -REACH) {
        o.passed = true;
        if (o.main) this.dodged++;
        if (o.slidUnder) this.track.droneSlides++;
      }
    }
    for (const c of this.spawner.coins) {
      if (c.taken || Math.abs(c.z) > 22 || Math.abs(c.x - this.x) > LANE_W * 0.5) continue;
      const top = c.pk ? Math.max(hi, PICKUP_UP) : hi;
      if (c.up < lo - 8 || c.up > top + 8) continue;
      c.taken = true;
      if (c.pk) {
        this.track.power.collect(c.pk);
        this.fx.collect(c.pk, this.viewW / 2 + (c.x - this.camPos) * this.scale(), this.feetY() - c.up * this.scale(), 18 * this.scale(), c.pk === 'multiplier' ? `x${this.track.power.mult}` : '');
        this.particles.emit(this.viewW / 2 + (c.x - this.camPos) * this.scale(), this.feetY() - c.up * this.scale(), 14, {
          s0: 60,
          s1: 220,
          l0: 0.3,
          l1: 0.6,
          z0: 2,
          z1: 5,
          color: POWERUPS[c.pk].colour
        });
        continue;
      }
      this.coins++;
      if (!runner.grounded) this.track.airCoins++;
      audio.sfx('coin');
      const k = this.view.F / (this.back + c.z);
      this.pops.add(this.view.cx + (c.x - this.camPos) * k, this.view.hy + (this.baseEye - c.up) * k, 13 * k);
    }
    this.handlePowerEvents();
    this.emitScore();
  }

  frame(now) {
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    if (this.state !== 'paused') {
      this.time += dt;
      const steps = Math.max(1, Math.ceil(dt / STEP));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) this.tick(h);
      this.camPos += (this.x * LOOK - this.camPos) * Math.min(1, CAM_RATE * dt);
      this.particles.update(dt);
      this.pops.update(dt);
      const tilt = this.state === 'playing' ? clamp((this.lane * LANE_W - this.x) / (LANE_W * 0.6), -1, 1) : 0;
      this.lean += (tilt - this.lean) * Math.min(1, LEAN_RATE * dt);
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
      this.appear = Math.min(1, this.appear + dt * 2.5);
      this.shake = Math.max(0, this.shake - dt * 2.5);
      this.flash = Math.max(0, this.flash - dt * 2);
      this.powerClock += dt;
      if (this.state === 'playing' && this.powerClock > 0.1) {
        this.powerClock = 0;
        this.emitPower();
      }
    }
    this.draw();
    requestAnimationFrame(this.frame);
  }

  draw() {
    const ctx = this.ctx;
    const v = this.view;
    ctx.setTransform(this.pxScale, 0, 0, this.pxScale, 0, 0);
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake * 10, (Math.random() - 0.5) * this.shake * 10);
    }
    const speed = this.state === 'over' ? this.coast : this.state === 'ready' ? 150 : this.speed;
    v.p = this.world.p;
    v.x = this.camPos;
    v.eye = this.baseEye;
    v.time = this.time;
    v.back = this.back;
    v.scroll = this.scroll;
    this.paint();
    this.world.farX = 0;
    this.world.midX = 0;
    this.world.draw(ctx, 0);
    drawRoad(ctx, v);
    const list = this.spawner.obstacles;
    const coins = this.spawner.coins;
    const queue = this.queue;
    queue.length = 0;
    for (const o of list) queue.push(o);
    for (const c of coins) if (!c.taken) queue.push(c);
    const lateral = item => (item.x0 === undefined ? 0 : Math.abs((item.x0 + item.x1) / 2 - this.camPos));
    queue.sort((a, b) => b.z - a.z || lateral(b) - lateral(a));
    const behind = [];
    for (const item of queue) {
      if (item.z + (item.d || 0) <= 0) {
        behind.push(item);
        continue;
      }
      this.place(ctx, item);
    }
    if (this.runner.alive || this.state === 'over') this.drawRunner(ctx, speed);
    for (const item of behind) this.place(ctx, item);
    v.fade = 1;
    drawRush(ctx, v, speed);
    this.pops.draw(ctx, this.palette, v.cx + (this.x - this.camPos) * this.scale(), this.feetY() + (this.runner.y - 30) * this.scale());
    this.particles.draw(ctx);
    this.fx.draw(ctx);
    if (this.state !== 'over' && this.wary > 0) this.drawWarning(ctx);
    if (this.flash > 0) {
      ctx.globalAlpha = this.flash;
      ctx.fillStyle = this.palette.hazard;
      ctx.fillRect(-30, -30, v.w + 60, v.h + 60);
      ctx.globalAlpha = 1;
    }
  }

  drawWarning(ctx) {
    const v = this.view;
    const left = this.wary / WARY_TIME;
    const size = clamp(v.w * 0.045, 17, 26);
    const y = v.h * 0.3;
    ctx.save();
    ctx.globalAlpha = Math.min(1, this.wary * 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.font = `800 ${size}px ProductSansRegular, system-ui, sans-serif`;
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(30,20,0,0.75)';
    ctx.fillStyle = '#ffd23f';
    ctx.strokeText('Careful! One more bump and you are out', v.cx, y, v.w - 32);
    ctx.fillText('Careful! One more bump and you are out', v.cx, y, v.w - 32);
    const w = Math.min(180, v.w * 0.5);
    ctx.fillStyle = 'rgba(30,20,0,0.55)';
    ctx.fillRect(v.cx - w / 2, y + size, w, 6);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(v.cx - w / 2, y + size, w * left, 6);
    ctx.restore();
  }

  place(ctx, item) {
    this.view.fade = this.appear;
    item.z += this.back;
    if (item.pk) drawPickup3D(ctx, this.view, item);
    else if (item.kind) drawObstacle(ctx, this.view, item);
    else drawCoin(ctx, this.view, item);
    item.z -= this.back;
  }

  drawRunner(ctx, speed) {
    if (!this.runner.alive) {
      this.drawFallen(ctx, speed);
      return;
    }
    const v = this.view;
    const k = this.scale();
    const x = v.cx + (this.x - this.camPos) * k;
    const y = this.feetY();
    const lift = Math.max(0, -this.runner.y);
    ctx.save();
    ctx.globalAlpha = Math.max(0.08, 0.3 - lift / 600);
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(x, y, 20 * k * (1 - Math.min(0.4, lift / 400)), 5 * k, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    if (this.stumble > 0 && !this.reducedMotion) ctx.rotate(Math.sin((this.stumble / STUMBLE_TIME) * Math.PI * 3) * 0.16);
    const lean = this.lean;
    const power = this.track.power;
    const magnet = this.fx.aura('magnet');
    const shield = this.fx.aura('shield');
    const left = shield && !shield.out ? power.left.shield / power.span.shield : 1;
    const runner = this.runner;
    const slide = clamp(runner.vis, 0, 1);
    const bob = 3 * Math.cos(runner.clock) ** 2 * (1 - clamp(runner.airK, 0, 1)) * (1 - slide);
    const cy = -31 + slide * 12 - bob;
    const aura = front => {
      ctx.save();
      ctx.translate(0, runner.y);
      ctx.rotate(lean * 0.3);
      if (magnet) drawMagnet3D(ctx, 0, cy, 48 * magnet.scale, this.time, front, magnet.alpha);
      if (shield) {
        const r = (46 - slide * 7) * shield.scale;
        drawShield3D(ctx, 0, cy, r, this.time, left, front, shield.alpha);
        if (front) drawBreak(ctx, 0, cy, 46, POWERUPS.shield.colour, shield.out);
      }
      ctx.restore();
    };
    aura(false);
    this.runner.drawBack(ctx, this.palette, speed, this.time, this.look, lean);
    aura(true);
    ctx.restore();
  }
}