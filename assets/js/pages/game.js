import { Game } from '../components/game.js';
import { ThirdPersonGame } from '../components/thirdperson.js';
import { getMode, setMode } from '../core/mode.js';
import { controls, createInput, keyName } from '../core/controls.js';
import { onThemeChange, detectTouch } from '../core/theme.js';
import { profile } from '../core/profile.js';
import { resolveLook, resolveWorld } from '../core/cosmetics.js';
import { initPageFadeIn, navigateTo } from '../core/transition.js';
import { countTo, hideEl, setShown, showEl } from '../core/motion.js';
import { initGraphics } from '../core/graphics.js';
import { initAudio, audio } from '../core/audio.js';
import { mountSound } from '../components/sound.js';
import { ads } from '../core/ads.js';
import { mountPowerHud } from '../components/powerhud.js';
import { showToast, signInFlow } from '../components/account.js';
import { findAchievement } from '../core/achievements.js';

const $ = id => document.getElementById(id);

document.addEventListener('DOMContentLoaded', () => {
  detectTouch();
  initGraphics();
  initPageFadeIn();
  profile.init();
  initAudio(0.6);
  ads.init();
  $('pause-btn').before(mountSound(document.querySelector('.hud-right'), { className: 'icon-button', link: 'controls' }));

  const third = getMode() === 'third';
  document.body.classList.toggle('mode-third', third);
  const hintSub = $('start-hint').querySelector('.hint-sub');
  const mode = third ? 'third' : 'classic';
  const scheme = () => controls.touch(mode);
  const applyScheme = () => {
    document.body.dataset.touch = scheme();
  };
  applyScheme();
  const touchHint = () => {
    if (third) return scheme() === 'buttons' ? 'Use the buttons to move, jump and slide' : 'Swipe to move, jump or slide \u00b7 tap to jump';
    return scheme() === 'sides' ? 'Tap right to jump \u00b7 hold left to slide' : 'Tap to jump \u00b7 hold to slide';
  };
  if (third) {
    const touch = document.createElement('span');
    touch.className = 'touch-only';
    const desktop = document.createElement('span');
    desktop.className = 'desktop-only';
    hintSub.replaceChildren(desktop, touch);
  }
  const firstKey = name => keyName(controls.keys(name).find(Boolean) || '') || 'unbound';
  function renderHint() {
    const desktop = hintSub.querySelector('.desktop-only');
    const jump = `${firstKey('jump')} jump`;
    const slide = `${firstKey('slide')} slide`;
    desktop.textContent = third
      ? `${firstKey('left')} ${firstKey('right')} change lane \u00b7 ${jump} \u00b7 ${slide}`
      : `${jump} \u00b7 ${slide} \u00b7 double jump in the air`;
    hintSub.querySelector('.touch-only').textContent = touchHint();
    const start = $('start-hint').querySelector('.hint-title .desktop-only');
    if (start) start.textContent = `Press ${firstKey('jump')} to start`;
  }
  renderHint();
  controls.subscribe(() => {
    applyScheme();
    renderHint();
  });

  const scoreEl = $('score');
  const bestEl = $('best');
  const coinsEl = $('coins');
  const hint = $('start-hint');
  const pauseOverlay = $('pause-overlay');
  const overOverlay = $('over-overlay');
  let overReady = false;
  let overTimer = 0;
  let overToken = 0;
  let restarts = 0;
  let skipAd = false;
  let adBusy = false;
  let showDouble = null;
  const doubleBtn = $('double-btn');

  const powerHud = mountPowerHud($('power-hud'), $('power-live'));

  const bestOf = () => (third ? profile.state.bestThird : profile.state.best);
  bestEl.textContent = `Best ${bestOf()}`;

  const Engine = third ? ThirdPersonGame : Game;
  const game = new Engine($('game-canvas'), {
    best: bestOf(),
    getLook: () => resolveLook(profile.state.equipped),
    getWorld: () => resolveWorld(profile.state.equipped.world),
    getPowerLevels: () => profile.state.powerups,
    onPower: list => powerHud.update(list),
    hints: () => profile.state.best === 0 && profile.state.bestThird === 0,
    onScore(score, coins) {
      scoreEl.textContent = score;
      coinsEl.textContent = coins;
      if (score > 0) {
        scoreEl.classList.remove('bump');
        void scoreEl.offsetWidth;
        if (score % 50 === 0) scoreEl.classList.add('bump');
      }
    },
    onOver(result) {
      powerHud.clear();
      profile.recordRun({ ...result, mode: third ? 'third' : 'side' });
      bestEl.textContent = `Best ${bestOf()}`;
      showQuestNote();
      audio.duck(0.2);
      $('over-note').classList.toggle('hidden', profile.session.status !== 'out');
      renderSave();
      $('over-score').textContent = result.score;
      $('over-best').textContent = result.best;
      $('over-coins').textContent = result.coins;
      $('over-distance').textContent = `${result.meters} m`;
      $('over-badge').classList.toggle('hidden', !result.isBest);
      overReady = false;
      offerDouble(result);
      overTimer = setTimeout(() => {
        showEl(overOverlay);
        renderSave();
        if (result.isBest) audio.sfx('best');
        overReady = true;
        countTo($('over-score'), result.score, { duration: 850 });
        countTo($('over-best'), result.best, { duration: 850 });
        countTo($('over-coins'), result.coins, { duration: 700 });
        countTo($('over-distance'), result.meters, { duration: 850, suffix: ' m' });
      }, third ? 1400 : 800);
    }
  });

  const SAVE_TEXT = {
    offline: 'Score not saved. Could not reach your account.',
    'no-run': 'Score not saved. The run could not start on the server.',
    failed: 'Score not saved. Please check your connection.',
    rejected: 'Run not counted by the server.'
  };

  function renderSave() {
    const save = profile.session.save;
    const el = $('over-save');
    const text = save && save.status !== 'saving' && save.status !== 'saved' && save.status !== 'guest' ? SAVE_TEXT[save.status === 'failed' && save.reason === 'no-run' ? 'no-run' : save.status] : '';
    const detail = text && save.reason && save.reason !== 'no-run' ? ` (${save.reason})` : '';
    $('over-save-text').textContent = text ? text + detail : '';
    setShown(el, !!text && !overOverlay.classList.contains('hidden'));
  }

  function showQuestNote() {
    const ready = profile.readyQuests();
    $('over-quests').classList.toggle('hidden', ready === 0);
    $('over-quests-text').textContent = ready === 1 ? '1 quest ready to claim.' : `${ready} quests ready to claim.`;
  }

  function offerDouble(result) {
    overToken += 1;
    const token = overToken;
    showDouble = null;
    doubleBtn.classList.add('hidden');
    if (result.coins < 1 || !profile.canDouble) return;
    ads.reward({
      available(show) {
        if (token !== overToken) return;
        showDouble = show;
        $('double-text').textContent = `Watch an ad for +${result.coins}`;
        doubleBtn.classList.remove('hidden');
      },
      before: () => audio.duck(0),
      after: () => audio.duck(0.2),
      viewed() {
        skipAd = true;
        profile.doubleCoins().then(out => {
          if (out.ok && token === overToken) countTo($('over-coins'), result.coins + out.coins, { duration: 700 });
        });
      }
    });
  }

  function restart() {
    if (adBusy) return;
    restarts += 1;
    if (restarts < 2 || skipAd) {
      skipAd = false;
      startRun();
      return;
    }
    restarts = 0;
    adBusy = true;
    ads
      .interstitial({ before: () => audio.duck(0), after: () => audio.duck(0.2) })
      .then(() => {
        adBusy = false;
        startRun();
      });
  }

  function startRun() {
    clearTimeout(overTimer);
    overToken += 1;
    showDouble = null;
    doubleBtn.classList.add('hidden');
    overReady = false;
    hideEl(hint);
    hideEl(pauseOverlay);
    hideEl(overOverlay);
    audio.duck(0.6);
    powerHud.clear();
    profile.beginRun();
    game.start();
  }

  function pauseGame() {
    if (game.pause()) {
      showEl(pauseOverlay);
      audio.duck(0.25);
    }
  }

  const countdown = $('countdown');
  const countdownNum = $('countdown-num');
  const COUNT_FROM = 3;
  const COUNT_STEP = 800;
  let counting = false;
  let countTimer = 0;

  function stopCountdown() {
    clearTimeout(countTimer);
    counting = false;
    countdown.classList.add('hidden');
  }

  function resumeGame() {
    if (counting || game.state !== 'paused') return;
    hideEl(pauseOverlay);
    counting = true;
    countdown.classList.remove('hidden');
    let n = COUNT_FROM;
    const step = () => {
      if (n === 0) {
        stopCountdown();
        audio.duck(0.6);
        game.resume();
        return;
      }
      countdownNum.textContent = n;
      countdownNum.style.animation = 'none';
      void countdownNum.offsetWidth;
      countdownNum.style.animation = '';
      audio.sfx('click');
      n -= 1;
      countTimer = setTimeout(step, COUNT_STEP);
    };
    step();
  }

  function cancelCountdown() {
    stopCountdown();
    showEl(pauseOverlay);
  }

  function togglePause() {
    if (counting) cancelCountdown();
    else if (game.state === 'paused') resumeGame();
    else pauseGame();
  }

  let starting = false;

  function begin() {
    if (starting) return;
    if (!profile.connecting) {
      startRun();
      return;
    }
    starting = true;
    profile.whenReady().then(() => {
      starting = false;
      if (game.state === 'ready') startRun();
    });
  }

  function action() {
    if (game.state === 'ready') begin();
    else if (game.state === 'playing') game.jump();
    else if (game.state === 'over' && overReady) restart();
  }

  const SWIPE = 12;
  const QUICK_SLIDE = 260;
  const TAP_MOVE = 12;
  const TAP_TIME = 400;
  const DOMINANCE = 1.25;
  const touches = new Map();
  const sliding = new Set();
  const buttonHolds = new Set();

  function dropSlides() {
    for (const t of touches.values()) t.sliding = false;
    sliding.clear();
    buttonHolds.clear();
    $('btn-slide').classList.remove('held');
    game.slide(false);
  }

  function jumpNow() {
    if (game.state === 'playing') dropSlides();
    action();
  }

  if (third) {
    const canvas = $('game-canvas');
    const release = id => {
      const t = touches.get(id);
      touches.delete(id);
      if (t && t.sliding && ![...touches.values()].some(other => other.sliding)) {
        game.slide(false);
        if (performance.now() - t.at < QUICK_SLIDE) game.slide(true, true);
      }
      return t;
    };
    canvas.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (game.state !== 'playing') {
        action();
        return;
      }
      if (scheme() === 'buttons') return;
      canvas.setPointerCapture(e.pointerId);
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY, at: performance.now(), acted: false, drift: 0, sliding: false });
    });
    const swipe = (dx, dy, hold) => {
      const ax = Math.abs(dx) * DOMINANCE;
      const ay = Math.abs(dy);
      if (ax >= ay) game.move(dx < 0 ? -1 : 1);
      else {
        if (dy < 0) jumpNow();
        else if (hold) {
          game.slide(true);
          return 'slide';
        } else game.slide(true, true);
      }
      return 'done';
    };
    const track = e => {
      const t = touches.get(e.pointerId);
      if (!t) return;
      const dx = e.clientX - t.x;
      const dy = e.clientY - t.y;
      t.drift = Math.max(t.drift, Math.abs(dx), Math.abs(dy));
      if (t.acted || game.state !== 'playing' || Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return;
      t.acted = true;
      t.at = performance.now();
      t.sliding = swipe(dx, dy, true) === 'slide';
    };
    canvas.addEventListener('pointermove', track);
    if ('onpointerrawupdate' in window) canvas.addEventListener('pointerrawupdate', track);
    canvas.addEventListener('pointerup', e => {
      const t = release(e.pointerId);
      if (!t || t.acted || game.state !== 'playing') return;
      const quick = performance.now() - t.at < TAP_TIME;
      if (!quick) return;
      if (t.drift < TAP_MOVE) jumpNow();
      else swipe(e.clientX - t.x, e.clientY - t.y, false);
    });
    canvas.addEventListener('pointercancel', e => {
      release(e.pointerId);
    });
  } else {
    const canvas = $('game-canvas');
    const letGo = e => {
      if (!sliding.delete(e.pointerId) || sliding.size) return;
      game.slide(false);
    };
    canvas.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (scheme() === 'sides' && game.state === 'playing' && e.clientX < window.innerWidth / 2) {
        canvas.setPointerCapture(e.pointerId);
        sliding.add(e.pointerId);
        game.slide(true);
        return;
      }
      jumpNow();
    });
    canvas.addEventListener('pointerup', letGo);
    canvas.addEventListener('pointercancel', letGo);
  }

  function press(name) {
    if (name === 'jump') {
      if (game.state === 'paused') resumeGame();
      else action();
    } else if (name === 'slide') {
      game.slide(true);
    } else if (name === 'left' || name === 'right') {
      if (game.move) game.move(name === 'left' ? -1 : 1);
    } else if (name === 'pause') {
      if (game.state === 'playing' || game.state === 'paused' || counting) togglePause();
    } else if (name === 'camera') {
      switchView();
    }
  }

  function release(name) {
    if (name === 'slide') game.slide(false);
  }

  function switchView() {
    if (game.state === 'playing' || counting) return;
    setMode(third ? 'classic' : 'third');
    location.reload();
  }

  document.addEventListener('gesturestart', e => e.preventDefault());

  createInput({ press, release });
  document.addEventListener('game:controls-open', () => pauseGame && pauseGame());

  window.addEventListener('keydown', e => {
    if (controls.capturing) return;
    if (e.code === 'Enter' && game.state === 'over' && overReady) {
      e.preventDefault();
      restart();
    }
  });

  const slideBtn = $('btn-slide');
  slideBtn.addEventListener('pointerdown', e => {
    e.preventDefault();
    slideBtn.setPointerCapture(e.pointerId);
    slideBtn.classList.add('held');
    buttonHolds.add(e.pointerId);
    game.slide(true);
  });
  const releaseSlide = e => {
    if (!buttonHolds.delete(e.pointerId) || buttonHolds.size) return;
    slideBtn.classList.remove('held');
    game.slide(false);
  };
  slideBtn.addEventListener('pointerup', releaseSlide);
  slideBtn.addEventListener('pointercancel', releaseSlide);

  const move = (id, dir) => {
    $(id).addEventListener('pointerdown', e => {
      e.preventDefault();
      if (game.state === 'playing' && game.move) game.move(dir);
    });
  };
  move('btn-left', -1);
  move('btn-right', 1);

  $('btn-jump').addEventListener('pointerdown', e => {
    e.preventDefault();
    jumpNow();
  });

  $('pause-btn').addEventListener('click', e => {
    e.currentTarget.blur();
    togglePause();
  });

  $('resume-btn').addEventListener('click', e => {
    e.currentTarget.blur();
    resumeGame();
  });

  $('again-btn').addEventListener('click', e => {
    e.currentTarget.blur();
    restart();
  });

  doubleBtn.addEventListener('click', e => {
    e.currentTarget.blur();
    const show = showDouble;
    showDouble = null;
    doubleBtn.classList.add('hidden');
    if (show) show();
  });

  ['menu-btn', 'quit-btn', 'over-menu-btn'].forEach(id => {
    $(id).addEventListener('click', () => navigateTo('../'));
  });
  $('over-shop-btn').addEventListener('click', () => navigateTo('../shop/'));
  $('over-signin').addEventListener('click', () => signInFlow());
  $('over-quests-btn').addEventListener('click', () => navigateTo('../quests/'));

  profile.onUnlock(ids => {
    ids.forEach((id, i) => {
      const a = findAchievement(id);
      if (a) setTimeout(() => showToast(`Achievement: ${a.name} (+${a.reward} coins)`), i * 1800);
    });
  });

  profile.subscribe(() => {
    game.setLook(resolveLook(profile.state.equipped));
    game.setWorld(resolveWorld(profile.state.equipped.world));
    game.best = Math.max(game.best, bestOf());
    if (game.state !== 'playing') bestEl.textContent = `Best ${bestOf()}`;
    setShown($('over-note'), profile.session.status === 'out' && !overOverlay.classList.contains('hidden'));
    renderSave();
  });

  document.querySelectorAll('.button, .secondary-button, .leave-button, .icon-button').forEach(el => {
    el.addEventListener('touchstart', () => el.classList.add('hover'), { passive: true });
    const remove = () => el.classList.remove('hover');
    el.addEventListener('touchend', remove, { passive: true });
    el.addEventListener('touchcancel', remove, { passive: true });
  });

  window.addEventListener('resize', () => game.resize());
  onThemeChange(() => game.setPalette());
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    if (counting) cancelCountdown();
    else pauseGame();
  });
  document.addEventListener('contextmenu', e => e.preventDefault());
});