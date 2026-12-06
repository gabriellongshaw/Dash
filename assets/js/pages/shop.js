import { profile } from '../core/profile.js';
import { SKINS, CHARACTERS, HATS, WORLDS, findItem, resolveLook, resolveWorld } from '../core/cosmetics.js';
import { readPalette, onThemeChange, detectTouch, isDark } from '../core/theme.js';
import { drawRunnerTo, drawWorldTo, createScene, measureCanvas } from '../components/preview.js';
import { mountAccount, showToast, signInFlow } from '../components/account.js';
import { initPageFadeIn, navigateTo } from '../core/transition.js';
import { setCoins, setShown } from '../core/motion.js';
import { initGraphics } from '../core/graphics.js';
import { initAudio, audio } from '../core/audio.js';
import { mountSound } from '../components/sound.js';
import { mountVersion } from '../components/version.js';
import { powerBadgeSvg } from '../core/powericons.js';
import { MAX_LEVEL, POWERUPS, POWERUP_IDS, durationOf, upgradeCost } from '../core/powerups.js';
import { initGamepadNav } from '../core/controls.js';
import { scrollTabs } from '../core/scrolltabs.js';

const $ = id => document.getElementById(id);

const KINDS = ['skin', 'char', 'hat', 'world'];
const LISTS = { skin: SKINS, char: CHARACTERS, hat: HATS, world: WORLDS };
const TABS = [...KINDS, 'power'];

