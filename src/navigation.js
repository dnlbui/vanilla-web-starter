import { catalog, render } from './views.js';
import { Modal, approveClose } from './modal.js';

export function navigation(app, controllers, { preview } = {}) {
  const root = document.querySelector('#app');
  const layers = document.querySelector('#modals');
  const { nodes } = catalog();
  const byId = id => nodes.find(node => node.id === id);
  const home = nodes.find(node => node.route === '/');
  const cache = new Map();
  const completed = new Set();
  const stack = [];
  let session = crypto.getRandomValues(new Uint32Array(3)).join('-');
  let current;
  let busy = false;
  let pending;
  let serial = 0;

  function url(state) {
    const route = state.items.map(entry => byId(entry.id).route).findLast(Boolean);
    return '#' + (route || byId(state.screen).route);
  }

  function mount(entry) {
    const { id } = entry;
    const Type = controllers[id] || Modal;
    const modal = cache.get(id) || new Type(byId(id), app);
    modal.keyId = entry.key;
    modal.trigger = document.activeElement;
    modal.layer.style.zIndex = 100 + stack.length;
    stack.at(-1)?.onPause?.();
    stack.push(modal);
    layers.append(modal.layer);
    if (cache.delete(id)) modal.onResume?.();
    else modal.open();
  }

  function sharedDepth(next) {
    if (next.screen !== current?.screen) return 0;
    let depth = 0;
    while (depth < stack.length && stack[depth].keyId === next.items[depth]?.key) depth++;
    return depth;
  }

  function show(next, result) {
    const depth = sharedDepth(next);
    let trigger;
    while (stack.length > depth) {
      const modal = stack.pop();
      trigger = modal.trigger;
      modal.layer.remove();
      if (modal.constructor.retention === 'keepAlive' && !modal.discard && !completed.has(modal.keyId)) {
        cache.set(modal.view.id, modal);
        modal.onPause?.();
      } else modal.onClose?.();
    }
    if (current?.screen !== next.screen) {
      root.replaceChildren(render(next.screen));
      root.querySelector(`[data-go="${next.screen}"]`)?.setAttribute('aria-current', 'page');
      app.screen(next.screen);
      window.scrollTo(0, 0);
    }
    current = next;
    for (const entry of next.items.slice(depth)) mount(entry);
    const active = stack.at(-1);
    root.inert = !!active;
    for (const modal of stack) modal.layer.inert = modal !== active;
    if (trigger && depth === stack.length) active?.onResume?.(result);
    const focus = trigger?.isConnected && !trigger.closest('[inert]') ? trigger :
      active?.panel.querySelector('[autofocus]') || active?.panel;
    focus?.focus({ preventScroll: true });
    document.title = (active?.view || byId(next.screen)).title + ' · Grove';
  }

  function visit(screen, items, replace = false) {
    const index = (current?.index ?? 0) + (replace ? 0 : 1);
    const state = { session, index, screen, items };
    if (!preview) history[replace ? 'replaceState' : 'pushState'](state, '', url(state));
    show(state);
  }

  function open(id) {
    if (busy || byId(id)?.kind !== 'modal' || stack.some(m => m.view.id === id)) return;
    visit(current.screen, [...current.items, { id, key: ++serial, parent: current.index }]);
  }

  async function go(id) {
    if (busy || byId(id)?.kind !== 'screen' || (current.screen === id && !stack.length)) return;
    busy = true;
    if (await approveClose(stack)) visit(id, []);
    busy = false;
  }

  // UI exits use the same entries as browser Back. No extra entries on cancel.
  async function close(scope = 'one', { result, complete = false, discard = false } = {}) {
    if (busy || !stack.length) return;
    busy = true;
    const count = scope === 'all' ? stack.length : 1;
    const leaving = stack.slice(-count);
    if (complete) {
      if (!leaving.every(item => item.clearDraft())) { busy = false; return; }
      for (const item of leaving) completed.add(item.keyId);
    } else if (!await approveClose(leaving, discard)) {
      busy = false;
      return;
    }
    const index = current.items.at(-count).parent;
    pending = { index, result };
    history.go(index - current.index);
  }

  function loadRoute() {
    const route = nodes.find(node => '#' + node.route === location.hash) || home;
    visit(route.kind === 'screen' ? route.id : home.id, [], true);
    if (route.kind === 'modal') open(route.id);
  }

  async function traverse({ state }) {
    if (pending && state?.session === session && state.index === pending.index) {
      show(state, pending.result);
      pending = null;
      busy = false;
      return;
    }
    if (busy) {
      // Another history gesture during the prompt must not bypass it.
      if (state?.session === session && !pending) {
        document.querySelector('dialog[open]')?.close('cancel');
      }
      return;
    }
    busy = true;
    const known = state?.session === session;
    const depth = known ? sharedDepth(state) : 0;
    if (known && state.index < current.index && stack.length && depth === stack.length) {
      busy = false;
      history.back();
      return;
    }
    if (!await approveClose(stack.slice(depth))) {
      if (known && history.state?.session === session && current.index !== history.state.index) {
        pending = { index: current.index };
        history.go(current.index - history.state.index);
      } else {
        history.replaceState(current, '', url(current));
        busy = false;
      }
      return;
    }
    busy = false;
    if (!known && state?.session) return visit(home.id, [], true);
    if (!known) return loadRoute();
    // A completed entry is a tombstone. Never recreate a submitted workflow.
    const cut = state.items.findIndex(item => completed.has(item.key));
    if (cut !== -1) {
      state.items = state.items.slice(0, cut);
      history.replaceState(state, '', url(state));
    }
    show(state);
  }

  function exit(action) {
    const top = stack.at(-1);
    if (top) close(top.constructor[action]);
  }
  if (preview) {
    visit(preview.screen || home.id, [], true);
    for (const id of preview.modals || []) open(id);
  } else {
    window.addEventListener('popstate', traverse);
    document.addEventListener('click', event => {
      const el = event.target.closest('button');
      if (!el || el.closest('dialog')) return;
      if (el.dataset.go) go(el.dataset.go);
      if (el.dataset.open) open(el.dataset.open);
      if (el.hasAttribute('data-back')) exit('back');
      if (el.hasAttribute('data-close')) exit('close');
      if (el.hasAttribute('data-discard')) close('one', { discard: true });
      if (el.hasAttribute('data-result')) close('one', { result: el.dataset.result });
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.repeat && !document.querySelector('dialog[open]')) exit('back');
    });
    loadRoute();
  }
  function reset() {
    // Call after clearing account data. Old history cannot restore this session.
    session = crypto.getRandomValues(new Uint32Array(3)).join('-');
    for (const modal of stack) modal.discard = true;
    for (const modal of cache.values()) modal.onClose?.();
    cache.clear();
    completed.clear();
    current = null;
    visit(home.id, [], true);
  }
  return { open, go, close, reset };
}
