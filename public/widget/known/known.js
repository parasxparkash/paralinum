/* Draws the language list from known.json in this same folder.
   A GitHub Action writes that file. This script never calls an API. */
(() => {
  const root = document.getElementById('known') || document.body.appendChild(document.createElement('main'));
  root.classList.add('known');

  function languagesOf(data) {
    if (Array.isArray(data?.languages)) return data.languages;
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      return Object.entries(data).map(([code, words]) => ({ code, name: code, words }));
    }
    if (!Array.isArray(data)) return [];
    const groups = new Map();
    for (const key of data) {
      const text = String(key);
      const cut = text.indexOf(':');
      const code = cut > 0 ? text.slice(0, cut) : 'en';
      const word = cut > 0 ? text.slice(cut + 1) : text;
      if (!word) continue;
      const list = groups.get(code) || [];
      list.push(word);
      groups.set(code, list);
    }
    return [...groups.entries()].map(([code, words]) => ({ code, name: code, words }));
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    for (const child of children || []) node.append(child);
    return node;
  }

  function show(data) {
    const rows = languagesOf(data).map((row) => ({
      code: String(row.code || '').trim(),
      name: String(row.name || row.code || '').trim(),
      words: [...new Set((row.words || []).map((w) => String(w).trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    })).filter((row) => row.code && row.words.length);
    rows.sort((a, b) => a.name.localeCompare(b.name));
    const title = el('h1', null, [document.createTextNode('Words you know')]);
    if (!rows.length) {
      root.replaceChildren(title, el('p', { class: 'known-empty' }, [document.createTextNode('No words yet.')]));
      return;
    }
    root.replaceChildren(title, el('ul', { class: 'known-list' }, rows.map((row) =>
      el('li', { class: 'known-row' }, [
        el('span', { class: 'known-lang', lang: row.code }, [document.createTextNode(row.name)]),
        el('ul', { class: 'known-words' }, row.words.map((word) =>
          el('li', { lang: row.code }, [document.createTextNode(word)]))),
      ]))));
  }

  function fail() {
    root.replaceChildren(el('p', { class: 'known-err' }, [
      document.createTextNode('The word list could not be loaded.'),
    ]));
  }

  fetch('known.json', { cache: 'no-store' })
    .then((r) => { if (!r.ok) throw new Error('known'); return r.json(); })
    .then(show)
    .catch(fail);
})();
