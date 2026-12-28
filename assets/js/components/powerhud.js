import { POWERUPS, POWERUP_IDS } from '../core/powerups.js';
import { powerBadgeSvg } from '../core/powericons.js';

export function mountPowerHud(box, live) {
  const chips = new Map();
  let seen = new Set();

  const say = text => {
    if (!live) return;
    live.textContent = text;
  };

  function build(id) {
    const def = POWERUPS[id];
    const chip = document.createElement('div');
    chip.className = 'power-chip';
    chip.style.setProperty('--tint', def.colour);
    const dot = document.createElement('span');
    dot.className = 'power-chip-dot';
    dot.innerHTML = powerBadgeSvg(id, 24);
    const name = document.createElement('span');
    name.className = 'power-chip-name';
    const time = document.createElement('span');
    time.className = 'power-chip-time';
    const bar = document.createElement('span');
    bar.className = 'power-chip-bar';
    const fill = document.createElement('i');
    bar.appendChild(fill);
    chip.append(dot, name, time, bar);
    return { chip, name, time, fill };
  }

  function leave(chip) {
    chip.classList.remove('low');
    chip.classList.add('leaving');
    chip.addEventListener('animationend', () => chip.remove(), { once: true });
    setTimeout(() => chip.remove(), 500);
  }

  function update(list) {
    const now = new Set(list.map(item => item.id));
    for (const item of list) {
      let entry = chips.get(item.id);
      if (!entry) {
        entry = build(item.id);
        chips.set(item.id, entry);
        box.appendChild(entry.chip);
      }
      entry.name.textContent = item.id === 'multiplier' ? `Score x${item.mult}` : POWERUPS[item.id].short;
      entry.time.textContent = `${Math.ceil(item.left)}s`;
      entry.fill.style.transform = `scaleX(${item.fraction})`;
      entry.chip.classList.toggle('low', item.left < 2.5);
      if (!seen.has(item.id)) say(`${POWERUPS[item.id].name} active`);
    }
    for (const id of POWERUP_IDS) {
      if (now.has(id) || !chips.has(id)) continue;
      leave(chips.get(id).chip);
      chips.delete(id);
      say(`${POWERUPS[id].name} ended`);
    }
    seen = now;
  }

  return {
    update,
    clear() {
      box.replaceChildren();
      chips.clear();
      seen = new Set();
    }
  };
}