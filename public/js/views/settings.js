/* Settings: languages, study, appearance, AI, data. */
(() => {
  const A = window.App;
  const { h, icon, t } = A;

  /* Data protection: persistent storage and installing as an app (on iPhone this switches off Safari's 7-day cleanup) */
  function protection() {
    const status = h('b', null, '…');
    const box = h('div', { class: 'protect' },
      h('div', { class: 'set-row' },
        h('div', { class: 'set-label' }, h('b', null, t('set.storage')), h('small', null, t('set.storage_hint'))),
        h('div', { class: 'set-ctl' }, status)));
    const paint = (ok) => {
      status.textContent = t(ok ? 'set.storage_persist' : 'set.storage_best');
      status.className = ok ? 'ok-text' : 'muted';
    };
    (navigator.storage?.persisted?.() || Promise.resolve(false)).then(paint).catch(() => paint(false));
    if (A.install.standalone()) return box;
    if (A.install.available()) {
      box.append(h('button', { class: 'btn btn-soft btn-sm', type: 'button', onclick: async () => { await A.install.run(); A.route(); } }, icon('download', 16), t('set.install')));
    } else if (A.install.ios()) {
      box.append(h('p', { class: 'callout ios-hint' }, icon('info', 18), h('span', null, t('set.install_ios'))));
    }
    return box;
  }

  /* The backup file: everything in localStorage, plus pictures of your own (those found on the web are fetched
     again from where they came from) and recordings (from Anki decks), as data URLs */
  async function backup() {
    const data = JSON.parse(A.store.exportData());
    const media = {};
    for (const p of Object.values(data.pairs || {})) {
      for (const c of Object.values(p.cards || {})) {
        for (const k of [c.imgUrl ? '' : c.img, c.audio]) {
          if (!k || media[k]) continue;
          const blob = await A.idb.mediaGet(k);
          if (blob) media[k] = await new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = () => resolve(null); r.readAsDataURL(blob); });
        }
      }
    }
    for (const k of Object.keys(media)) if (!media[k]) delete media[k];
    if (Object.keys(media).length) data.media = media;
    A.download(`paralinum-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data));
  }

  /* FSRS fitted to your own answers (js/fsrs.js): a button, what it found, and the way back to the defaults */
  function fsrsRow(row) {
    const s = A.store.settings;
    const status = h('small', { class: 'muted d-block' });
    const btn = h('button', { class: 'btn btn-soft btn-sm', type: 'button' }, icon('sparkle', 16), t('fsrs.go'));
    const reset = h('button', { class: 'btn btn-ghost btn-sm', type: 'button', hidden: !s.fsrs },
      t('fsrs.reset'));
    const better = (f) => Math.max(0, Math.round((1 - f.after / f.before) * 100));
    const paint = () => {
      const f = A.store.settings.fsrs;
      status.textContent = f ? t('fsrs.own', { n: f.n, pct: better(f) }) : t('fsrs.default');
      reset.hidden = !f;
    };
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      status.textContent = t('fsrs.reading');
      try {
        const log = await A.idb.logAll(0);
        const r = await A.fsrs.fit(log, { onStep: (i, of) => { status.textContent = t('fsrs.working', { pct: Math.round((i / of) * 100) }); } });
        if (!r.ok && r.need) { status.textContent = t('fsrs.need', { n: r.reviews, need: r.need }); return; }
        if (!r.ok) { status.textContent = t('fsrs.no_better', { n: r.reviews }); return; }
        A.store.set({ fsrs: { w: r.w, n: r.reviews, before: Math.round(r.before * 10000) / 10000, after: Math.round(r.after * 10000) / 10000, at: Date.now() } });
        paint();
        A.toast(t('fsrs.done', { pct: better(r) }), 'ok');
      } catch (e) {
        console.error(e);
        status.textContent = t('fsrs.failed');
      } finally { btn.disabled = false; }
    });
    reset.addEventListener('click', () => { A.store.set({ fsrs: null }); paint(); A.toast(t('fsrs.back')); });
    paint();
    return row(t('fsrs.title'), t('fsrs.hint'), h('div', { class: 'fsrs-ctl' }, h('div', { class: 'row gap wrap' }, btn, reset), status));
  }

  /* Your own AI through MCP: the address to give it, how to connect it, and what to ask */
  function mcpCard() {
    const url = `${location.origin}/mcp`;
    const copy = h('button', { class: 'btn btn-primary btn-sm', type: 'button' }, icon('copy', 16), t('sync.copy'));
    copy.addEventListener('click', () => navigator.clipboard?.writeText(url).then(() => A.toast(t('sync.copied'))));
    const step = (who, how) => h('li', null, h('b', null, who), ' — ', how);
    return h('section', { class: 'set-card mcp-card' },
      h('h2', null, t('mcp.title')),
      h('p', { class: 'muted small' }, t('mcp.text')),
      h('div', { class: 'row gap mcp-url' },
        h('input', { class: 'input share-url', readonly: true, value: url, 'aria-label': t('mcp.address'), onfocus: (e) => e.target.select() }),
        copy),
      h('details', { class: 'mcp-how' },
        h('summary', null, t('mcp.how')),
        h('ul', { class: 'about-links' },
          step('Claude', t('mcp.claude')),
          step('ChatGPT', t('mcp.chatgpt')),
          step('Claude Code', h('code', null, `claude mcp add --transport http paralinum ${url}`)),
          step(t('mcp.others'), t('mcp.others_how')))),
      h('p', { class: 'small' }, h('b', null, t('mcp.try'))),
      h('ul', { class: 'about-links' }, ['mcp.ex1', 'mcp.ex2', 'mcp.ex3'].map((k) => h('li', null, t(k)))),
      h('p', { class: 'small muted safe-note' }, icon('info', 14), t('mcp.private')));
  }

  /* Counts per language, and a public JSON address for a GitHub portfolio. The write token stays on this device. */
  const STAT_KEY = 'ordkort.statcard';
  function statSaved() {
    try {
      const v = JSON.parse(localStorage.getItem(STAT_KEY) || 'null');
      return v?.id && v?.token ? v : null;
    } catch { return null; }
  }
  function learnedCard() {
    const rows = A.store.learnedByLang().map((r) => ({ ...r, name: A.langs.name(r.code) }));
    const max = Math.max(1, ...rows.map((r) => r.n));
    const total = rows.reduce((n, r) => n + r.n, 0);
    const saved = statSaved();
    const link = saved ? `${location.origin}/api/stats/${saved.id}` : '';
    const field = link
      ? h('input', { class: 'input stat-md', readonly: true, value: link, 'aria-label': t('set.stat_copy'), onfocus: (e) => e.target.select() })
      : null;
    const go = h('button', {
      class: 'btn btn-primary btn-sm', type: 'button', disabled: !rows.length && !saved,
    }, icon(saved ? 'refresh' : 'share', 16), t(saved ? 'set.stat_update' : 'set.stat_make'));
    const copy = link
      ? h('button', { class: 'btn btn-ghost btn-sm', type: 'button' }, icon('copy', 16), t('set.stat_copy'))
      : null;
    copy?.addEventListener('click', () => navigator.clipboard?.writeText(link).then(() => A.toast(t('set.stat_copied'), 'ok')));
    go.addEventListener('click', async () => {
      const body = JSON.stringify({ languages: rows });
      go.disabled = true;
      try {
        const have = statSaved();
        let res = have
          ? await A.ai.call('stats/' + have.id, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + have.token }, body })
          : null;
        if (!res || res.status === 401 || res.status === 404) {
          res = await A.ai.call('stats', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.id || !data.token) throw new Error('stats');
          localStorage.setItem(STAT_KEY, JSON.stringify({ id: data.id, token: data.token }));
        } else if (!res.ok) throw new Error('stats');
        A.toast(t('set.saved'), 'ok');
        A.route();
      } catch { A.toast(t('set.stat_fail'), 'error'); }
      finally { go.disabled = false; }
    });
    return h('section', { class: 'set-card', id: 'learned-card' },
      h('h2', null, t('set.learned')),
      h('p', { class: 'muted small' }, rows.length ? A.tn('set.learned_total', total) : t('set.learned_empty')),
      rows.length ? h('div', { class: 'lang-stats' }, rows.map((r) => h('div', { class: 'lang-stat' },
        h('b', { lang: r.code }, r.name),
        h('span', { class: 'lang-stat-n' }, String(r.n)),
        h('span', { class: 'lang-stat-bar' }, h('i', { style: `width:${Math.max(4, Math.round((r.n / max) * 100))}%` }))))) : null,
      h('p', { class: 'muted small' }, t('set.learned_hint')),
      link ? h('p', { class: 'muted small' }, t('set.stat_hint')) : null,
      field,
      h('div', { class: 'row gap wrap' }, go, copy));
  }

  A.views.settings = {
    leave() { A.look.unpreview(); }, // the sample's CSS is only for this page
    render(root) {
      const s = A.store.settings;
      const set = (patch, rerender = false) => { A.store.set(patch); if (rerender) A.route(); else A.toast(t('set.saved')); };

      // a control without a label of its own is named by its row, so a screen reader says what it switches
      const named = (control, label) => {
        const els = control?.matches?.('input,select,textarea') ? [control] : [...(control?.querySelectorAll?.('input,select,textarea') || [])];
        for (const el of els) if (!el.getAttribute('aria-label') && !el.labels?.length) el.setAttribute('aria-label', label);
        return control;
      };
      const row = (label, hint, control) => h('div', { class: 'set-row' },
        h('div', { class: 'set-label' }, h('b', null, label), hint ? h('small', null, hint) : null),
        h('div', { class: 'set-ctl' }, named(control, label)));
      const card = (title, ...rows) => h('section', { class: 'set-card' }, h('h2', null, title), rows);
      // two columns that fill on their own; in one column (a phone) `--o` puts the cards in the order of use
      const col = (...cards) => h('div', { class: 'set-col' }, cards);
      const at = (n, el) => { el.style.setProperty('--o', n); return el; };

      const toggle = (value, onChange) => {
        const c = h('input', { type: 'checkbox', class: 'switch', role: 'switch' });
        c.checked = !!value;
        c.addEventListener('change', () => onChange(c.checked));
        return c;
      };
      // a reminder to review at an hour of your choice, worked out on this device only (js/remind.js)
      const remindRow = () => {
        const r = { on: false, hour: 19, ...(s.remind || {}) };
        // on an iPhone what it can do is said at once: the icon shows the count, a notification cannot come
        const ios = A.install.ios();
        const blocked = r.on && 'Notification' in window && Notification.permission !== 'granted';
        const note = h('small', { class: 'muted d-block' }, blocked ? t('remind.denied') : ios ? t('remind.ios') : '');
        const hourSel = numSel(Array.from({ length: 24 }, (_, i) => i), r.hour, (v) => { r.hour = v; set({ remind: { ...r } }); A.remind.update(); });
        hourSel.disabled = !r.on;
        const sw = toggle(r.on, async (v) => {
          if (v) {
            const how = await A.remind.enable();
            if (how === 'unsupported' || how === 'denied') { sw.checked = false; note.textContent = t('remind.' + how); return; }
            note.textContent = t('remind.' + how);
          } else if (!ios) { note.textContent = ''; }
          r.on = v; hourSel.disabled = !v;
          set({ remind: { ...r } });
          if (!v) A.remind.disable(); else A.remind.update();
        });
        return row(t('set.remind'), [t('set.remind_hint'), note], h('div', { class: 'row gap' }, hourSel, sw));
      };
      const numSel = (values, value, onChange) => {
        const sel = h('select', { class: 'select narrow' }, values.map((v) => h('option', { value: v }, v)));
        sel.value = value;
        sel.addEventListener('change', () => onChange(+sel.value));
        return sel;
      };

      // what is left of the daily AI limit (the server counts by an anonymous fingerprint)
      const quotaEl = h('b', { class: 'quota-n' }, A.ai.quota ? `${A.ai.quota.left} / ${A.ai.quota.limit}` : '…');
      A.ai.limits().then((q) => { quotaEl.textContent = `${q.left} / ${q.limit}`; }).catch(() => { quotaEl.textContent = '—'; });

      const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
      file.addEventListener('change', async () => {
        const f = file.files?.[0];
        if (!f) return;
        try {
          const data = JSON.parse(await f.text());
          if (!(await A.confirm(t('set.import_q'), { ok: t('set.import') }))) return;
          A.store.importData(data);
          // pictures of your own and recordings that came with the backup (the others are fetched again from where they came from)
          for (const [k, url] of Object.entries(data.media || {})) {
            const m = /^data:((?:image\/(?:jpeg|png|webp))|(?:audio\/[a-z0-9.+-]+));base64,([A-Za-z0-9+/=]+)$/.exec(url);
            if (!/^[pa][0-9a-f]{24}$/.test(k) || !m || (k[0] === 'a') !== m[1].startsWith('audio/')) continue;
            const bin = atob(m[2]), bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            await A.idb.mediaPut(k, new Blob([bytes], { type: m[1] })).catch(() => {});
          }
          A.applyTheme();
          A.toast(t('set.imported'), 'ok');
          A.go('#/');
        } catch { A.toast(t('set.import_bad'), 'error'); }
        file.value = '';
      });

      const counts = A.store.pairs().reduce((n, p) => n + p.count, 0);

      root.append(
        h('section', { class: 'page-head' },
          A.rich(t('set.title'), 'h1'),
          h('p', { class: 'lede' }, t('set.lede'))),
        h('div', { class: 'set-grid' }, col(
          at(0, A.account.card()),
          at(0, learnedCard()),
          at(1, card(t('set.languages'),
            row(t('set.target'), t('set.target_hint'), (() => {
              const offered = A.langs.learn;
              const inList = offered.includes(s.target);
              const pick = (v) => { A.store.set({ target: v }); A.route(); };
              const otherWrap = h('div', { hidden: inList });
              const targetSel = A.langSelect(inList ? s.target : 'other', {
                only: offered,
                trailing: [{ value: 'other', label: t('onb.other') }],
                onChange: (v) => {
                  if (v === 'other') { otherWrap.hidden = false; return; }
                  pick(v);
                },
              });
              otherWrap.append(A.langSelect(inList ? offered[0] : s.target, {
                exclude: ['en', ...offered],
                onChange: pick,
              }));
              return h('div', { class: 'target-picks' }, targetSel, otherWrap);
            })()),
            (() => {
              const mine = new Map(A.store.pairs().map((p) => [p.target, p]));
              if (s.target && !mine.has(s.target)) mine.set(s.target, { target: s.target, count: 0, due: 0 });
              const list = [...mine.values()].sort((a, b) => A.langs.name(a.target).localeCompare(A.langs.name(b.target), 'en'));
              return h('div', { class: 'lang-manage' },
                h('div', { class: 'set-label' }, h('b', null, t('set.mine')), h('small', null, t('set.mine_hint'))),
                ...list.map((p) => h('div', { class: 'lang-manage-row' + (p.target === s.target ? ' on' : '') },
                  h('span', { class: 'pair-hello serif', lang: p.target }, A.langs.get(p.target).hello),
                  h('span', { class: 'pair-name' }, A.langs.name(p.target),
                    h('small', null, A.tn('n_words', p.count))),
                  h('button', {
                    class: 'icon-btn sm danger', type: 'button', title: t('set.remove_lang'), 'aria-label': t('set.remove_lang') + ' ' + A.langs.name(p.target),
                    onclick: async () => {
                      if (!(await A.confirm(t('set.remove_lang_q', { lang: A.langs.name(p.target) }), { ok: t('set.remove_lang'), danger: true }))) return;
                      A.store.removePair(p.target);
                      A.toast(t('set.removed_lang', { lang: A.langs.name(p.target) }));
                      A.route();
                    },
                  }, icon('trash', 16)))));
            })(),
            row(t('set.tr'), t('set.tr_hint'), (() => {
              const others = A.store.pairs().map((p) => p.target).filter((c) => c && c !== s.target);
              const sel = h('select', { class: 'select' },
                h('option', { value: 'en' }, A.langs.name('en')),
                ...others.map((c) => h('option', { value: c }, A.langs.name(c))));
              sel.value = others.includes(s.trLang) ? s.trLang : 'en';
              sel.addEventListener('change', () => set({ trLang: sel.value }));
              return sel;
            })()),
            row(t('set.also'), t('set.also_hint'), toggle(s.alsoLangs, (v) => set({ alsoLangs: v }))),
            (() => {
              const on = new Set(A.store.meanLangs());
              return h('div', { class: 'set-mean' },
                h('div', { class: 'set-label' }, h('b', null, t('set.mean_langs')), h('small', null, t('set.mean_langs_hint'))),
                h('ul', { class: 'xw-lang-list' }, A.store.meanLangChoices().map((code) => {
                  const L = A.langs.get(code);
                  return h('li', null, h('label', null,
                    h('input', {
                      type: 'checkbox', checked: on.has(code),
                      onchange: (e) => {
                        const next = new Set(A.store.meanLangs());
                        if (e.target.checked) next.add(code); else next.delete(code);
                        set({ meanLangs: A.store.meanLangChoices().filter((c) => next.has(c)) });
                      },
                    }),
                    h('span', { lang: code }, L.name),
                    L.name !== L.en ? h('small', null, L.en) : null));
                })));
            })())),
          at(6, card(t('set.ai'),
            h('p', { class: 'muted small' }, t('set.ai_hint')),
            row(t('set.quota'), t('set.quota_hint'), quotaEl),
            h('a', { class: 'link-btn small', href: '#/about' }, icon('info', 14), t('sync.how')))),
          at(8, mcpCard())),
        col(
          at(2, card(t('set.study'),
            row(t('set.direction'), null, (() => {
              const via = s.trLang && s.trLang !== 'en' && s.trLang !== s.target ? s.trLang : s.native;
              return A.segmented([
                { value: 'forward', label: `${s.target.toUpperCase()} → ${via.toUpperCase()}` },
                { value: 'reverse', label: `${via.toUpperCase()} → ${s.target.toUpperCase()}` },
                { value: 'mixed', label: t('set.mixed') },
              ], s.direction, (v) => set({ direction: v }));
            })()),
            row(t('set.grading'), t('set.grading_hint'), A.segmented([
              { value: 'two', label: t('set.grading_two') },
              { value: 'four', label: t('set.grading_four') },
            ], s.grading || 'two', (v) => set({ grading: v }))),
            fsrsRow(row),
            row(t('set.retention'), t('set.retention_hint'), (() => {
              const sel = h('select', { class: 'select narrow' }, [0.8, 0.85, 0.9, 0.95].map((v) => h('option', { value: v }, Math.round(v * 100) + '%')));
              sel.value = String(s.retention || 0.9);
              sel.addEventListener('change', () => set({ retention: +sel.value }));
              return sel;
            })()),
            row(t('set.new_per_day'), t('set.new_per_day_hint'), numSel([5, 10, 15, 20, 30, 50], s.newPerDay, (v) => set({ newPerDay: v }))),
            row(t('set.session'), null, numSel([10, 15, 20, 30, 50, 100], s.sessionSize, (v) => set({ sessionSize: v }))),
            row(t('set.goal'), t('set.goal_hint'), numSel([10, 20, 30, 50, 100, 200], s.goal || 20, (v) => set({ goal: v }))),
            row(t('set.batch'), t('set.batch_hint'), numSel([10, 20, 30], s.batch, (v) => set({ batch: v }))),
            row(t('set.autospeak'), t('set.autospeak_hint'), toggle(s.autoSpeak, (v) => set({ autoSpeak: v }))),
            row(t('set.auto_cover'), t('set.auto_cover_hint'), toggle(s.autoCover !== false, (v) => set({ autoCover: v }))),
            remindRow())),
          at(5, card(t('set.data'),
            h('p', { class: 'muted small' }, t('set.data_hint', { kb: A.store.usage(), n: counts })),
            protection(),
            h('div', { class: 'row gap wrap' },
              h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: backup }, icon('download', 16), t('set.export')),
              h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => file.click() }, icon('upload', 16), t('set.import')),
              h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => A.anki.exportAll() }, icon('anki', 16), t('anki.export_all')),
              file,
              h('button', {
                class: 'btn btn-ghost btn-sm', type: 'button',
                onclick: async () => { if (await A.confirm(t('set.clear_cache_q'))) { A.store.cacheClear(); A.toast(t('set.cache_cleared')); A.route(); } },
              }, icon('refresh', 16), t('set.clear_cache')),
              h('button', {
                class: 'btn btn-ghost btn-sm danger', type: 'button',
                onclick: async () => {
                  if (!(await A.confirm(t('set.reset_q'), { ok: t('set.reset'), danger: true }))) return;
                  try {
                    A.account.pause(true);
                    await A.account.clear();
                    A.store.resetAll();
                  } catch { A.toast(t('acct.offline'), 'error'); return; }
                  finally { A.account.pause(false); }
                  A.go('#/');
                },
              }, icon('trash', 16), t('set.reset')))))),
          // the theme and the card template together, across the whole width
          at(3, A.look.card({
            title: t('set.look'),
            before: row(t('set.theme'), null, A.segmented([
              { value: 'auto', label: t('set.theme_auto') },
              { value: 'light', label: t('set.theme_light') },
              { value: 'dark', label: t('set.theme_dark') },
            ], s.theme, (v) => { A.store.set({ theme: v }); A.applyTheme(); A.route(); })),
          }))));
      root.querySelector('.page-head h1').className = 'display';
    },
  };
})();
