/* Word lists for the language chosen in the header. Known words are a tick on the card, not a separate list. */
(() => {
  const A = window.App;
  const { h, icon, t } = A;
  const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const EN_LEVELS = ['B1', 'B2', 'C1', 'C2'];
  const KNOWN = 'ordkort.words.known';
  const LEARNED = 'ordkort.words.learned';
  let seq = 0;
  let q = '';
  let limit = 60;
  let adopted = false;
  let dataP = null;
  let repaint = () => {};

  function readList(key) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(v) ? v.filter((k) => typeof k === 'string' && k) : [];
    } catch { return []; }
  }
  function adoptLocal() {
    if (adopted) return;
    adopted = true;
    const known = readList(KNOWN);
    const learned = readList(LEARNED);
    if (known.length || learned.length) {
      A.store.touchWords({ known, learned });
      try { localStorage.removeItem(KNOWN); localStorage.removeItem(LEARNED); } catch { /* storage blocked */ }
    }
  }
  const knownKeys = () => A.store.wordKeys('known');
  /* Word lists besides the English exam list, one file per language. */
  const PACKS = {
    de: { file: '/data/de-words.json', credit: 'words.credit_de' },
    sa: { file: '/data/sa-words.json', credit: 'words.credit_sa' },
    te: { file: '/data/te-words.json', credit: 'words.credit_te' },
    ta: { file: '/data/ta-words.json', credit: 'words.credit_ta' },
    ru: { file: '/data/ru-words.json', credit: 'words.credit_ru' },
    ko: { file: '/data/ko-words.json', credit: 'words.credit_ko' },
    ja: { file: '/data/ja-words.json', credit: 'words.credit_ja' },
    zh: { file: '/data/zh-words.json', credit: 'words.credit_zh' },
  };
  const packCache = new Map();

  function loadWords() {
    if (!dataP) {
      dataP = fetch('/data/en-words.json').then((r) => {
        if (!r.ok) throw new Error('words');
        return r.json();
      }).catch((e) => { dataP = null; throw e; });
    }
    return dataP;
  }
  function loadPack(code) {
    let p = packCache.get(code);
    if (!p) {
      p = fetch(PACKS[code].file).then((r) => {
        if (!r.ok) throw new Error(code);
        return r.json();
      }).catch((e) => { packCache.delete(code); throw e; });
      packCache.set(code, p);
    }
    return p;
  }
  function hrefFor(lang, exam, lv, path) {
    const p = new URLSearchParams();
    if (lang !== 'en') p.set('lang', lang);
    if (lang === 'en' && exam !== 'all') p.set('exam', exam);
    if (lv !== 'all') p.set('lv', lv);
    const qs = p.toString();
    return '#/words' + (path ? '/' + path : '') + (qs ? '?' + qs : '');
  }
  function knownKey(lang, word) { return lang + ':' + word.toLowerCase(); }
  function isKnown(lang, word) {
    const set = new Set(knownKeys());
    return set.has(knownKey(lang, word)) || (lang === 'en' && set.has(word.toLowerCase()));
  }
  function badges(w) {
    return h('span', { class: 'xw-meta' },
      w.lv ? h('span', { class: 'pill', title: w.est ? t('words.est') : null }, w.est ? w.lv + '*' : w.lv) : null,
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
    const kind = lang === 'en' ? 'examwords' : lang + 'words';
    let d = A.store.decks().find((x) => x.kind === kind);
    if (!d) d = A.store.addDeck({
      kind,
      title: lang === 'en' ? 'English words' : (lang === 'de' ? 'German words' : A.langs.name(lang) + ' words'),
      emoji: lang === 'en' ? '🎓' : (lang === 'de' ? '🇩🇪' : '📘'),
      group: 'custom',
    });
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
  function credit(lang) {
    return t(lang === 'en' ? 'words.credit_en' : (PACKS[lang]?.credit || 'words.credit'));
  }

  A.views.words = {
    live: true,
    render(root, params, query) {
      adoptLocal();
      const my = ++seq;
      const target = A.store.settings?.target || 'en';
      const lang = target === 'en' || PACKS[target] ? target : '';
      const exam = 'all';
      const levels = lang === 'en' ? EN_LEVELS : LEVELS;
      const lv = levels.includes(query.get('lv')) ? query.get('lv') : 'all';
      if (params[0] === 'practice') { location.hash = '#/practice'; return; }
      const open = params[0] || '';

      if (!lang) {
        root.append(
          h('section', { class: 'page-head' },
            A.rich(t('words.title'), 'h1'),
            h('p', { class: 'lede' }, t('words.lede'))),
          h('p', { class: 'muted' }, t('words.none', { lang: A.langs.name(target) })));
        root.querySelector('.page-head h1').className = 'display';
        return;
      }

      root.append(
        h('section', { class: 'page-head' },
          A.rich(t('words.title'), 'h1'),
          h('p', { class: 'lede' }, t(lang === 'en' ? 'words.lede_en' : 'words.lede'))),
        h('div', { class: 'xw-tools' },
          A.segmented(
            [{ value: 'all', label: t('words.any') }, ...levels.map((l) => ({ value: l, label: l }))],
            lv,
            (v) => { limit = 60; A.go(hrefFor(lang, exam, v)); },
          ),
          h('a', { class: 'btn btn-primary', href: '#/practice' }, icon('play', 16), t('words.practice'))),
        h('input', {
          class: 'input xw-find', type: 'search', value: q, placeholder: t('words.search'), 'aria-label': t('words.search'),
          oninput: (e) => { q = e.target.value; limit = 60; repaint(); },
        }),
        h('div', { class: 'xw-out' }, A.loading(t('words.loading'))));
      root.querySelector('.page-head h1').className = 'display';

      const out = root.querySelector('.xw-out');
      repaint = () => {};
      (lang === 'en' ? loadWords() : loadPack(lang)).then((data) => {
        if (my !== seq) return;
        const words = data.words || [];
        repaint = () => {
          if (open) paintWord(out, words, open, lang, exam, lv);
          else paintList(out, select(words, exam, lv), lang, exam, lv);
        };
        repaint();
      }).catch(() => {
        if (my !== seq) return;
        out.replaceChildren(h('p', { class: 'muted' }, t('words.fail')));
      });
    },
    leave() { seq++; },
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
            h('span', { class: 'xw-top' },
              h('span', { class: 'xw-word', lang }, w.w),
              isKnown(lang, w.w) ? h('span', { class: 'xw-tick', title: t('words.mark') }, icon('check', 18)) : null),
            h('span', { class: 'xw-mean' }, meaning(w)),
            badges(w))))
        : h('p', { class: 'muted' }, t('words.empty')),
      list.length > limit
        ? h('button', { class: 'btn btn-ghost xw-more', type: 'button', onclick: () => { limit += 60; repaint(); } }, t('words.more'))
        : null,
      h('p', { class: 'xw-credit muted small' }, credit(lang)));
  }

  function paintWord(out, words, open, lang, exam, lv) {
    const w = words.find((x) => x.w.toLowerCase() === open.toLowerCase());
    if (!w) {
      out.replaceChildren(h('p', { class: 'muted' }, t('words.empty')), h('a', { class: 'btn btn-ghost', href: hrefFor(lang, exam, lv) }, t('words.back')));
      return;
    }
    const on = isKnown(lang, w.w);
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
              const k = knownKey(lang, w.w);
              const bare = w.w.toLowerCase();
              if (isKnown(lang, w.w)) A.store.touchWords({ forget: lang === 'en' ? [k, bare] : [k] });
              else A.store.touchWords({ known: [k] });
              repaint();
            },
          }, icon(on ? 'refresh' : 'check', 16), t(on ? 'words.unmark' : 'words.mark')),
          h('button', { class: 'btn btn-primary', type: 'button', onclick: () => saveWord(w, lang) }, icon('plus', 16), t('words.save')))),
      h('p', { class: 'xw-credit muted small' }, credit(lang)));
  }
})();
