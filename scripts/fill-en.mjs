// Fills English definitions for exam words that only had a Collins gloss.
// Source: https://dictionaryapi.dev (Wiktionary, CC BY-SA). Cached so a rerun skips finished words.
import { readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const wordsPath = new URL('../public/data/exam-words.json', import.meta.url);
const cachePath = join(tmpdir(), 'paralinum-en-cache.json');
const data = JSON.parse(readFileSync(wordsPath, 'utf8'));
let cache = {};
try { cache = JSON.parse(readFileSync(cachePath, 'utf8')); } catch { /* first run */ }

const clip = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
const need = data.words.filter((w) => {
  const hit = cache[w.w.toLowerCase()];
  return !w.def && !(hit?.def || hit?.miss);
});
console.log('to fetch', need.length, 'cached', Object.keys(cache).length);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function lookup(word, tryN) {
  const url = 'https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(word);
  const r = await fetch(url);
  if (r.status === 404) return { miss: 1 };
  if (r.status === 429) {
    const wait = Number(r.headers.get('retry-after')) || 2 ** tryN;
    await sleep(Math.min(wait, 30) * 1000);
    throw new Error('429 ' + word);
  }
  if (!r.ok) throw new Error(r.status + ' ' + word);
  const j = await r.json();
  const e = j[0] || {};
  const m = (e.meanings || [])[0] || {};
  const d = (m.definitions || [])[0] || {};
  const ipa = e.phonetic || (e.phonetics || []).find((p) => p.text)?.text || '';
  return {
    pos: clip(m.partOfSpeech, 16),
    def: clip(d.definition, 240),
    ex: clip(d.example, 240),
    ipa: clip(ipa, 80),
  };
}

let i = 0;
const queue = need.slice();
async function worker() {
  for (;;) {
    const w = queue.shift();
    if (!w) return;
    const key = w.w.toLowerCase();
    for (let tryN = 0; tryN < 6; tryN++) {
      try {
        cache[key] = await lookup(w.w, tryN);
        break;
      } catch (e) {
        if (tryN === 5) break;
        await sleep(500 * (tryN + 1));
      }
    }
    i++;
    if (i % 50 === 0) {
      writeFileSync(cachePath, JSON.stringify(cache));
      console.log(i, '/', need.length);
    }
  }
}
await Promise.all(Array.from({ length: 2 }, worker));
writeFileSync(cachePath, JSON.stringify(cache));

let filled = 0;
for (const w of data.words) {
  if (w.def) continue;
  const hit = cache[w.w.toLowerCase()];
  if (!hit || hit.miss || hit.err || !hit.def) continue;
  w.def = hit.def;
  if (hit.pos) w.pos = hit.pos;
  if (hit.ex) w.ex = hit.ex;
  if (hit.ipa) w.ipa = hit.ipa.startsWith('/') ? hit.ipa : `/${hit.ipa.replace(/^\/|\/$/g, '')}/`;
  delete w.zh;
  filled++;
}
if (!data.src.some((s) => s.name === 'Wiktionary')) {
  data.src.push({ name: 'Wiktionary', url: 'https://en.wiktionary.org', license: 'CC BY-SA 3.0' });
}
writeFileSync(wordsPath, JSON.stringify(data));
const still = data.words.filter((w) => !w.def).length;
console.log(JSON.stringify({ filled, still, bytes: Buffer.byteLength(JSON.stringify(data)) }));
