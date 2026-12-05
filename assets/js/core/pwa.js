let toast = null;

const FONT = new URL('../../fonts/ProductSans-Regular.ttf', import.meta.url).href;

const STYLE = `
@font-face{font-family:ProductSansRegular;src:url('${FONT}') format('truetype');font-display:swap}
.dash-update{--bg:#ffffff;--fg:#10261b;--meta:rgba(16,38,27,.7);--line:#d3eadc;--soft:#e3f4ea;--soft-hover:#cdecd9;--accent:#047857;--on-accent:#ffffff;--shadow:0 10px 30px rgba(16,185,129,.18),0 2px 8px rgba(16,38,27,.08);position:fixed;left:50%;bottom:max(16px,env(safe-area-inset-bottom));z-index:2147483647;box-sizing:border-box;display:flex;align-items:center;gap:14px;width:max-content;max-width:min(92vw,440px);padding:12px 12px 12px 18px;border:1px solid var(--line);border-radius:22px;background:var(--bg);color:var(--fg);box-shadow:var(--shadow);font-family:ProductSansRegular,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;transform:translate(-50%,0);animation:dashUpdateIn .45s cubic-bezier(.34,1.3,.5,1) backwards}
@media (prefers-color-scheme:dark){.dash-update{--bg:#14231c;--fg:#e8f7ef;--meta:rgba(232,247,239,.6);--line:#234134;--soft:#183226;--soft-hover:#204131;--accent:#10b981;--on-accent:#04170e;--shadow:0 10px 30px rgba(0,0,0,.45),0 2px 8px rgba(0,0,0,.3)}}
.dash-update.leaving{pointer-events:none;animation:dashUpdateOut .2s ease both}
.dash-update-text{display:flex;flex-direction:column;gap:2px;min-width:0}
.dash-update-title{font-size:.95rem;font-weight:700;line-height:1.2}
.dash-update-sub{font-size:.8rem;line-height:1.25;color:var(--meta)}
.dash-update-actions{display:flex;gap:6px;flex-shrink:0}
.dash-update button{box-sizing:border-box;min-height:36px;padding:0 16px;border:0;border-radius:999px;font:inherit;font-size:.88rem;font-weight:700;cursor:pointer;touch-action:manipulation;transition:background .2s ease,transform .15s ease}
.dash-update button:active{transform:scale(.97)}
.dash-update-apply{background:var(--accent);color:var(--on-accent)}
.dash-update-apply:disabled{opacity:.7;cursor:default}
.dash-update-later{background:var(--soft);color:var(--fg)}
.dash-update-later:hover{background:var(--soft-hover)}
@keyframes dashUpdateIn{from{opacity:0;transform:translate(-50%,16px) scale(.94)}to{opacity:1;transform:translate(-50%,0) scale(1)}}
@keyframes dashUpdateOut{from{opacity:1;transform:translate(-50%,0) scale(1)}to{opacity:0;transform:translate(-50%,12px) scale(.94)}}
@media (prefers-reduced-motion:reduce){.dash-update,.dash-update.leaving{animation:none}.dash-update button{transition:none}}
@media (max-width:380px){.dash-update{flex-direction:column;align-items:stretch;gap:10px;padding:14px}.dash-update-actions button{flex:1}}
`;

const make = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

function showUpdate(worker) {
  if (toast || !document.body || window.top !== window.self) return;
  const style = document.createElement('style');
  style.textContent = STYLE;
  toast = make('div', 'dash-update');
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  const text = make('div', 'dash-update-text');
  text.append(make('span', 'dash-update-title', 'Update available'), make('span', 'dash-update-sub', 'Reload to get the latest version.'));
  const apply = make('button', 'dash-update-apply', 'Reload');
  apply.type = 'button';
  apply.addEventListener('click', () => {
    apply.disabled = true;
    apply.textContent = 'Updating\u2026';
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
    worker.postMessage({ type: 'SKIP_WAITING' });
  });
  const dismiss = make('button', 'dash-update-later', 'Later');
  dismiss.type = 'button';
  dismiss.setAttribute('aria-label', 'Dismiss update notice');
  dismiss.addEventListener('click', () => {
    const node = toast;
    node.classList.add('leaving');
    const done = () => {
      node.remove();
      style.remove();
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) done();
    else setTimeout(done, 200);
  });
  toast.append(text, make('div', 'dash-update-actions'));
  toast.lastChild.append(apply, dismiss);
  document.head.append(style);
  document.body.append(toast);
}

function watch(reg) {
  const check = worker => {
    if (worker && worker.state === 'installed' && navigator.serviceWorker.controller) showUpdate(worker);
  };
  check(reg.waiting);
  reg.addEventListener('updatefound', () => {
    const worker = reg.installing;
    if (worker) worker.addEventListener('statechange', () => check(worker));
  });
}

export function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  const go = () =>
    navigator.serviceWorker
      .register(new URL('../../../sw.js', import.meta.url), { updateViaCache: 'none' })
      .then(watch)
      .catch(() => {});
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
}

registerServiceWorker();