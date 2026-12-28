(() => {
  'use strict';
  const current = document.documentElement.dataset.release;
  const sw = navigator.serviceWorker;
  let registration, pending = '', deferred = false, applying = false, error = '';
  let panel, notice, reload, later, idle = 0;
  const pressed = new Set();
  const safe = () => !document.hidden && !pressed.size && !!window.canReload?.();
  const reset = () => { idle = 0; };

  function createPanel() {
    panel = document.createElement('div');
    panel.id = 'oni-update';
    panel.innerHTML = `<style>
      #oni-update { position:fixed; top:calc(env(safe-area-inset-top, 0px) + 8px);
        inset-inline:calc(env(safe-area-inset-left, 0px) + 8px) calc(env(safe-area-inset-right, 0px) + 8px);
        box-sizing:border-box; margin-inline:auto; max-width:420px; z-index:2147483646;
        background:#191634; border:2px solid #e86193; border-radius:12px; padding:6px 8px;
        box-shadow:0 5px 0 #080617; display:flex; align-items:center; gap:6px;
        color:#fff4db; text-align:left; font:700 14px/1.2 system-ui,sans-serif; }
      #oni-update[hidden] { display:none; }
      #oni-update div { flex:1; }
      #oni-update small { display:block; font:500 12px/1.3 system-ui,sans-serif; margin-top:2px; color:#e3d8fc; }
      #oni-update button { position:static; box-sizing:border-box; flex:none; min-height:44px; width:auto;
        background:#383159; color:#ffeff6; font:700 14px system-ui,sans-serif; border:0;
        border-radius:7px; cursor:pointer; padding:8px; touch-action:manipulation; }
      #oni-update button:last-child { background:#ffd279; color:#201334; }
    </style><div role="status">Update ready<small></small></div>
      <button type="button">Later</button><button type="button">Reload</button>`;
    notice = panel.querySelector('small');
    [later, reload] = panel.querySelectorAll('button');
    later.onclick = () => { deferred = true; refresh(); };
    reload.onclick = apply;
  }

  async function apply() {
    if (!pending || applying || !safe() || !panel) return;
    applying = later.disabled = reload.disabled = true;
    notice.textContent = 'Saving…';
    const recover = message => {
      applying = later.disabled = reload.disabled = false;
      error = message;
      reset();
      refresh();
    };
    try {
      if (typeof window.saveGame !== 'function' || await window.saveGame() === false) {
        return recover('Save failed. Retry.');
      }
      if (!safe()) return recover('Saved. Tap to reload.');
      notice.textContent = 'Reloading…';
      setTimeout(() => recover('Reload stalled. Retry.'), 8000);
      location.reload();
    } catch {
      recover('Update paused. Retry.');
    }
  }

  function refresh() {
    if (applying) return;
    if (!pending || deferred || document.hidden || !window.canReload?.()) {
      if (panel) panel.hidden = true;
      reset();
      return;
    }
    // Wait for fingers to lift before adding any new controls.
    if (!safe()) { reset(); return; }
    if (!panel) createPanel();
    const host = [...document.querySelectorAll('dialog[open]')].at(-1) || document.body;
    if (panel.parentNode !== host) host.append(panel);
    panel.hidden = false;
    if (!idle) idle = Date.now();
    const seconds = Math.ceil(30 - (Date.now() - idle) / 1000);
    const message = error || 'Reload in ' + seconds + 's';
    if (notice.textContent !== message) notice.textContent = message;
    if (!error && seconds <= 0) apply();
  }

  function ask() { sw.controller?.postMessage('oni-version'); }
  async function register() {
    const scope = new URL('./', location.href).href;
    const existing = await sw.getRegistration(scope);
    if (existing?.scope === scope && existing.active) return existing;
    return sw.register('./sw.js', { scope, updateViaCache: 'none' });
  }
  async function check(manual = true) {
    if (!current || !sw) return 'unsupported';
    if (manual) { deferred = false; reset(); refresh(); }
    if (pending && manual) return 'pending';
    try {
      registration ??= await register();
      ask();
      if (!navigator.onLine) return 'offline';
      if (registration.active) await registration.update();
      return pending || registration.installing || registration.waiting ? 'pending' : 'current';
    } catch {
      return 'failed';
    }
  }
  window.oniUpdates = { check, get pending() { return !!pending; } };
  if (!current || !sw) return;
  sw.addEventListener('controllerchange', ask);
  sw.addEventListener('message', event => {
    if (event.source !== sw.controller || !event.data?.oniRelease) return;
    const next = event.data.oniRelease === current ? '' : event.data.oniRelease;
    if (next === pending) return;
    pending = next;
    deferred = false;
    error = '';
    reset();
    refresh();
  });
  document.addEventListener('pointerdown', event => { pressed.add(event.pointerId); reset(); }, true);
  for (const name of ['pointerup', 'pointercancel']) {
    document.addEventListener(name, event => { pressed.delete(event.pointerId); reset(); }, true);
  }
  for (const name of ['keydown', 'wheel', 'focusin', 'scroll']) {
    document.addEventListener(name, reset, {capture:true, passive:true});
  }
  const poll = () => { if (!document.hidden) check(false); };
  document.addEventListener('visibilitychange', () => { reset(); pressed.clear(); refresh(); poll(); });
  window.addEventListener('pageshow', poll);
  window.addEventListener('online', poll);
  setInterval(poll, 60000);
  setInterval(refresh, 500);
  poll();
})();
