/* Anki export (the format itself is in js/apkg.js). SQLite (sql.js) is big, so it loads the first time
   someone exports, from /vendor (copied there by scripts/build.mjs). */
(() => {
  const A = window.App;
  const { t } = A;
  let deps = null;

  const script = (src) => new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('could not load ' + src));
    document.head.append(s);
  });
  async function load() {
    if (deps) return deps;
    if (!window.initSqlJs) await script('/vendor/sql/sql-wasm-browser.js');
    const SQL = await window.initSqlJs({ locateFile: (f) => '/vendor/sql/' + f });
    deps = { SQL };
    return deps;
  }

  /* ---------- export ---------- */
  async function exportDecks(decks, file) {
    const s = A.store.settings;
    A.toast(t('anki.exporting'));
    try {
      const d = await load();
      const media = new Map();
      const groups = [];
      let n = 0;
      for (const dk of decks) {
        const cards = A.store.cards(dk.id).sort((a, b) => a.created - b.created);
        for (const c of cards) {
          if (c.audio && !media.has(c.audio)) {
            const b = await A.idb.mediaGet(c.audio).catch(() => null);
            if (b) media.set(c.audio, { bytes: new Uint8Array(await b.arrayBuffer()), type: b.type });
          }
          if (!c.img || media.has(c.img)) continue;
          const blob = await A.media.blob(c);
          if (blob) media.set(c.img, new Uint8Array(await blob.arrayBuffer()));
        }
        n += cards.length;
        groups.push({ name: ['Paralinum', A.langs.name(s.target), A.deckTitle(dk)].map((x) => String(x).replace(/::/g, ':')).join('::'), cards });
      }
      const bytes = await A.apkg.write(groups, media, { SQL: d.SQL });
      A.download(file + '.apkg', bytes, 'application/octet-stream');
      A.toast(t('anki.exported', { n }), 'ok');
    } catch (e) {
      console.error(e);
      A.toast(t('anki.export_failed'), 'error');
    }
  }
  const slug = (x) => String(x).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'deck';
  const exportDeck = (d) => exportDecks([d], 'paralinum-' + slug(A.deckTitle(d)));
  const exportAll = () => exportDecks(A.store.decks(), `paralinum-${A.store.settings.target}-${new Date().toISOString().slice(0, 10)}`);

  A.anki = { exportDeck, exportAll };
})();
