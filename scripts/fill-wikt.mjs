// Replaces short or off-sense glosses on Collins-only words with the first clear Wiktionary definition.
// https://en.wiktionary.org (CC BY-SA). Words that already come from Word Atlas are left as they are.
import { readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const wordsPath = new URL('../public/data/exam-words.json', import.meta.url);
const cachePath = join(tmpdir(), 'paralinum-wikt-cache.json');
const data = JSON.parse(readFileSync(wordsPath, 'utf8'));
let cache = {};
try { cache = JSON.parse(readFileSync(cachePath, 'utf8')); } catch { /* first run */ }

const clip = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
const plain = (html) => clip(String(html || '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
  .replace(/\s+/g, ' '), 240);

function best(entry) {
  const senses = [];
  for (const block of entry.en || []) {
    for (const d of block.definitions || []) {
      const text = plain(d.definition).replace(/\s*\.\s*$/, '');
      if (text && text.split(/\s+/).length >= 4) senses.push({ pos: block.partOfSpeech || '', def: text });
    }
  }
  return senses[0] || null;
}

const weak = (w) => w.est && (!w.def || w.def.replace(/[.]$/, '').trim().split(/\s+/).length < 3);
const need = data.words.filter((w) => weak(w) && !cache[w.w.toLowerCase()]?.def);
console.log('to fetch', need.length);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function lookup(word, tryN) {
  const url = 'https://en.wiktionary.org/api/rest_v1/page/definition/' + encodeURIComponent(word);
  const r = await fetch(url, {
    signal: AbortSignal.timeout(12000),
    headers: { 'User-Agent': 'paralinum-vocab/1.0 (local study list; educational)', 'Api-User-Agent': 'paralinum-vocab/1.0' },
  });
  if (r.status === 404) return { miss: 1 };
  if (r.status === 429) {
    await sleep(Math.min(2 ** tryN, 20) * 1000);
    throw new Error('429');
  }
  if (!r.ok) throw new Error(String(r.status));
  const hit = best(await r.json());
  return hit || { miss: 1 };
}

let i = 0;
const queue = need.slice();
async function worker() {
  for (;;) {
    const w = queue.shift();
    if (!w) return;
    const key = w.w.toLowerCase();
    for (let tryN = 0; tryN < 5; tryN++) {
      try {
        cache[key] = await lookup(w.w, tryN);
        break;
      } catch {
        if (tryN === 4) cache[key] = { miss: 1 };
        else await sleep(400 * (tryN + 1));
      }
    }
    i++;
    if (i % 40 === 0) {
      writeFileSync(cachePath, JSON.stringify(cache));
      console.log(i, '/', need.length);
    }
    await sleep(120);
  }
}
await worker();
writeFileSync(cachePath, JSON.stringify(cache));

let filled = 0;
for (const w of data.words) {
  if (!w.est) continue;
  const hit = cache[w.w.toLowerCase()];
  if (!hit?.def) continue;
  w.def = hit.def;
  if (hit.pos) w.pos = clip(hit.pos, 16);
  delete w.zh;
  filled++;
}
writeFileSync(wordsPath, JSON.stringify(data));
console.log(JSON.stringify({
  filled,
  still: data.words.filter((w) => !w.def).length,
  abate: data.words.find((w) => w.w === 'abate')?.def,
}));
