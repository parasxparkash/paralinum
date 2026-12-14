// Every language offered on the "language to learn" step has an alphabet, a pronunciation
// and a grammar chapter for the textbook (public/js/primers.js, copied into src/ai/facts.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { App } from '../src/core/shared.js';
import { FACTS, coreFacts } from '../src/ai/facts.js';
import { browser, read } from './helpers.mjs';

test('each language a learner can choose has letters, sounds and grammar', () => {
  const ids = App.topics.chapters.map((c) => c.id);
  assert.ok(ids.includes('sounds'));
  for (const code of App.langs.learn) {
    const p = App.topics.primer(code);
    assert.ok(p, code);
    const letters = (p.groups || []).reduce((n, g) => n + (g.table?.rows?.length || 0), 0);
    assert.ok(letters >= 8, code + ' letters');
    assert.ok((p.points || []).length >= 1, code + ' phonetics');
    const f = FACTS[code];
    assert.ok(f, code);
    for (const id of ids) assert.ok(typeof f[id] === 'string' && f[id].length > 40, `${code} ${id}`);
    assert.match(f.sounds, /\/.+\/|tone/i, code + ' sounds');
    assert.equal(typeof coreFacts(code), 'string');
  }
});

test('the grammar page shows the alphabet and the short grammar', () => {
  const { App, ctx } = browser([
    'public/js/langs.js', 'public/js/i18n/en.js', 'public/js/i18n.js',
    'public/js/topics.js', 'public/js/primers.js',
  ]);
  App.voice = {};
  vm.runInContext(
    [read('public/js/ui.js'), read('public/js/views/grammar.js')].join('\n'),
    ctx,
  );
  vm.runInContext(`
    class Node {
      constructor() { this.children = []; this.attrs = {}; this.className = ''; }
      append(...xs) { for (const x of xs.flat(Infinity)) if (x != null && x !== false && x !== '') this.children.push(x); }
      setAttribute(k, v) { this.attrs[k] = String(v); }
      set innerHTML(v) { this.attrs.html = String(v); }
      addEventListener() {}
      querySelector(sel) {
        const walk = (n) => {
          if (!n || !n.tagName) return null;
          if (sel === '.page-head h1' && n.tagName === 'h1') return n;
          for (const c of n.children || []) { const hit = walk(c); if (hit) return hit; }
          return null;
        };
        return walk(this);
      }
    }
    class Element extends Node { constructor(tag) { super(); this.tagName = tag; } }
    globalThis.Node = Node;
    globalThis.document = {
      createElement: (tag) => new Element(tag),
      createElementNS: (_ns, tag) => new Element(tag),
    };
  `, ctx);
  App.store = { settings: { target: 'de', native: 'en' }, cacheHas: () => false };
  App.go = () => {};
  const root = ctx.document.createElement('div');
  App.views.grammar.render(root, []);
  const text = JSON.stringify(root);
  assert.match(text, /ä/);
  assert.match(text, /Straße/);
  assert.match(text, /Grammar in brief/);
  assert.match(text, /der Tisch/);
  App.store.settings.target = 'sa';
  const sa = ctx.document.createElement('div');
  App.views.grammar.render(sa, []);
  assert.match(JSON.stringify(sa), /देवः/);
  App.store.settings.target = 'zh';
  const zh = ctx.document.createElement('div');
  App.views.grammar.render(zh, []);
  assert.match(JSON.stringify(zh), /mā/);
});
