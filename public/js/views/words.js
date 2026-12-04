/* English and German word lists. Known words are a tick on the card, not a separate list. */
(() => {
  const A = window.App;
  const { h, icon, t } = A;
  const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const KNOWN = 'ordkort.words.known';
  const LEARNED = 'ordkort.words.learned';
  let seq = 0;
  let trSeq = 0;
  let trCtrl = null;
  let q = '';
  let limit = 60;
  let pack = null;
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
  const learnedCount = () => A.store.wordKeys('learned').length;
  /* Word lists besides the English exam list. Shown when that language is chosen in Settings. */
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
      dataP = fetch('/data/exam-words.json?v=2').then((r) => {
        if (!r.ok) throw new Error('words');
        return r.json();
      }).catch((e) => { dataP = null; throw e; });
    }
    return dataP;
  }
  function loadPack(code) {
    let slot = packCache.get(code);
    if (!slot) {
      slot = { index: null, p: null };
      slot.p = fetch(PACKS[code].file).then((r) => {
        if (!r.ok) throw new Error(code);
        return r.json();
      }).then((data) => { slot.index = indexGloss(data.words || []); return data; }).catch((e) => { packCache.delete(code); throw e; });
      packCache.set(code, slot);
    }
    return slot.p;
  }
  function wordLangs(current) {
    const on = new Set(A.store.meanLangs());
    if (current && current !== 'en') on.add(current);
    const codes = ['en'];
    for (const code of A.langs.learn) {
      if (on.has(code) && PACKS[code]) codes.push(code);
    }
    return codes;
  }
  function normEn(s) {
    return String(s || '').toLowerCase().replace(/[.,!?;:"']/g, '').replace(/^(a|an|the|to)\s+/, '').trim();
  }
  function indexGloss(list) {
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
    const idx = packCache.get(lang)?.index;
    if (idx) {
      const key = w.def ? normEn(w.w) : glossKey(w);
      const hits = idx.get(key) || [];
      if (hits.length) return hits.map((x) => (x.g ? x.g + ' ' : '') + x.w).join(' · ');
    }
    return cardTr(lang, glossKey(w) || w.w);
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
      title: lang === 'en' ? 'Exam words' : (lang === 'de' ? 'German words' : A.langs.name(lang) + ' words'),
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
    return t(lang === 'en' ? 'words.credit' : (PACKS[lang]?.credit || 'words.credit'));
  }

  A.views.words = {
    live: true,
    render(root, params, query) {
      adoptLocal();
      const my = ++seq;
      const asked = query.get('lang') || 'en';
      const lang = asked === 'en' || PACKS[asked] ? asked : 'en';
      const choices = wordLangs(lang);
      const exam = 'all';
      const lv = LEVELS.includes(query.get('lv')) ? query.get('lv') : 'all';
      const mode = params[0] === 'practice' ? 'practice' : 'browse';
      const open = mode === 'browse' && params[0] ? params[0] : '';

      root.append(
        h('section', { class: 'page-head' },
          A.rich(t('words.title'), 'h1'),
          h('p', { class: 'lede' }, t('words.lede'))),
        h('div', { class: 'xw-tools' },
          choices.length > 1
            ? A.segmented(choices.map((code) => ({ value: code, label: A.langs.name(code) })), lang, (v) => { limit = 60; pack = null; q = ''; A.go(hrefFor(v, 'all', 'all')); })
            : null,
          A.segmented(
            [{ value: 'all', label: t('words.any') }, ...LEVELS.map((l) => ({ value: l, label: l }))],
            lv,
            (v) => { limit = 60; pack = null; A.go(hrefFor(lang, exam, v)); },
          ),
          mode === 'practice'
            ? h('a', { class: 'btn btn-ghost', href: hrefFor(lang, exam, lv) }, icon('back', 16), t('words.back'))
            : h('a', { class: 'btn btn-primary', href: hrefFor(lang, exam, lv, 'practice') }, icon('play', 16), t('words.practice'))),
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
      (lang === 'en' ? loadWords() : loadPack(lang)).then((data) => {
        if (my !== seq) return;
        const words = data.words || [];
        repaint = () => {
          if (mode === 'practice') paintPractice(out, select(words, exam, lv), words, lang + '|' + exam + '|' + lv, lang);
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
              const k = knownKey(lang, w.w);
              const bare = w.w.toLowerCase();
              if (isKnown(lang, w.w)) A.store.touchWords({ forget: lang === 'en' ? [k, bare] : [k] });
              else A.store.touchWords({ known: [k] });
              repaint();
            },
          }, icon(on ? 'refresh' : 'check', 16), t(on ? 'words.unmark' : 'words.mark')),
          h('button', { class: 'btn btn-primary', type: 'button', onclick: () => saveWord(w, lang) }, icon('plus', 16), t('words.save')))),
      h('p', { class: 'xw-credit muted small' }, credit(lang)));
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
    const langs = A.store.meanLangs().filter((c) => c !== lang);
    const title = h('h3', { class: 'esec-title' }, t('words.in_langs'));
    if (!langs.length) {
      box.replaceChildren(title, h('p', { class: 'muted' }, t('words.tr_empty')));
      return;
    }
    const my = ++trSeq;
    trCtrl?.abort();
    trCtrl = new AbortController();
    const ready = Promise.all(langs.filter((c) => PACKS[c]).map((c) => loadPack(c).catch(() => null)));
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

  function shortMean(s) {
    const text = String(s || '').replace(/\s+/g, ' ').trim();
    if (text.length <= 160) return text;
    const cut = text.slice(0, 157);
    const sp = cut.lastIndexOf(' ');
    return (sp > 80 ? cut.slice(0, sp) : cut) + '…';
  }
  function meanKey(s) {
    return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  }
  function choicesFor(word, pool) {
    const right = meaning(word);
    const seen = new Set([meanKey(right)]);
    const opts = [{ text: shortMean(right), ok: true }];
    const bag = pool.filter((w) => w.w !== word.w);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    for (const other of bag) {
      if (opts.length >= 5) break;
      const text = meaning(other);
      const key = meanKey(text);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      opts.push({ text: shortMean(text), ok: false });
    }
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    return opts;
  }
  function learnWord(lang, word) {
    const key = knownKey(lang, word);
    A.store.touchWords({ known: [key], learned: [key] });
  }
  function paintPractice(out, list, all, scope, lang) {
    const key = `${scope}:${q.trim().toLowerCase()}:${list.length}`;
    if (!pack || pack.key !== key) {
      let pool = list.filter((w) => !isKnown(lang, w.w) && meaning(w));
      if (!pool.length) pool = list.filter((w) => meaning(w));
      const bag = pool.slice();
      const items = [];
      for (let i = 0; i < 12 && bag.length; i++) items.push(bag.splice(Math.floor(Math.random() * bag.length), 1)[0]);
      pack = { key, items, i: 0, choices: null, picked: null, right: 0 };
    }
    if (!pack.items.length) {
      out.replaceChildren(h('p', { class: 'muted' }, t('words.empty')));
      return;
    }
    if (pack.i >= pack.items.length) {
      out.replaceChildren(
        h('div', { class: 'xw-done' },
          h('h2', { class: 'display sm' }, t('words.done')),
          h('p', null, t('words.score', { n: pack.right, m: pack.items.length })),
          h('p', { class: 'muted' }, A.tn('words.learned', learnedCount())),
          h('p', { class: 'muted' }, t('words.shared')),
          h('button', { class: 'btn btn-primary', type: 'button', onclick: () => { pack = null; repaint(); } }, t('words.round'))));
      return;
    }
    const w = pack.items[pack.i];
    if (!pack.choices) pack.choices = choicesFor(w, all.length > list.length ? all : list);
    const answered = pack.picked != null;
    out.replaceChildren(
      h('p', { class: 'xw-count muted' },
        t('words.progress', { n: pack.i + 1, m: pack.items.length }),
        ' · ',
        A.tn('words.learned', learnedCount())),
      h('article', { class: 'entry xw-quiz' },
        h('p', { class: 'flash-ask' }, t('words.pick')),
        h('div', { class: 'entry-head' },
          h('div', null,
            h('h2', { class: 'headword', lang }, w.w),
            h('div', { class: 'entry-sub' }, w.ipa ? h('span', { class: 'pron' }, w.ipa) : null, w.pos ? h('span', { class: 'pill' }, w.pos) : null, badges(w))),
          A.speakBtn(w.w, lang, 'lg')),
        h('div', { class: 'xw-opts' }, pack.choices.map((opt, i) => h('button', {
          class: 'opt' + (answered && opt.ok ? ' right' : '') + (answered && pack.picked === i && !opt.ok ? ' wrong' : ''),
          type: 'button',
          disabled: answered,
          onclick: () => {
            if (pack.picked != null) return;
            pack.picked = i;
            if (opt.ok) {
              pack.right++;
              learnWord(lang, w.w);
            }
            repaint();
          },
        }, h('span', { class: 'opt-n' }, i + 1), h('span', null, opt.text)))),
        answered
          ? h('div', { class: 'xw-actions' },
            h('button', {
              class: 'btn btn-primary', type: 'button',
              onclick: () => { pack.i++; pack.choices = null; pack.picked = null; repaint(); },
            }, t('words.next')))
          : null));
  }
})();
