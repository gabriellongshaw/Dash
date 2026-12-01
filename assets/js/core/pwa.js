let toast = null;

function showUpdate(worker) {
  if (toast || !document.body) return;
  toast = document.createElement('div');
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  Object.assign(toast.style, {
    position: 'fixed',
    left: '50%',
    bottom: 'max(16px, env(safe-area-inset-bottom))',
    transform: 'translateX(-50%)',
    zIndex: '2147483647',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 14px',
    borderRadius: '999px',
    background: '#10261b',
    color: '#ffffff',
    font: '600 14px/1.2 system-ui, sans-serif',
    boxShadow: '0 6px 24px rgba(0,0,0,.35)'
  });
  const text = document.createElement('span');
  text.textContent = 'Update ready';
  const apply = document.createElement('button');
  apply.type = 'button';
  apply.textContent = 'Reload';
  Object.assign(apply.style, { font: 'inherit', color: '#10261b', background: '#34d399', border: '0', borderRadius: '999px', padding: '6px 14px', cursor: 'pointer' });
  apply.addEventListener('click', () => {
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
    worker.postMessage({ type: 'SKIP_WAITING' });
  });
  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.textContent = 'Later';
  dismiss.setAttribute('aria-label', 'Dismiss update notice');
  Object.assign(dismiss.style, { font: 'inherit', color: '#ffffff', background: 'transparent', border: '0', padding: '6px 4px', cursor: 'pointer', opacity: '0.85' });
  dismiss.addEventListener('click', () => {
    toast.remove();
  });
  toast.append(text, apply, dismiss);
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