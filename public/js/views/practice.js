/* Practice for the language in the header. Three exercises, opened directly:
   match — pair each word with its meaning
   cloze — type the word missing from its example
   type  — type the word from its English meaning
   A right answer marks the word learned (store.touchWords). That total is what Settings
   uses when it publishes the stats card. */
(() => {
  const A = window.App;
  const { h, icon, t } = A;
  const KINDS = [
    ['match', 'check', 'prac.match', 'prac.match_d'],
    ['cloze', 'edit', 'prac.cloze', 'prac.cloze_d'],
    ['type', 'arrow', 'prac.type', 'prac.type_d'],
  ];
  const LETTERS = {
    nb: 'æøå', nn: 'æøå', da: 'æøå', sv: 'åäö', fi: 'äö', de: 'äöüß', fr: 'éèêàç',
    es: 'áéíóúñ', pl: 'ąćęłńóśźż', ru: 'ё', uk: 'їєґ',
  };
  const PACKS = {
    de: '/data/de-words.json', sa: '/data/sa-words.json', te: '/data/te-words.json', ta: '/data/ta-words.json',
    ru: '/data/ru-words.json', ko: '/data/ko-words.json', ja: '/data/ja-words.json', zh: '/data/zh-words.json',
  };
  const cache = new Map();
  let seq = 0;
  let session = null;
  let flashTimer = null;

  function loadList(lang) {
    const file = lang === 'en' ? '/data/en-words.json' : PACKS[lang];
    if (!file) return Promise.resolve([]);
    let p = cache.get(file);
    if (!p) {
      p = fetch(file).then((r) => { if (!r.ok) throw new Error(lang); return r.json(); })
        .then((data) => data.words || [])
        .catch((e) => { cache.delete(file); throw e; });
      cache.set(file, p);
    }
    return p;
  }
  function fromCards() {
    return A.store.cards().filter((c) => c.term && c.tr && !A.store.isCloze(c)).map((c) => ({
      w: A.store.plain(c.term), en: c.tr, ex: c.ex || '', exEn: c.ex_tr || '', pos: c.pos || '', ipa: c.pron || '',
    }));
  }
  const meaning = (w) => w.en || w.def || w.zh || '';
  function short(s) {
    const text = String(s || '').replace(/\s+/g, ' ').trim();
    if (text.length <= 90) return text;
    const cut = text.slice(0, 87);
    const sp = cut.lastIndexOf(' ');
    return (sp > 40 ? cut.slice(0, sp) : cut) + '…';
  }
  const wordKey = (lang, word) => lang + ':' + String(word || '').toLowerCase();
  function isKnown(lang, word) {
    const set = new Set([...A.store.wordKeys('known'), ...A.store.wordKeys('learned')]);
    return set.has(wordKey(lang, word)) || (lang === 'en' && set.has(String(word).toLowerCase()));
  }
  function learn(lang, word) {
    const key = wordKey(lang, word);
    A.store.touchWords({ known: [key], learned: [key] });
    const b = document.querySelector('.prac-status b');
    if (b) b.textContent = t('prac.status', { n: learnedHere(lang), lang: A.langs.name(lang) });
  }
  const learnedHere = (lang) => A.store.learnedByLang().find((r) => r.code === lang)?.n || 0;
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function gap(w) {
    const ex = String(w.ex || '');
    const needle = String(w.w || '').trim();
    if (ex.length < 2 || needle.length < 1) return null;
    const re = new RegExp('(?<![\\p{L}\\p{M}\\p{N}])' + needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{M}\\p{N}])', 'iu');
    const m = re.exec(ex);
    if (!m) return null;
    return { before: ex.slice(0, m.index), answer: m[0], after: ex.slice(m.index + m[0].length), tr: w.exEn || '' };
  }
  function same(a, b) {
    const n = (s) => A.store.norm(String(s || '').replace(/\(.*?\)/g, ' '));
    return !!n(a) && n(a) === n(b);
  }
  function take(pool, n, ok) {
    const fit = pool.filter(ok);
    const fresh = fit.filter((w) => !isKnown(session.lang, w.w));
    return shuffle(fresh.length >= Math.min(n, 2) ? fresh : fit).slice(0, n);
  }

  A.views.practice = {
    render(root, params) {
      const my = ++seq;
      const lang = A.store.settings?.target || 'en';
      const kind = KINDS.some(([id]) => id === params[0]) ? params[0] : '';
      const name = A.langs.name(lang);
      root.append(
        h('section', { class: 'page-head' },
          kind
            ? h('a', { class: 'back', href: '#/practice' }, icon('back', 18), t('prac.back'))
            : null,
          A.rich(t('prac.title'), 'h1'),
          h('p', { class: 'lede' }, t(lang === 'en' ? 'prac.lede_en' : 'prac.lede', { lang: name }))),
        h('p', { class: 'prac-status' },
          h('b', null, t('prac.status', { n: learnedHere(lang), lang: name })),
          h('a', { href: '#/settings' }, t('set.learned'))),
        h('div', { class: 'xw-out' }, A.loading(t('words.loading'))));
      root.querySelector('.page-head h1').className = 'display';
      const out = root.querySelector('.xw-out');
      const paint = () => { if (my === seq) draw(out, lang, kind); };

      if (session && session.lang === lang && session.kind === kind && session.ready) { paint(); return; }
      const listed = lang === 'en' || PACKS[lang];
      (listed ? loadList(lang) : Promise.resolve(fromCards())).then((words) => {
        if (my !== seq) return;
        const pool = (words.length ? words : fromCards()).filter((w) => w.w && meaning(w));
        session = { lang, kind, pool, ready: true, built: false };
        paint();
      }).catch(() => {
        if (my !== seq) return;
        out.replaceChildren(h('p', { class: 'muted' }, t('words.fail')));
      });
    },
    leave() { seq++; clearTimeout(flashTimer); },
  };

  function draw(out, lang, kind) {
    if (!kind) { menu(out, lang); return; }
    if (!session.built || session.built !== kind) build(kind);
    if (kind === 'match') paintMatch(out, lang);
    else paintAsk(out, lang, kind);
  }

  function menu(out, lang) {
    const name = A.langs.name(lang);
    out.replaceChildren(
      session.pool.length
        ? h('div', { class: 'prac-kinds' }, KINDS.map(([id, ic, label, hint]) =>
          h('a', { class: 'mode-row', href: '#/practice/' + id },
            h('span', { class: 'mode-ico' }, icon(ic, 20)),
            h('span', null, h('b', null, t(label, { lang: name })), h('small', null, t(hint))))))
        : h('p', { class: 'muted' }, t('words.none', { lang: name })),
      h('p', { class: 'muted small' }, t('words.shared')));
  }

  function build(kind) {
    const pool = session.pool;
    session.kind = kind;
    session.built = kind;
    session.rightN = 0;
    session.i = 0;
    session.picked = null;
    session.value = '';
    if (kind === 'match') {
      const items = take(pool, 5, (w) => meaning(w)).map((w, id) => ({ id, word: w.w, text: short(meaning(w)), done: false, miss: false }));
      const seen = new Set();
      const unique = items.filter((x) => { const k = x.text.toLowerCase().replace(/\s+/g, ' ').trim(); if (!k || seen.has(k)) return false; seen.add(k); return true; });
      session.left = shuffle(unique);
      session.right = shuffle(unique.map((x) => ({ ...x, done: false, bad: false })));
      session.items = unique;
      session.sel = null;
      return;
    }
    const items = kind === 'cloze'
      ? take(pool, 8, (w) => gap(w)).map((w) => ({ w, g: gap(w) }))
      : take(pool, 8, (w) => meaning(w)).map((w) => ({ w }));
    session.items = items;
  }

  function paintDone(out) {
    const n = session.rightN;
    const m = session.items.length;
    out.replaceChildren(
      h('div', { class: 'xw-done' },
        h('h2', { class: 'display sm' }, t('words.done')),
        h('p', null, t('words.score', { n, m })),
        h('p', { class: 'muted' }, t('prac.status', { n: learnedHere(session.lang), lang: A.langs.name(session.lang) })),
        h('p', { class: 'muted' }, t('words.shared')),
        h('button', { class: 'btn btn-primary', type: 'button', onclick: () => { session.built = false; draw(out, session.lang, session.kind); } }, t('words.round'))));
  }

  function paintMatch(out, lang) {
    if (!session.items.length) {
      out.replaceChildren(h('p', { class: 'muted' }, t('words.none', { lang: A.langs.name(lang) })));
      return;
    }
    if (session.left.every((x) => x.done)) { paintDone(out); return; }
    const choose = (item) => {
      if (!session.sel) return;
      const left = session.left.find((x) => x.id === session.sel);
      const right = session.right.find((x) => x.id === item.id);
      if (!left || !right || left.done || right.done) return;
      if (left.id === right.id) {
        left.done = right.done = true;
        if (!left.miss) { session.rightN++; learn(lang, left.word); }
        session.sel = null;
        draw(out, lang, 'match');
        return;
      }
      left.miss = true;
      right.bad = true;
      session.sel = null;
      draw(out, lang, 'match');
      clearTimeout(flashTimer);
      flashTimer = setTimeout(() => { right.bad = false; draw(out, lang, 'match'); }, 450);
    };
    out.replaceChildren(
      h('p', { class: 'flash-ask' }, t('prac.ask_match')),
      h('div', { class: 'prac-match' },
        h('div', { class: 'prac-col' },
          h('h3', null, t('prac.words')),
          ...session.left.map((item) => h('button', {
            class: 'opt' + (item.done ? ' right' : '') + (session.sel === item.id ? ' on' : ''),
            type: 'button', lang, disabled: item.done,
            onclick: () => { if (!item.done) { session.sel = session.sel === item.id ? null : item.id; draw(out, lang, 'match'); } },
          }, h('span', null, item.word)))),
        h('div', { class: 'prac-col' },
          h('h3', null, t('prac.means')),
          ...session.right.map((item) => h('button', {
            class: 'opt' + (item.done ? ' right' : '') + (item.bad ? ' wrong' : ''),
            type: 'button', lang: 'en', disabled: item.done,
            onclick: () => { if (!item.done) choose(item); },
          }, h('span', null, item.text))))));
  }

  function paintAsk(out, lang, kind) {
    const items = session.items;
    if (!items.length) {
      out.replaceChildren(h('p', { class: 'muted' }, t(kind === 'cloze' ? 'prac.no_gap' : 'words.none', kind === 'cloze' ? undefined : { lang: A.langs.name(lang) })));
      return;
    }
    if (session.i >= items.length) { paintDone(out); return; }
    const cur = items[session.i];
    const w = cur.w;
    const expected = kind === 'cloze' ? cur.g.answer : w.w;
    const answered = session.picked != null;
    const input = h('input', {
      class: 'input type-input', lang, dir: 'auto', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
      placeholder: t('study.ph_type'), value: session.value, disabled: answered,
      oninput: (e) => { session.value = e.target.value; },
    });
    const judge = () => {
      if (session.picked != null) return;
      const ok = same(input.value, expected);
      session.picked = ok ? 'ok' : 'no';
      session.value = input.value;
      if (ok) { session.rightN++; learn(lang, w.w); }
      draw(out, lang, kind);
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); judge(); } });
    const letters = (LETTERS[lang] || '').split('');
    out.replaceChildren(
      h('p', { class: 'xw-count muted' }, t('words.progress', { n: session.i + 1, m: items.length })),
      h('article', { class: 'entry xw-quiz' },
        h('p', { class: 'flash-ask' }, t(kind === 'cloze' ? 'prac.ask_cloze' : 'prac.ask_type', { lang: A.langs.name(lang) })),
        kind === 'cloze'
          ? h('p', { class: 'cloze serif', lang, dir: 'auto' }, cur.g.before, h('span', { class: 'gap' }, answered ? expected : '＿＿＿'), cur.g.after)
          : h('p', { class: 'xw-prompt', lang: 'en' }, short(meaning(w))),
        kind === 'cloze' && cur.g.tr ? h('p', { class: 'muted', lang: 'en' }, cur.g.tr) : null,
        w.pos ? h('p', { class: 'entry-sub' }, h('span', { class: 'pill' }, w.pos)) : null,
        h('div', { class: 'type-line' }, input, h('button', { class: 'btn btn-primary', type: 'button', disabled: answered, onclick: judge }, t('study.check'))),
        letters.length && !answered
          ? h('div', { class: 'letters' }, letters.map((ch) => h('button', {
            type: 'button', class: 'letter',
            onclick: () => { input.value += ch; session.value = input.value; input.focus(); },
          }, ch)))
          : null,
        answered
          ? h('p', { class: 'feedback ' + (session.picked === 'ok' ? 'good' : 'bad') },
            session.picked === 'ok' ? t('study.right') : t('prac.wrong', { answer: expected }))
          : null,
        answered
          ? h('div', { class: 'xw-actions' },
            h('button', {
              class: 'btn btn-primary', type: 'button',
              onclick: () => { session.i++; session.picked = null; session.value = ''; draw(out, lang, kind); },
            }, t('words.next')),
            A.speakBtn(expected, lang))
          : null));
    if (!answered) setTimeout(() => input.focus(), 0);
  }
})();
