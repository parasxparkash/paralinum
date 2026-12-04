/* English exam words: IELTS entries from Word Atlas, plus GRE and IELTS words from the Collins list. */
(() => {
  const A = window.App;
  const { h, icon, t } = A;
  const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const KNOWN = 'ordkort.words.known';
  const LANGS_KEY = 'ordkort.words.langs';

  let seq = 0;
  let trSeq = 0;
  let trCtrl = null;
  let chosen = null;
  let q = '';
  let limit = 60;
  let pack = null;
  let known = null;
  let dataP = null;
  let repaint = () => {};

  function knownSet() {
    if (known) return known;
    try { known = new Set(JSON.parse(localStorage.getItem(KNOWN) || '[]')); }
    catch { known = new Set(); }
    return known;
  }
  function writeKnown() {
    try { localStorage.setItem(KNOWN, JSON.stringify([...knownSet()])); } catch { /* storage full or blocked */ }
  }
  let deP = null;
  let deIndex = null;

  function loadWords() {
    if (!dataP) {
      dataP = fetch('/data/exam-words.json?v=2').then((r) => {
        if (!r.ok) throw new Error('words');
        return r.json();
      }).catch((e) => { dataP = null; throw e; });
    }
    return dataP;
  }
  function loadDe() {
    if (!deP) {
      deP = fetch('/data/de-words.json').then((r) => {
        if (!r.ok) throw new Error('de');
        return r.json();
      }).then((data) => { deIndex = indexDe(data.words || []); return data; }).catch((e) => { deP = null; throw e; });
    }
    return deP;
  }
  function normEn(s) {
    return String(s || '').toLowerCase().replace(/[.,!?;:"']/g, '').replace(/^(a|an|the|to)\s+/, '').trim();
  }
  function indexDe(list) {
    const m = new Map();
    for (const w of list) {
      for (const bit of String(w.alt || w.en || '').split(/[,;]/)) {
        const k = normEn(bit);
        if (k.length < 3) continue;
        const arr = m.get(k) || [];
        if (!arr.some((x) => x.w === w.w) && arr.length < 3) arr.push(w);
        m.set(k, arr);
      }
    }
    return m;
  }
  function hrefFor(lang, exam, lv, path) {
    const p = new URLSearchParams();
    if (lang === 'de') p.set('lang', 'de');
    if (lang !== 'de' && exam !== 'all') p.set('exam', exam);
    if (lv !== 'all') p.set('lv', lv);
    const qs = p.toString();
    return '#/words' + (path ? '/' + path : '') + (qs ? '?' + qs : '');
  }
  function knownKey(lang, word) { return lang + ':' + word.toLowerCase(); }
  function isKnown(lang, word) {
    const set = knownSet();
    return set.has(knownKey(lang, word)) || (lang === 'en' && set.has(word.toLowerCase()));
  }
  function langChoices() {
    const codes = [...A.langs.learn];
    for (const p of A.store.pairs()) {
      if (p.target && p.target !== 'en' && A.langs.has(p.target) && !codes.includes(p.target)) codes.push(p.target);
    }
    return codes;
  }
  function chosenLangs() {
    const offered = langChoices();
    if (!chosen) {
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(LANGS_KEY) || 'null'); } catch { /* ignore */ }
      if (Array.isArray(saved)) chosen = offered.filter((c) => saved.includes(c));
      else {
        const learning = [];
        for (const p of A.store.pairs()) {
          if (p.target && offered.includes(p.target) && !learning.includes(p.target)) learning.push(p.target);
        }
        const target = A.store.settings.target;
        if (!learning.length && offered.includes(target)) learning.push(target);
        chosen = learning.length ? learning : offered.slice(0, 1);
      }
    }
    return offered.filter((c) => chosen.includes(c));
  }
  function setChosen(code, on) {
    const next = new Set(chosenLangs());
    if (on) next.add(code); else next.delete(code);
    chosen = langChoices().filter((c) => next.has(c));
    try { localStorage.setItem(LANGS_KEY, JSON.stringify(chosen)); } catch { /* storage blocked */ }
  }
  function knownByLang() {
    const groups = new Map();
    for (const key of knownSet()) {
      const cut = key.indexOf(':');
      const code = cut > 0 ? key.slice(0, cut) : 'en';
      const word = cut > 0 ? key.slice(cut + 1) : key;
      if (!word) continue;
      const list = groups.get(code) || [];
      if (!list.includes(word)) list.push(word);
      groups.set(code, list);
    }
    for (const list of groups.values()) list.sort((a, b) => a.localeCompare(b));
    return [...groups.entries()].sort((a, b) => A.langs.name(a[0]).localeCompare(A.langs.name(b[0])));
  }
  function knownFile() {
    return {
      languages: knownByLang().map(([code, words]) => ({ code, name: A.langs.name(code), words })),
    };
  }
  function downloadKnown() {
    const blob = new Blob([JSON.stringify(knownFile(), null, 2) + '\n'], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: 'known.json' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }
  function knownList() {
    const rows = knownByLang();
    return h('section', { class: 'xw-known' },
      h('div', { class: 'xw-known-head' },
        h('h2', null, t('words.known_h')),
        h('button', { class: 'btn btn-ghost', type: 'button', onclick: downloadKnown }, t('words.known_save'))),
      rows.length
        ? h('ul', { class: 'xw-known-list' }, rows.map(([code, words]) =>
          h('li', { class: 'xw-known-row' },
            h('span', { class: 'xw-known-lang', lang: code }, A.langs.name(code)),
            h('span', { class: 'xw-known-words' }, words.map((word) =>
              h('a', {
                href: hrefFor(code === 'de' ? 'de' : 'en', 'all', 'all', encodeURIComponent(word)),
                lang: code,
              }, word))))))
        : h('p', { class: 'xw-known-empty muted' }, t('words.known_empty')));
  }
  function langList() {
    const on = new Set(chosenLangs());
    return h('fieldset', { class: 'xw-langs' },
      h('legend', null, t('words.langs')),
      h('ul', { class: 'xw-lang-list' }, langChoices().map((code) => {
        const L = A.langs.get(code);
        return h('li', null, h('label', null,
          h('input', {
            type: 'checkbox', checked: on.has(code),
            onchange: (e) => { setChosen(code, e.target.checked); repaint(); },
          }),
          h('span', { lang: code }, L.name),
          L.name !== L.en ? h('small', null, L.en) : null));
      })));
  }
  function englishOf(w, lang) {
    if (lang === 'en') return { w: w.w, def: w.def || w.zh || '', pos: w.pos || '' };
    const gloss = String(w.en || '').split(/[,;·(]/)[0].replace(/^(to|a|an|the)\s+/i, '').trim();
    return { w: gloss.split(/\s+/).slice(0, 3).join(' '), def: w.en || '', pos: w.pos || '' };
  }
  function cardTr(lang, english) {
    const key = A.store.norm(normEn(String(english).split(/[·;]/)[0]));
    if (key.length < 3) return '';
    const p = A.store.allPairs?.[`${lang}:en`];
    if (!p) return '';
    const terms = [];
    for (const c of Object.values(p.cards || {})) {
      const g = A.store.norm(String(c.tr || '').split(/[,;]/)[0]);
      if (g !== key) continue;
      if (c.term) terms.push(c.term);
      if (terms.length >= 2) break;
    }
    return terms.join(' · ');
  }
  function glossKey(w) {
    return normEn(String(w.en || w.def || '').split(/[,;·(]/)[0]);
  }
  function localTr(w, lang) {
    if (lang === 'en') return w.en || w.def || '';
    if (lang === 'de' && deIndex) {
      const key = w.def ? normEn(w.w) : glossKey(w);
      const hits = deIndex.get(key) || [];
      if (hits.length) return hits.map((x) => (x.g ? x.g + ' ' : '') + x.w).join(' · ');
    }
    return cardTr(lang, glossKey(w) || w.w);
  }
  function hideWord(text, word) {
    if (!text || !word) return text || '';
    const re = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'ig');
    return text.replace(re, '____');
  }
  function badges(w) {
    return h('span', { class: 'xw-meta' },
      w.lv ? h('span', { class: 'pill', title: w.est ? t('words.est') : null }, w.est ? w.lv + '*' : w.lv) : null,
      w.exams?.includes('i') ? h('span', { class: 'pill' }, 'IELTS') : null,
      w.exams?.includes('g') ? h('span', { class: 'pill' }, 'GRE') : null,
      w.topic ? h('span', { class: 'pill' }, w.topic) : null);
  }
  function matches(w, exam, lv, needle) {
    if (exam === 'ielts' && !w.exams?.includes('i')) return false;
    if (exam === 'gre' && !w.exams?.includes('g')) return false;
    if (lv !== 'all' && w.lv !== lv) return false;
    if (!needle) return true;
    return w.w.toLowerCase().includes(needle)
      || (w.def || '').toLowerCase().includes(needle)
      || (w.en || '').toLowerCase().includes(needle)
      || (w.zh || '').toLowerCase().includes(needle);
  }
  function select(words, exam, lv) {
    const needle = q.trim().toLowerCase();
    const list = words.filter((w) => matches(w, exam, lv, needle));
    if (!needle) {
      if (exam !== 'gre') return list;
      const order = { C2: 0, C1: 1, B2: 2, B1: 3, A2: 4, A1: 5 };
      return list.sort((a, b) => (order[a.lv] ?? 9) - (order[b.lv] ?? 9) || a.w.localeCompare(b.w));
    }
    const rank = (w) => {
      const x = w.w.toLowerCase();
      if (x === needle) return 0;
      if (x.startsWith(needle)) return 1;
      if (x.includes(needle)) return 2;
      return 3;
    };
    return list.sort((a, b) => rank(a) - rank(b) || a.w.localeCompare(b.w));
  }
  function saveWord(w, lang) {
    if (A.store.settings.target !== lang) { A.toast(t('words.need_lang', { lang: A.langs.name(lang) })); return; }
    const kind = lang === 'de' ? 'dewords' : 'examwords';
    let d = A.store.decks().find((x) => x.kind === kind);
    if (!d) d = A.store.addDeck({ kind, title: lang === 'de' ? 'German words' : 'Exam words', emoji: lang === 'de' ? '🇩🇪' : '🎓', group: 'custom' });
    const added = A.store.addCards(d.id, [{
      term: w.w,
      tr: w.en || w.def || w.zh || '',
      pos: String(w.pos || '').replace(/\.$/, ''),
      pron: w.ipa || '',
      ex: w.ex || '',
      src: 'exam',
    }]);
    A.toast(added ? t('words.saved', { deck: d.title }) : t('words.have'));
  }
  function meaning(w) {
    return w.def || w.en || w.zh || '';
  }

  A.views.words = {
    render(root, params, query) {
      const my = ++seq;
      const lang = query.get('lang') === 'de' ? 'de' : 'en';
      const exam = lang === 'en' && (query.get('exam') === 'gre' || query.get('exam') === 'ielts') ? query.get('exam') : 'all';
      const lv = LEVELS.includes(query.get('lv')) ? query.get('lv') : 'all';
      const mode = params[0] === 'practice' ? 'practice' : 'browse';
      const open = mode === 'browse' && params[0] ? params[0] : '';

      root.append(
        h('section', { class: 'page-head' },
          A.rich(t('words.title'), 'h1'),
          h('p', { class: 'lede' }, t('words.lede'))),
        h('div', { class: 'xw-tools' },
          A.segmented([
            { value: 'en', label: A.langs.name('en') },
            { value: 'de', label: A.langs.name('de') },
          ], lang, (v) => { limit = 60; pack = null; q = ''; A.go(hrefFor(v, 'all', 'all')); }),
          lang === 'en' ? A.segmented([
            { value: 'all', label: t('words.all') },
            { value: 'ielts', label: t('words.ielts') },
            { value: 'gre', label: t('words.gre') },
          ], exam, (v) => { limit = 60; pack = null; A.go(hrefFor(lang, v, lv)); }) : null,
          A.segmented(
            [{ value: 'all', label: t('words.any') }, ...LEVELS.map((l) => ({ value: l, label: l }))],
            lv,
            (v) => { limit = 60; pack = null; A.go(hrefFor(lang, exam, v)); },
          ),
          mode === 'practice'
            ? h('a', { class: 'btn btn-ghost', href: hrefFor(lang, exam, lv) }, icon('back', 16), t('words.back'))
            : h('a', { class: 'btn btn-primary', href: hrefFor(lang, exam, lv, 'practice') }, icon('play', 16), t('words.practice'))),
        langList(),
        mode === 'browse' ? knownList() : null,
        mode === 'browse'
          ? h('input', {
            class: 'input xw-find', type: 'search', value: q, placeholder: t('words.search'), 'aria-label': t('words.search'),
            oninput: (e) => { q = e.target.value; limit = 60; repaint(); },
          })
          : null,
        h('div', { class: 'xw-out' }, A.loading(t('words.loading'))));
      root.querySelector('.page-head h1').className = 'display';

      const out = root.querySelector('.xw-out');
      repaint = () => {};
      (lang === 'de' ? loadDe() : loadWords()).then((data) => {
        if (my !== seq) return;
        const words = data.words || [];
        repaint = () => {
          root.querySelector('.xw-known')?.replaceWith(knownList());
          if (mode === 'practice') paintPractice(out, select(words, exam, lv), lang + '|' + exam + '|' + lv, lang);
          else if (open) paintWord(out, words, open, lang, exam, lv);
          else paintList(out, select(words, exam, lv), lang, exam, lv);
        };
        repaint();
      }).catch(() => {
        if (my !== seq) return;
        out.replaceChildren(h('p', { class: 'muted' }, t('words.fail')));
      });
    },
    leave() { seq++; trSeq++; trCtrl?.abort(); },
  };

  function paintList(out, list, lang, exam, lv) {
    const slice = list.slice(0, limit);
    out.replaceChildren(
      h('p', { class: 'xw-count muted' }, t('words.left', { n: list.length })),
      list.length
        ? h('div', { class: 'xw-grid' }, slice.map((w) =>
          h('a', {
            class: 'xw-item' + (isKnown(lang, w.w) ? ' known' : ''),
            href: hrefFor(lang, exam, lv, encodeURIComponent(w.w)),
          },
            h('span', { class: 'xw-word', lang }, w.w),
            h('span', { class: 'xw-mean' }, meaning(w)),
            badges(w))))
        : h('p', { class: 'muted' }, t('words.empty')),
      list.length > limit
        ? h('button', { class: 'btn btn-ghost xw-more', type: 'button', onclick: () => { limit += 60; repaint(); } }, t('words.more'))
        : null,
      h('p', { class: 'xw-credit muted small' }, t(lang === 'de' ? 'words.credit_de' : 'words.credit')));
  }

  function paintWord(out, words, open, lang, exam, lv) {
    const w = words.find((x) => x.w.toLowerCase() === open.toLowerCase());
    if (!w) {
      out.replaceChildren(h('p', { class: 'muted' }, t('words.empty')), h('a', { class: 'btn btn-ghost', href: hrefFor(lang, exam, lv) }, t('words.back')));
      return;
    }
    const on = isKnown(lang, w.w);
    const trBox = h('div', { class: 'esec xw-trs' });
    out.replaceChildren(
      h('a', { class: 'back', href: hrefFor(lang, exam, lv) }, icon('back', 18), t('words.back')),
      h('article', { class: 'entry xw-entry' },
        h('div', { class: 'entry-head' },
          h('div', null,
            h('h2', { class: 'headword', lang }, w.w),
            h('div', { class: 'entry-sub' },
              w.g ? h('span', { class: 'pill' }, w.g) : null,
              w.ipa ? h('span', { class: 'pron', lang }, w.ipa) : null,
              w.pos ? h('span', { class: 'pill' }, w.pos) : null,
              badges(w),
              w.est ? h('span', { class: 'muted small' }, t('words.est')) : null)),
          h('div', { class: 'entry-tools' }, A.speakBtn(w.w, lang, 'lg'))),
        meaning(w) ? h('p', { class: 'entry-tr', lang: w.def ? 'en' : lang }, meaning(w)) : null,
        trBox,
        w.ex ? h('div', { class: 'esec' },
          h('h3', { class: 'esec-title' }, t('words.example')),
          h('p', { class: 'xw-ex serif', lang }, w.ex),
          w.exEn ? h('p', { class: 'muted', lang: 'en' }, w.exEn) : null) : null,
        w.syn ? h('div', { class: 'esec' }, h('h3', { class: 'esec-title' }, t('words.similar')), h('p', { lang: 'en' }, w.syn)) : null,
        w.col ? h('div', { class: 'esec' }, h('h3', { class: 'esec-title' }, t('words.uses')), h('p', { lang: 'en' }, w.col)) : null,
        h('div', { class: 'xw-actions' },
          h('button', {
            class: 'btn btn-ghost', type: 'button',
            onclick: () => {
              const set = knownSet();
              const k = knownKey(lang, w.w);
              if (set.has(k) || (lang === 'en' && set.has(w.w.toLowerCase()))) {
                set.delete(k);
                set.delete(w.w.toLowerCase());
              } else set.add(k);
              writeKnown();
              repaint();
            },
          }, icon(on ? 'refresh' : 'check', 16), t(on ? 'words.unmark' : 'words.mark')),
          h('button', { class: 'btn btn-primary', type: 'button', onclick: () => saveWord(w, lang) }, icon('plus', 16), t('words.save')))),
      h('p', { class: 'xw-credit muted small' }, t(lang === 'de' ? 'words.credit_de' : 'words.credit')));
    fillTr(trBox, w, lang);
  }

  function trItem(row, pending) {
    return h('li', { class: 'xw-tr' },
      h('span', { class: 'xw-tr-lang' }, A.langs.name(row.lang)),
      pending
        ? h('span', { class: 'muted' }, t('words.tr_loading'))
        : h('span', { class: 'xw-tr-word', lang: row.lang, dir: 'auto' }, row.word),
      !pending && row.pron ? h('span', { class: 'pron' }, row.pron) : null,
      !pending && row.word ? A.speakBtn(row.word.split(' · ')[0], row.lang, 'sm') : null);
  }
  function fillTr(box, w, lang) {
    const langs = chosenLangs().filter((c) => c !== lang);
    const title = h('h3', { class: 'esec-title' }, t('words.in_langs'));
    if (!langs.length) {
      box.replaceChildren(title, h('p', { class: 'muted' }, t('words.tr_empty')));
      return;
    }
    const my = ++trSeq;
    trCtrl?.abort();
    trCtrl = new AbortController();
    const ready = langs.includes('de') && lang !== 'de' ? loadDe().catch(() => null) : Promise.resolve();
    ready.then(() => {
      if (my !== trSeq || !box.isConnected) return;
      const local = new Map();
      const need = [];
      for (const code of langs) {
        const text = localTr(w, code);
        if (text) local.set(code, { lang: code, word: text, pron: '' });
        else need.push(code);
      }
      const show = (extra) => {
        const by = new Map(extra.map((r) => [r.lang, r]));
        for (const [code, row] of local) by.set(code, row);
        const rows = langs.map((code) => by.get(code)).filter(Boolean);
        box.replaceChildren(title, rows.length
          ? h('ul', { class: 'xw-tr-list' }, rows.map((row) => trItem(row, false)))
          : h('p', { class: 'muted' }, t('words.tr_miss')));
      };
      const pending = langs.map((code) => local.get(code) || { lang: code, word: '' });
      box.replaceChildren(title, h('ul', { class: 'xw-tr-list' }, pending.map((row) => trItem(row, !local.has(row.lang)))));
      if (!need.length) { show([]); return; }
      const src = englishOf(w, lang);
      if (!src.w) { show([]); return; }
      A.ai.equivalents(src, need, { signal: trCtrl.signal }).then((data) => {
        if (my !== trSeq || !box.isConnected) return;
        show(data?.tr || []);
      }).catch((err) => {
        if (my !== trSeq || err?.name === 'AbortError' || !box.isConnected) return;
        if (local.size) show([]);
        else box.replaceChildren(title, h('p', { class: 'muted' }, A.ai.errorText(err) || t('words.tr_fail')));
      });
    });
  }

  function paintPractice(out, list, scope, lang) {
    const key = `${scope}:${q.trim().toLowerCase()}:${list.length}`;
    if (!pack || pack.key !== key) {
      let pool = list.filter((w) => !isKnown(lang, w.w));
      if (!pool.length) pool = list.slice();
      const bag = pool.slice();
      const items = [];
      for (let i = 0; i < 12 && bag.length; i++) items.push(bag.splice(Math.floor(Math.random() * bag.length), 1)[0]);
      pack = { key, items, i: 0, show: false };
    }
    if (!pack.items.length) {
      out.replaceChildren(h('p', { class: 'muted' }, t('words.empty')));
      return;
    }
    if (pack.i >= pack.items.length) {
      out.replaceChildren(
        h('div', { class: 'xw-done' },
          h('h2', { class: 'display sm' }, t('words.done')),
          h('button', { class: 'btn btn-primary', type: 'button', onclick: () => { pack = null; repaint(); } }, t('words.round'))));
      return;
    }
    const w = pack.items[pack.i];
    const prompt = hideWord(meaning(w), w.w);
    out.replaceChildren(
      h('p', { class: 'xw-count muted' }, t('words.progress', { n: pack.i + 1, m: pack.items.length })),
      h('article', { class: 'entry xw-quiz' },
        pack.show
          ? h('div', { class: 'entry-head' },
            h('div', null,
              h('h2', { class: 'headword', lang }, w.w),
              h('div', { class: 'entry-sub' }, w.ipa ? h('span', { class: 'pron' }, w.ipa) : null, badges(w))),
            A.speakBtn(w.w, lang, 'lg'))
          : h('h2', { class: 'xw-prompt' }, prompt || '____'),
        h('p', { class: 'xw-ex serif', lang }, pack.show ? (w.ex || '') : hideWord(w.ex, w.w)),
        h('div', { class: 'xw-actions' },
          pack.show
            ? [
              h('button', {
                class: 'btn btn-ghost', type: 'button',
                onclick: () => { knownSet().delete(knownKey(lang, w.w)); knownSet().delete(w.w.toLowerCase()); writeKnown(); pack.i++; pack.show = false; repaint(); },
              }, t('words.again')),
              h('button', {
                class: 'btn btn-primary', type: 'button',
                onclick: () => { knownSet().add(knownKey(lang, w.w)); writeKnown(); pack.i++; pack.show = false; repaint(); },
              }, t('words.knew')),
            ]
            : h('button', { class: 'btn btn-primary', type: 'button', onclick: () => { pack.show = true; repaint(); } }, t('words.reveal')))));
  }
})();
