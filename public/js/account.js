/* Email login. The account on the server is the copy of the cards, progress and practice words.
   This browser keeps a session token and a working copy, and writes every change back. */
(() => {
  const A = window.App;
  const KEY = 'ordkort.account';
  let session = null;
  let quiet = false;
  let timer = null;
  let sending = null;

  function load() {
    try { session = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { session = null; }
    if (!session?.token || !session.id) session = null;
  }
  function saveSession() {
    try {
      if (session) localStorage.setItem(KEY, JSON.stringify({ token: session.token, id: session.id, email: session.email, v: session.v || 0 }));
      else localStorage.removeItem(KEY);
    } catch { /* storage blocked */ }
  }
  const signedIn = () => !!session?.token;

  async function call(path, opts = {}) {
    const headers = { ...(opts.headers || {}) };
    if (session?.token) headers.Authorization = 'Bearer ' + session.token;
    const res = await A.ai.call(path, { ...opts, headers });
    if (res.status === 401 && path !== 'auth/login' && path !== 'auth/register') {
      session = null;
      saveSession();
      A.route?.();
    }
    return res;
  }
  async function read(res) {
    try { return await res.json(); } catch { return {}; }
  }

  async function sign(path, email, password) {
    const res = await call(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await read(res);
    if (!res.ok) {
      const err = new Error(data.error || 'bad');
      err.kind = data.error || 'bad';
      throw err;
    }
    session = { token: data.token, id: data.id, email: data.email, v: 0 };
    saveSession();
    return session;
  }

  async function pull() {
    const res = await call('account');
    if (res.status === 401) return null;
    if (!res.ok) throw new Error('account');
    return read(res);
  }
  /* The server wins. An account with nothing in it yet takes what is already on this device, once. */
  async function adopt() {
    const remote = await pull();
    if (!remote || !session) return;
    session.v = remote.v || 0;
    saveSession();
    if (remote.d?.settings || (remote.d?.pairs && Object.keys(remote.d.pairs).length)) {
      quiet = true;
      try { A.store.install(remote.d); } finally { quiet = false; }
      return;
    }
    if (A.store.ready) await push();
  }
  async function push(retry = true) {
    if (!session || quiet) return;
    if (sending) return sending;
    const snap = A.store.snapshot();
    if (!snap.settings && !Object.keys(snap.pairs || {}).length) return;
    const job = (async () => {
      const res = await call('account', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ v: session.v || 0, d: snap }),
      });
      const data = await read(res);
      if (res.status === 409 && retry) return { retry: true, data };
      if (!res.ok) throw new Error(data.error || 'account');
      session.v = data.v;
      saveSession();
      return null;
    })();
    sending = job;
    try {
      const result = await job;
      if (!result?.retry) return;
      session.v = result.data.v || 0;
      if (result.data.d) {
        quiet = true;
        try { A.store.merge(result.data.d); } finally { quiet = false; }
      }
      saveSession();
      sending = null;
      return push(false);
    } finally {
      if (sending === job) sending = null;
    }
  }
  function watch() {
    A.store.onChange(() => {
      if (!session || quiet) return;
      clearTimeout(timer);
      timer = setTimeout(() => push().catch(() => A.toast?.(A.t('acct.offline'), 'error')), 800);
    });
  }
  async function clear() {
    if (!session) return;
    const res = await call('account', { method: 'DELETE' });
    if (res.status === 401) return;
    if (!res.ok) throw new Error('account');
    session.v = 0;
    saveSession();
  }
  async function logout() {
    quiet = true;
    try { await call('auth/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }); } catch { /* already signed out */ }
    session = null;
    saveSession();
    A.store.resetAll();
    quiet = false;
    location.hash = '#/';
    A.route();
  }

  function errorText(e) {
    return A.t({
      bad_email: 'acct.bad_email',
      weak: 'acct.weak',
      email_taken: 'acct.taken',
      bad_login: 'acct.bad_login',
      slow_down: 'acct.slow',
    }[e?.kind] || 'acct.offline');
  }

  function screen(root) {
    const { h, t } = A;
    let mode = 'login';
    const email = h('input', { class: 'input', type: 'email', autocomplete: 'username', placeholder: t('acct.email'), 'aria-label': t('acct.email') });
    const password = h('input', { class: 'input', type: 'password', autocomplete: 'current-password', placeholder: t('acct.password'), 'aria-label': t('acct.password') });
    const msg = h('p', { class: 'error-text', hidden: true });
    const go = h('button', { class: 'btn btn-primary btn-lg', type: 'submit' }, t('acct.login'));
    const swap = h('button', { class: 'link-btn', type: 'button' }, t('acct.need'));
    const form = h('form', { class: 'acct-form' },
      h('h1', { class: 'display sm' }, 'paralinum'),
      h('p', { class: 'muted' }, t('acct.lede')),
      email, password, msg, go, swap);
    const draw = () => {
      go.textContent = t(mode === 'login' ? 'acct.login' : 'acct.register');
      swap.textContent = t(mode === 'login' ? 'acct.need' : 'acct.have');
      password.autocomplete = mode === 'login' ? 'current-password' : 'new-password';
    };
    swap.addEventListener('click', () => { mode = mode === 'login' ? 'register' : 'login'; msg.hidden = true; draw(); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      msg.hidden = true;
      go.disabled = true;
      try {
        await sign(mode === 'login' ? 'auth/login' : 'auth/register', email.value.trim(), password.value);
        await adopt();
        A.route();
      } catch (err) {
        msg.hidden = false;
        msg.textContent = errorText(err);
      } finally { go.disabled = false; }
    });
    draw();
    root.replaceChildren(h('div', { class: 'onb' }, h('section', { class: 'onb-step acct' }, form)));
  }

  function card() {
    const { h, icon, t } = A;
    if (!session) return h('section', { class: 'set-card' });
    const copy = h('button', { class: 'btn btn-ghost btn-sm', type: 'button' }, icon('copy', 16), t('acct.copy'));
    copy.addEventListener('click', () => navigator.clipboard?.writeText(session.id).then(() => A.toast(t('sync.copied'))));
    return h('section', { class: 'set-card' },
      h('h2', null, t('acct.title')),
      h('p', { class: 'muted small' }, t('acct.cloud')),
      h('p', null, session.email),
      h('div', { class: 'row gap wrap' },
        h('code', { class: 'code-show' }, session.id),
        copy,
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: logout }, icon('close', 16), t('acct.out'))));
  }

  A.account = { load, signedIn, adopt, watch, clear, logout, screen, card, pause: (v) => { quiet = v; } };
})();