document.addEventListener('DOMContentLoaded', () => {
  detectTouch();
  initGraphics();
  initPageFadeIn();
  initGamepadNav();
  profile.init();
  initAudio(1);
  mountSound(document.querySelector('.shop-bar-right'), { first: true });
  mountAccount($('account'));
  mountVersion(document.querySelector('.shop-inner'), { href: '../announcements/' });

  const grid = $('item-grid');
  const actionBtn = $('action-btn');
  const previewCanvas = $('preview-canvas');
  const previewBox = $('shop-preview');
  const tabs = $('tabs');
  scrollTabs(tabs);
  const note = $('shop-note');
  let palette = readPalette();
  let kind = 'skin';
  let busy = false;
  const selected = { ...profile.state.equipped };

  const lookFor = () => resolveLook(selected);
  const themeFor = () => resolveWorld(selected.world);

  let scene;

  function setScene() {
    scene = createScene(themeFor(), isDark(), 7000);
    scene.bindSky(mode => {
      previewBox.dataset.sky = mode;
    });
  }

  setScene();

  const panes = {};
  const paneOf = () => panes[kind];
  let drawToken = 0;
  let cardSize = null;

  function drawCard(card, k, base, size) {
    const item = findItem(card.dataset.id);
    const canvas = card.querySelector('canvas');
    if (k === 'world') {
      drawWorldTo(canvas, item, isDark(), size);
      return;
    }
    const look = { ...base, hat: 'hat:none' };
    if (k === 'skin') look.skin = item;
    else if (k === 'char') look.char = item.id;
    else look.hat = item.id;
    drawRunnerTo(canvas, palette, look, { scale: 1, size });
  }

  function markDirty() {
    for (const k in panes) if (!panes[k].custom) panes[k].dirty = true;
  }

  function paintPane(pane, shouldContinue, schedule) {
    pane.dirty = false;
    const base = lookFor();
    const cards = [...pane.el.querySelectorAll('.item-card')];
    let i = 0;
    const step = () => {
      if (!shouldContinue()) return;
      const end = Math.min(i + 5, cards.length);
      for (; i < end; i++) drawCard(cards[i], pane.kind, base, cardSize);
      if (i < cards.length) schedule(step);
    };
    step();
  }

  function drawCards() {
    const pane = paneOf();
    if (!pane || !pane.dirty) return;
    const first = pane.el.querySelector('.item-canvas');
    if (!cardSize) cardSize = measureCanvas(first);
    const token = ++drawToken;
    paintPane(pane, () => token === drawToken && paneOf() === pane, requestAnimationFrame);
  }

  function buildPane(k) {
    const el = document.createElement('div');
    el.className = 'item-pane';
    LISTS[k].forEach((item, index) => {
      const card = document.createElement('button');
      card.className = 'item-card';
      card.dataset.id = item.id;
      card.style.setProperty('--n', index);
      const canvas = document.createElement('canvas');
      canvas.className = 'item-canvas';
      const name = document.createElement('span');
      name.className = 'item-name';
      name.textContent = item.name;
      const tag = document.createElement('span');
      tag.className = 'item-tag';
      card.append(canvas, name, tag);
      card.addEventListener('click', () => {
        const k = item.id.split(':')[0];
        const before = selected[k];
        selected[k] = item.id;
        if (k === 'world' && before !== item.id) setScene();
        markDirty();
        refresh();
      });
      el.appendChild(card);
    });
    grid.appendChild(el);
    return { el, kind: k, dirty: true };
  }

  function buildPowerPane() {
    const el = document.createElement('div');
    el.className = 'power-pane';
    el.setAttribute('role', 'list');
    const rows = {};
    for (const id of POWERUP_IDS) {
      const def = POWERUPS[id];
      const card = document.createElement('div');
      card.className = 'power-card';
      card.setAttribute('role', 'listitem');
      card.style.setProperty('--tint', def.colour);
      const icon = document.createElement('span');
      icon.className = 'power-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = powerBadgeSvg(id, 52);
      const name = document.createElement('span');
      name.className = 'power-name';
      name.textContent = def.name;
      const blurb = document.createElement('span');
      blurb.className = 'power-blurb';
      blurb.textContent = def.blurb;
      const levels = document.createElement('span');
      levels.className = 'power-levels';
      for (let i = 0; i < MAX_LEVEL; i++) levels.appendChild(document.createElement('i'));
      const detail = document.createElement('span');
      detail.className = 'power-detail';
      const buy = document.createElement('button');
      buy.className = 'secondary-button power-buy';
      buy.addEventListener('click', () => upgrade(id, buy));
      card.append(icon, name, buy, blurb, levels, detail);
      el.appendChild(card);
      rows[id] = { levels, detail, buy };
    }
    grid.appendChild(el);
    return { el, kind: 'power', rows, dirty: false, custom: true };
  }

  async function upgrade(id, button) {
    button.blur();
    if (busy) return;
    busy = true;
    const result = await profile.upgradePowerup(id);
    busy = false;
    if (result.ok) audio.sfx('buy');
    else {
      audio.sfx('error');
      showToast(result.reason === 'offline' ? 'Could not reach cloud saves. Try again.' : result.reason === 'max' ? 'Already at the top level.' : 'Not enough coins.');
    }
    refresh();
  }

  function refreshPower(pane) {
    const { coins, powerups } = profile.state;
    setCoins($('wallet'), coins);
    for (const id of POWERUP_IDS) {
      const row = pane.rows[id];
      const level = powerups[id];
      row.levels.querySelectorAll('i').forEach((bar, i) => bar.classList.toggle('on', i < level));
      const now = durationOf(id, level);
      const cost = upgradeCost(level);
      row.detail.textContent = cost === null ? `Level ${level} (max) \u00b7 lasts ${now}s` : `Level ${level} \u00b7 lasts ${now}s, ${durationOf(id, level + 1)}s next`;
      row.buy.replaceChildren();
      row.buy.disabled = false;
      row.buy.removeAttribute('aria-disabled');
      if (cost === null) {
        row.buy.textContent = 'Maxed';
        row.buy.disabled = true;
      } else {
        const dot = document.createElement('span');
        dot.className = 'coin-dot';
        row.buy.append(dot, String(cost));
        row.buy.setAttribute('aria-label', `Upgrade ${POWERUPS[id].name} to level ${level + 1} for ${cost} coins`);
        if (coins < cost) row.buy.setAttribute('aria-disabled', 'true');
      }
    }
    setShown(note, profile.session.status === 'out');
  }

  function renderGrid() {
    for (const k in panes) panes[k].el.hidden = k !== kind;
    $('shop-action').hidden = kind === 'power';
    if (!panes[kind]) panes[kind] = kind === 'power' ? buildPowerPane() : buildPane(kind);
    panes[kind].el.hidden = false;
    grid.dataset.kind = kind;
    refresh();
  }

  function prebuildNext() {
    const k = KINDS.find(x => !panes[x]);
    if (!k) return;
    const idle = window.requestIdleCallback || (fn => setTimeout(fn, 300));
    idle(() => {
      if (!panes[k]) {
        const pane = buildPane(k);
        pane.el.hidden = k !== kind;
        panes[k] = pane;
        if (cardSize) paintPane(pane, () => true, idle);
      }
      prebuildNext();
    });
  }

  function refresh() {
    const pane = paneOf();
    if (!pane || grid.dataset.kind !== kind) return;
    if (pane.custom) {
      refreshPower(pane);
      return;
    }
    const { coins, equipped } = profile.state;
    setCoins($('wallet'), coins);
    pane.el.querySelectorAll('.item-card').forEach(card => {
      const item = findItem(card.dataset.id);
      const owned = profile.owns(item.id);
      const isEquipped = equipped[kind] === item.id;
      card.classList.toggle('selected', selected[kind] === item.id);
      card.classList.toggle('equipped', isEquipped);
      const tag = card.querySelector('.item-tag');
      tag.replaceChildren();
      if (isEquipped) tag.textContent = 'Equipped';
      else if (owned) tag.textContent = 'Owned';
      else {
        const dot = document.createElement('span');
        dot.className = 'coin-dot';
        tag.append(dot, String(item.price));
      }
    });
    const parts = [];
    if (selected.char !== 'char:bot') parts.push(findItem(selected.char).name);
    parts.push(findItem(selected.skin).name);
    if (selected.hat !== 'hat:none') parts.push(findItem(selected.hat).name);
    $('preview-name').textContent = parts.join(' · ');
    $('preview-world').textContent = findItem(selected.world).name;
    const item = findItem(selected[kind]);
    const owned = profile.owns(item.id);
    actionBtn.disabled = false;
    if (equipped[kind] === item.id) {
      actionBtn.textContent = 'Equipped';
      actionBtn.disabled = true;
    } else if (owned) {
      actionBtn.textContent = 'Equip';
    } else if (coins >= item.price) {
      actionBtn.textContent = 'Buy for ' + item.price;
    } else {
      actionBtn.textContent = 'Need ' + (item.price - coins) + ' more coins';
      actionBtn.disabled = true;
    }
    setShown(note, profile.session.status === 'out');
    drawCards();
  }

  actionBtn.addEventListener('click', async () => {
    actionBtn.blur();
    if (busy) return;
    const item = findItem(selected[kind]);
    busy = true;
    const bought = !profile.owns(item.id);
    if (bought) {
      const result = await profile.buy(item.id);
      if (!result.ok) {
        audio.sfx('error');
        showToast(result.reason === 'offline' ? 'Could not reach cloud saves. Try again.' : 'Not enough coins.');
        busy = false;
        refresh();
        return;
      }
    }
    if (profile.equip(item.id)) audio.sfx(bought ? 'buy' : 'equip');
    else {
      audio.sfx('error');
      showToast('Could not reach cloud saves. Try again.');
    }
    busy = false;
  });

  const tabButtons = [...document.querySelectorAll('.tab')];
  let renderToken = 0;
  tabButtons.forEach(tab => {
    tab.addEventListener('click', () => {
      if (kind === tab.dataset.kind) return;
      kind = tab.dataset.kind;
      tabs.style.setProperty('--i', TABS.indexOf(kind));
      tabButtons.forEach(t => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', active);
      });
      const token = ++renderToken;
      requestAnimationFrame(() =>
        setTimeout(() => {
          if (token === renderToken) renderGrid();
        }, 0)
      );
    });
  });

  $('note-signin').addEventListener('click', () => signInFlow());
  $('back-btn').addEventListener('click', () => navigateTo('../'));

  profile.subscribe(() => {
    const { equipped } = profile.state;
    let worldChanged = false;
    for (const k of KINDS) {
      if (!profile.owns(selected[k])) {
        selected[k] = equipped[k];
        if (k === 'world') worldChanged = true;
      }
    }
    if (worldChanged) setScene();
    markDirty();
    refresh();
  });

  onThemeChange(() => {
    palette = readPalette();
    setScene();
    markDirty();
    drawCards();
  });

  document.querySelectorAll('.button, .secondary-button, .leave-button').forEach(el => {
    el.addEventListener('touchstart', () => el.classList.add('hover'), { passive: true });
    const remove = () => el.classList.remove('hover');
    el.addEventListener('touchend', remove, { passive: true });
    el.addEventListener('touchcancel', remove, { passive: true });
  });

  window.addEventListener('resize', () => {
    cardSize = null;
    markDirty();
    drawCards();
  });

  let last = performance.now();
  let time = 0;
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    time += dt;
    last = now;
    scene.update(dt, 260);
    drawRunnerTo(previewCanvas, palette, lookFor(), { scale: 1.7, time, clock: time * 11, scene });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  renderGrid();
  prebuildNext();
});