// Intermediate and advanced English for the words list and practice.
// Headwords: 新东方 IELTS and GMAT books collected in https://github.com/kajweb/dict
// Definitions already in exam-words.json stay (Word Atlas, CC BY 4.0; Collins, MIT).
// Words those lists do not define take a short gloss from Wordset (CC BY 4.0).
// Beginner entries (A1, A2) are left out.
//
//   node scripts/en-words.mjs <IELTS.jsonl> <GMAT.jsonl>
import { readFileSync, writeFileSync } from 'node:fs';

const [ieltsPath, gmatPath, outPath] = process.argv.slice(2);
if (!ieltsPath || !gmatPath) {
  console.error('usage: node scripts/en-words.mjs <IELTS.jsonl> <GMAT.jsonl> [out]');
  process.exit(1);
}

const HARD = new Set(['B1', 'B2', 'C1', 'C2']);
const LEVEL = { B1: 3, B2: 4, C1: 5, C2: 6 };
const POS = {
  n: 'n.', v: 'v.', vt: 'v.', vi: 'v.', adj: 'adj.', adv: 'adv.', prep: 'prep.',
  conj: 'conj.', pron: 'pron.', art: 'art.', num: 'num.', int: 'interj.', aux: 'v.',
};
const clip = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);

function jsonl(path) {
  const rows = [];
  for (const line of readFileSync(path, 'utf8').split(/\n/)) {
    const t = line.trim();
    if (!t) continue;
    try { rows.push(JSON.parse(t)); } catch { /* a broken line is skipped */ }
  }
  return rows;
}

