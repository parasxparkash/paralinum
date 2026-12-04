// German cards from https://github.com/IamHamud/German-Language-Community (CC BY-SA: Wiktionary).
// Writes public/data/de-words.json. Pass local jsonl files, or no args to download them.
import { readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1'];
const BASE = 'https://raw.githubusercontent.com/IamHamud/German-Language-Community/main/data/vocabulary/';
const clip = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);

async function textOf(level) {
  const arg = process.argv[2 + LEVELS.indexOf(level)];
  if (process.argv[2] && !process.argv[2].startsWith('http')) return readFileSync(arg, 'utf8');
  const res = await fetch(BASE + level + '.jsonl');
  if (!res.ok) throw new Error(level + ' ' + res.status);
  return res.text();
}

const words = [];
const seen = new Set();
for (const level of LEVELS) {
  const text = await textOf(level);
  for (const line of text.split(/\n/)) {
    if (!line.trim()) continue;
    let row;
    try { row = JSON.parse(line); } catch { continue; }
    const w = clip(row.german, 80);
    const en = clip(row.english, 160);
    const key = w.toLowerCase();
    if (!w || !en || seen.has(key)) continue;
    seen.add(key);
    words.push({
      w,
      en,
      alt: clip(row.all_translations, 120),
      g: clip(row.gender, 8),
      pos: clip(row.pos, 16),
      lv: level.toUpperCase(),
      ex: clip(row.example_de, 200),
      exEn: clip(row.example_en, 200),
    });
  }
}
const order = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };
words.sort((a, b) => (order[a.lv] || 9) - (order[b.lv] || 9) || a.w.localeCompare(b.w, 'de'));
const payload = {
  src: [{ name: 'German Language Community', url: 'https://github.com/IamHamud/German-Language-Community', license: 'CC BY-SA 4.0' }],
  words,
};
const out = new URL('../public/data/de-words.json', import.meta.url);
writeFileSync(out, JSON.stringify(payload));
console.log(JSON.stringify({ words: words.length, bytes: Buffer.byteLength(JSON.stringify(payload)) }));
