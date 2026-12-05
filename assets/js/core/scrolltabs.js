const done = new WeakSet();
const FADE = 30;
const EDGE = 40;

export function scrollTabs(tabs) {
  if (!tabs || done.has(tabs)) return;
  done.add(tabs);
  tabs.classList.add('tabs-scroll');
  let first = true;
  let shown = null;

  const fade = () => {
    const max = tabs.scrollWidth - tabs.clientWidth;
    const far = max > 6;
    tabs.classList.toggle('tabs-fade', far);
    const left = far ? Math.min(FADE, Math.max(0, tabs.scrollLeft)) : 0;
    const right = far ? Math.min(FADE, Math.max(0, max - tabs.scrollLeft)) : 0;
    tabs.style.setProperty('--fade-l', `${Math.round(left)}px`);
    tabs.style.setProperty('--fade-r', `${Math.round(right)}px`);
  };

  const place = () => {
    const pill = tabs.querySelector('.tab-pill');
    const active = tabs.querySelector('.tab.active') || tabs.querySelector('.tab');
    if (!pill || !active) return;
    tabs.style.setProperty('--pill-x', `${active.offsetLeft}px`);
    tabs.style.setProperty('--pill-w', `${active.offsetWidth}px`);
    if (active !== shown) {
      shown = active;
      const left = tabs.scrollLeft;
      const view = tabs.clientWidth;
      const start = active.offsetLeft - EDGE;
      const end = active.offsetLeft + active.offsetWidth + EDGE;
      if (start < left || end > left + view) {
        const to = Math.max(0, active.offsetLeft - (view - active.offsetWidth) / 2);
        tabs.scrollTo({ left: to, behavior: first ? 'auto' : 'smooth' });
      }
    }
    if (first) requestAnimationFrame(() => tabs.classList.add('tabs-ready'));
    first = false;
  };

  const update = () => {
    place();
    fade();
  };

  tabs.addEventListener('scroll', fade, { passive: true });
  new MutationObserver(records => {
    if (records.some(r => r.target !== tabs)) update();
  }).observe(tabs, { attributes: true, attributeFilter: ['class'], subtree: true, childList: true });
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(update).observe(tabs);
  window.addEventListener('resize', update);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
  update();
}

export function scrollAllTabs(root = document) {
  root.querySelectorAll('.tabs').forEach(scrollTabs);
}