/* A published deck (src/decks/library.js): #/lib/ID to add, vote on or report, and publishing from a deck. */
(() => {
  const A = window.App;
  const { h, icon, t } = A;
  const REASONS = ['adult', 'drugs', 'violence', 'hate', 'spam', 'wrong', 'other'];

  async function call(path, { method = 'GET', body, headers = {} } = {}) {
    const r = await A.ai.call(path, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
    if (A.ai.blocked(r)) throw new A.ai.AIError('blocked');
    const data = await r.json().catch(() => null);
    if (r.ok) return data;
    const e = new A.ai.AIError(r.status === 404 ? 'gone' : r.status === 429 ? 'rate' : r.status === 503 ? 'busy' : 'server');
    e.status = r.status;
    e.data = data;
    throw e;
  }

  /* ---------- #/lib/ID ---------- */
  A.views.lib = {
    render(root, [id]) {
      const card = h('div', { class: 'link-card share-open' }, A.loading(t('share.loading')));
      root.append(h('section', { class: 'link-page' }, card));
      call('library/' + encodeURIComponent(id)).then((r) => {
        const voted = h('span', { class: 'muted small' });
        const vote = (v) => async (e) => {
          e.currentTarget.parentElement.querySelectorAll('button').forEach((b) => { b.disabled = true; });
          try { await call(`library/${id}/vote`, { method: 'POST', body: { v } }); voted.textContent = t('lib.thanks'); } catch (err) { voted.textContent = A.ai.errorText(err); }
        };
        const extra = h('div', { class: 'lib-act' },
          h('div', { class: 'row gap center wrap' },
            h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: vote(1), 'aria-label': t('lib.up') }, '👍 ', String(r.up)),
            h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: vote(-1), 'aria-label': t('lib.down') }, '👎 ', String(r.down)),
            h('span', { class: 'muted small' }, t('lib.added', { n: r.adds })),
            voted),
          h('button', { class: 'link-btn small', type: 'button', onclick: () => report(id) }, icon('flag', 14), t('lib.report')));
        A.deckTools.offer(card, r.deck, {
          extra, src: 'lib',
          onAdded: (d) => { A.store.updateDeck(d.id, { lib: id }); call(`library/${id}/add`, { method: 'POST', body: {} }).catch(() => {}); },
        });
      }).catch((e) => {
        card.replaceChildren(
          h('div', { class: 'link-ico bad' }, icon('x', 30)),
          h('h1', { class: 'display sm' }, e.kind === 'gone' ? t('lib.gone') : A.ai.errorText(e)),
          h('a', { class: 'btn btn-ghost', href: '#/' }, t('deck.back')));
      });
    },
  };

  function report(id) {
    let why = '';
    const opts = h('div', { class: 'mode-list' }, REASONS.map((r) => h('label', { class: 'mode-row' },
      h('input', { type: 'radio', name: 'why', value: r, onchange: () => { why = r; send.disabled = false; } }),
      h('span', null, h('b', null, t('lib.why_' + r))))));
    const send = h('button', { class: 'btn btn-primary', type: 'button', disabled: true }, t('lib.report_send'));
    const m = A.modal({
      title: t('lib.report'),
      body: h('div', null, h('p', { class: 'muted small' }, t('lib.report_hint')), opts),
      actions: [h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => m.close() }, t('common.cancel')), send],
    });
    send.addEventListener('click', async () => {
      send.disabled = true;
      try { await call(`library/${id}/report`, { method: 'POST', body: { why } }); m.close(); A.toast(t('lib.reported'), 'ok'); } catch (e) { A.toast(A.ai.errorText(e), 'error'); send.disabled = false; }
    });
  }

  /* ---------- publishing a deck ---------- */
  function publish(d) {
    const s = A.store.settings;
    const cards = A.store.cards(d.id).sort((a, b) => a.created - b.created);
    if (cards.length < 5) { A.toast(t('lib.too_small'), 'error'); return; }
    const agree = h('input', { type: 'checkbox', class: 'switch', role: 'switch' });
    const go = h('button', { class: 'btn btn-primary', type: 'button', disabled: true }, t('lib.publish_go'));
    const box = h('div', null,
      h('p', null, t('lib.publish_text', { n: cards.length, from: A.langs.name(s.target), to: A.langs.name(s.native) })),
      h('ul', { class: 'about-links' }, ['rule_1', 'rule_2', 'rule_3'].map((k) => h('li', null, t('lib.' + k)))),
      h('label', { class: 'set-row' }, h('span', { class: 'set-label' }, h('b', null, t('lib.agree'))), agree));
    agree.addEventListener('change', () => { go.disabled = !agree.checked; });
    const m = A.modal({ title: t('lib.publish'), body: box, actions: [h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => m.close() }, t('common.cancel')), go] });
    go.addEventListener('click', async () => {
      go.disabled = true;
      box.replaceChildren(A.loading(t('lib.checking')));
      try {
        const r = await call('library', {
          method: 'POST',
          body: { deck: {
            title: A.deckTitle(d), emoji: d.emoji, level: d.level, group: d.group, target: s.target, native: s.native,
            cover: A.media.isCover(d.cover) ? d.cover : undefined, cover_by: A.media.isCover(d.cover) ? d.coverBy : undefined,
            words: cards.map((c) => ({ term: c.term, tr: c.tr, pos: c.pos, gram: c.gram, forms: c.forms, pron: c.pron, ex: c.ex, ex_tr: c.exTr, img_url: c.imgUrl || undefined, img_by: c.imgUrl ? c.imgBy : undefined })),
          } },
        });
        A.store.updateDeck(d.id, { pub: { id: r.id, token: r.token } });
        const url = `${location.origin}/#/lib/${r.id}`;
        const copy = h('button', { class: 'btn btn-soft btn-sm', type: 'button', onclick: () => navigator.clipboard?.writeText(url).then(() => A.toast(t('sync.copied'))) }, icon('copy', 16), t('sync.copy'));
        const native = navigator.share ? h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => navigator.share({ title: A.deckTitle(d), url }).catch(() => {}) }, icon('share', 16), t('share.send')) : null;
        box.replaceChildren(...[
          h('p', null, icon('check', 18), ' ', t('lib.published')),
          r.cover === false ? h('p', { class: 'muted small' }, t('lib.no_cover')) : null,
          h('input', { class: 'input share-url', readonly: true, value: url, onfocus: (e) => e.target.select() }),
          h('div', { class: 'row gap wrap lib-share' }, copy, native),
        ].filter(Boolean));
        go.replaceWith(h('a', { class: 'btn btn-primary', href: '#/lib/' + r.id, onclick: () => m.close() }, t('lib.open')));
      } catch (e) {
        box.replaceChildren(...[
          h('p', { class: 'error-text' }, e.status === 422 ? t('lib.refused') : e.status === 503 ? t('lib.check_busy') : A.ai.errorText(e)),
          e.status === 503 && e.data?.why ? h('p', { class: 'muted small' }, e.data.why) : null,
        ].filter(Boolean));
        go.disabled = false;
      }
    });
  }

  async function unpublish(d) {
    if (!d.pub || !(await A.confirm(t('lib.unpublish_q'), { ok: t('lib.unpublish') }))) return;
    try {
      await call('library/' + d.pub.id, { method: 'DELETE', headers: { 'X-Lib-Token': d.pub.token } });
    } catch (e) { if (e.status !== 404) { A.toast(A.ai.errorText(e), 'error'); return; } }
    A.store.updateDeck(d.id, { pub: undefined });
    A.toast(t('lib.unpublished'), 'ok');
  }

  A.library = { publish, unpublish };
})();