function books(path, tag) {
  const map = new Map();
  for (const row of jsonl(path)) {
    const head = String(row.headWord || '').trim();
    const key = head.toLowerCase();
    if (!/^[a-z][a-z'-]{1,40}$/.test(key)) continue;
    const c = row.content?.word?.content || {};
    const prev = map.get(key) || { w: head, pos: '', ipa: '', exams: '' };
    if (!prev.exams.includes(tag)) prev.exams += tag;
    if (!prev.pos) prev.pos = String((c.trans || [])[0]?.pos || '');
    if (!prev.ipa) prev.ipa = String(c.ukphone || c.usphone || '').trim();
    map.set(key, prev);
  }
  return map;
}

function mergeBooks(a, b) {
  for (const [key, row] of b) {
    const prev = a.get(key);
    if (!prev) { a.set(key, row); continue; }
    for (const ch of row.exams) if (!prev.exams.includes(ch)) prev.exams += ch;
    if (!prev.pos) prev.pos = row.pos;
    if (!prev.ipa) prev.ipa = row.ipa;
  }
  return a;
}

function ipaOf(s) {
  const t = String(s || '').trim();
  if (!t) return '';
  return t.startsWith('/') ? t : `/${t}/`;
}
function posOf(s) {
  const x = String(s || '').toLowerCase().replace(/\.$/, '').trim();
  return POS[x] || (x ? clip(x, 12) : '');
}
function wantPos(pos) {
  const p = String(pos || '').toLowerCase();
  if (p.startsWith('n')) return 'noun';
  if (p.startsWith('v')) return 'verb';
  if (p.startsWith('adj')) return 'adjective';
  if (p.startsWith('adv')) return 'adverb';
  return '';
}

const ielts = books(ieltsPath, 'i');
const gmat = books(gmatPath, 'm');
const listed = mergeBooks(ielts, gmat);
const exam = JSON.parse(readFileSync(new URL('../public/data/exam-words.json', import.meta.url), 'utf8'));

const words = new Map();
for (const w of exam.words || []) {
  if (!HARD.has(w.lv)) continue;
  const key = String(w.w || '').toLowerCase();
  if (!key) continue;
  const book = listed.get(key);
  let exams = String(w.exams || '');
  if (book) {
    if (book.exams.includes('i') && !exams.includes('i')) exams += 'i';
    if (book.exams.includes('m') && !exams.includes('m')) exams += 'm';
  }
  words.set(key, { ...w, exams });
}

let added = 0;
for (const [key, book] of listed) {
  if (words.has(key)) continue;
  added++;
  words.set(key, {
    w: book.w,
    ipa: ipaOf(book.ipa),
    pos: posOf(book.pos),
    lv: book.exams.includes('m') ? 'C1' : 'B2',
    est: 1,
    exams: book.exams,
  });
}

const need = [...words.values()].filter((w) => !w.def);
const byLetter = new Map();
for (const w of need) {
  const letter = w.w[0].toLowerCase();
  if (!/[a-z]/.test(letter)) continue;
  if (!byLetter.has(letter)) byLetter.set(letter, []);
  byLetter.get(letter).push(w);
}

async function wordset(letter) {
  const url = `https://raw.githubusercontent.com/wordset/wordset-dictionary/master/data/${letter}.json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(url + ' ' + res.status);
  return res.json();
}

function gloss(entry, pos) {
  const meanings = Array.isArray(entry?.meanings) ? entry.meanings : [];
  const want = wantPos(pos);
  const ranked = [...meanings].sort((a, b) => (want && a.speech_part === want ? 0 : 1) - (want && b.speech_part === want ? 0 : 1));
  const def = clip(ranked.slice(0, 2).map((m) => m.def).filter(Boolean).join(' · '), 240);
  const head = String(entry.word || '');
  const re = new RegExp('(?<![\\p{L}\\p{M}\\p{N}])' + head.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{M}\\p{N}])', 'iu');
  const ex = clip(ranked.find((m) => m.example && re.test(m.example))?.example || '', 220);
  const syn = (ranked[0]?.synonyms || []).slice(0, 4).join(', ');
  return { def, ex, syn };
}

let filled = 0;
const letters = [...byLetter.keys()];
for (let i = 0; i < letters.length; i += 4) {
  const batch = letters.slice(i, i + 4);
  const dicts = await Promise.all(batch.map((letter) => wordset(letter)));
  batch.forEach((letter, n) => {
    const dict = dicts[n];
    for (const w of byLetter.get(letter)) {
      const entry = dict[w.w.toLowerCase()] || dict[w.w];
      if (!entry) continue;
      const g = gloss(entry, w.pos);
      if (!g.def) continue;
      w.def = g.def;
      if (!w.ex && g.ex) w.ex = g.ex;
      if (!w.syn && g.syn) w.syn = g.syn;
      if (!w.pos && entry.meanings?.[0]?.speech_part) w.pos = posOf(entry.meanings[0].speech_part);
      filled++;
    }
  });
}

const kept = [...words.values()].filter((w) => w.def);
kept.sort((a, b) => (LEVEL[b.lv] || 0) - (LEVEL[a.lv] || 0) || a.w.localeCompare(b.w));
const payload = {
  src: [
    { name: '新东方 IELTS and GMAT headwords, via kajweb/dict', url: 'https://github.com/kajweb/dict' },
    { name: 'Word Atlas contributors', url: 'https://github.com/designfuchen/word-atlas', license: 'CC BY 4.0' },
    { name: 'Collins star vocabulary (ECDICT)', url: 'https://github.com/cd155/collins-vocabulary', license: 'MIT' },
    { name: 'Wordset dictionary', url: 'https://github.com/wordset/wordset-dictionary', license: 'CC BY 4.0' },
  ],
  words: kept.map((w) => {
    const o = {};
    for (const [k, v] of Object.entries(w)) {
      if (v == null || v === '' || v === 0) continue;
      o[k] = v;
    }
    return o;
  }),
};
const out = outPath || new URL('../public/data/en-words.json', import.meta.url);
writeFileSync(out, JSON.stringify(payload));
console.log(JSON.stringify({
  listed: listed.size,
  fromExam: kept.length - filled,
  addedFromBooks: added,
  filledFromWordset: filled,
  kept: kept.length,
  dropped: words.size - kept.length,
  gmat: kept.filter((w) => w.exams?.includes('m')).length,
  ielts: kept.filter((w) => w.exams?.includes('i')).length,
  bytes: Buffer.byteLength(JSON.stringify(payload)),
}, null, 2));
