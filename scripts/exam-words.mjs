// Builds public/data/exam-words.json from two open lists. Run:
//   node scripts/exam-words.mjs path/to/word-atlas.json path/to/collins.json
// Word Atlas (CC BY 4.0): IELTS entries with CEFR, English definitions and examples.
// Collins star vocabulary (MIT, from ECDICT): GRE and IELTS tags, frequency stars,
// and a gloss for words that list does not already cover.
import { readFileSync, writeFileSync } from 'node:fs';

const [atlasPath, collinsPath, outPath] = process.argv.slice(2);
if (!atlasPath || !collinsPath) {
  console.error('usage: node scripts/exam-words.mjs <word-atlas.json> <collins.json> [out]');
  process.exit(1);
}

const atlas = JSON.parse(readFileSync(atlasPath, 'utf8'));
const collins = JSON.parse(readFileSync(collinsPath, 'utf8'));
const by = new Map(collins.map((w) => [String(w.word).toLowerCase(), w]));
const seen = new Set();
const STAR = { 5: 'A2', 4: 'B1', 3: 'B2', 2: 'C1', 1: 'C2' };
const clip = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);

const words = [];
function push(o) {
  const out = {};
  for (const [k, v] of Object.entries(o)) {
    if (v == null || v === '' || v === 0) continue;
    out[k] = v;
  }
  if (!out.def && !out.zh) return;
  words.push(out);
}

for (const a of atlas) {
  const head = String(a.w || '').trim();
  const key = head.toLowerCase();
  if (!key || seen.has(key)) continue;
  seen.add(key);
  const c = by.get(key);
  const tags = c?.tags || [];
  let exams = 'i';
  if (tags.includes('gre')) exams += 'g';
  const senses = Array.isArray(a.senses) ? a.senses : [];
  const def = clip(senses.slice(0, 2).map((s) => s.en).filter(Boolean).join(' · '), 280);
  const hard = /^(B2|C1|C2)$/.test(a.cefr || '');
  const exs = Array.isArray(a.ex) ? a.ex : [];
  const ex = clip((hard ? exs[1]?.en : exs[0]?.en) || exs[0]?.en || exs[1]?.en || '', 260);
  const col = (Array.isArray(a.col) ? a.col : [])
    .slice(0, 3)
    .map((s) => clip(String(s).split('｜')[0], 40))
    .filter(Boolean)
    .join(' · ');
  push({
    w: head,
    ipa: a.uk || a.us || (c?.phonetic ? `/${c.phonetic}/` : ''),
    pos: clip(senses[0]?.pos || '', 16),
    def,
    ex,
    lv: a.cefr || '',
    exams,
    stars: c?.stars || 0,
    topic: a.topic || '',
    syn: (a.syn || []).slice(0, 4).join(', '),
    col,
  });
}

let extra = 0;
for (const c of collins) {
  const tags = c.tags || [];
  const ielts = tags.includes('ielts');
  const gre = tags.includes('gre');
  if (!ielts && !gre) continue;
  const key = String(c.word).toLowerCase();
  if (seen.has(key)) continue;
  seen.add(key);
  extra++;
  push({
    w: c.word,
    ipa: c.phonetic ? `/${c.phonetic}/` : '',
    zh: clip(c.translation, 160),
    lv: STAR[c.stars] || '',
    est: 1,
    exams: (ielts ? 'i' : '') + (gre ? 'g' : ''),
    stars: c.stars || 0,
  });
}

const LEVEL = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
words.sort((a, b) => (LEVEL[a.lv] || 9) - (LEVEL[b.lv] || 9) || a.w.localeCompare(b.w));

const payload = {
  src: [
    { name: 'Word Atlas contributors', url: 'https://github.com/designfuchen/word-atlas', license: 'CC BY 4.0' },
    { name: 'Collins star vocabulary (ECDICT)', url: 'https://github.com/cd155/collins-vocabulary', license: 'MIT' },
  ],
  words,
};
const out = outPath || new URL('../public/data/exam-words.json', import.meta.url);
writeFileSync(out, JSON.stringify(payload));
const bytes = Buffer.byteLength(JSON.stringify(payload));
console.log(JSON.stringify({
  words: words.length,
  extra,
  bytes,
  withDef: words.filter((w) => w.def).length,
  gre: words.filter((w) => w.exams?.includes('g')).length,
  ielts: words.filter((w) => w.exams?.includes('i')).length,
}, null, 2));
