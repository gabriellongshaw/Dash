const done = new WeakSet();

export function scrollTabs(tabs) {
  if (!tabs || done.has(tabs)) return;
  done.add(tabs);
  tabs.classList.add('tabs-scroll');
  let first = true;

  const place = () => {
    const pill = tabs.querySelector('.tab-pill');
    const active = tabs.querySelector('.tab.active') || tabs.querySelector('.tab');
    if (!pill || !active) return;
    tabs.style.setProperty('--pill-x', `${active.offsetLeft}px`);
    tabs.style.setProperty('--pill-w', `${active.offsetWidth}px`);
    const left = tabs.scrollLeft;
    const view = tabs.clientWidth;
    const start = active.offsetLeft - 8;
    const end = active.offsetLeft + active.offsetWidth + 8;
    if (start < left || end > left + view) {
      const to = Math.max(0, active.offsetLeft - (view - active.offsetWidth) / 2);
      tabs.scrollTo({ left: to, behavior: first ? 'auto' : 'smooth' });
    }
    if (first) requestAnimationFrame(() => tabs.classList.add('tabs-ready'));
    first = false;
  };

  const edges = () => {
    const max = tabs.scrollWidth - tabs.clientWidth;
    tabs.classList.toggle('can-left', tabs.scrollLeft > 2);
    tabs.classList.toggle('can-right', tabs.scrollLeft < max - 2);
  };

  const update = () => {
    place();
    edges();
  };

  tabs.addEventListener('scroll', edges, { passive: true });
  new MutationObserver(update).observe(tabs, { attributes: true, attributeFilter: ['class'], subtree: true, childList: true });
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(update).observe(tabs);
  window.addEventListener('resize', update);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
  update();
}

export function scrollAllTabs(root = document) {
  root.querySelectorAll('.tabs').forEach(scrollTabs);
}