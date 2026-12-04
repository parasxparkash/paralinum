// Word lists for the languages offered on the words page besides English and German.
// Writes public/data/{sa,te,ta,ru,ko,ja,zh}-words.json. Run: node scripts/lang-words.mjs
//
// Japanese: JLPT N5–N1 notes (MIT), from lists by Jonathan Waller (CC BY).
// Chinese: HSK vocabulary in complete-hsk-vocabulary (MIT).
// Russian: OpenRussian dictionary (CC BY-SA 4.0), ranked with FrequencyWords (CC BY-SA 4.0).
// Korean: Kengdic (MPL 2.0), ranked with FrequencyWords (CC BY-SA 4.0).
// Sanskrit, Telugu, Tamil: English Wiktionary via kaikki.org (CC BY-SA 4.0),
// kept when the meaning is an everyday English word (FrequencyWords, CC BY-SA 4.0).
import { writeFileSync } from 'node:fs';

const clip = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
const LV = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
const STOP = new Set('a an the to of in for and or but with from on at by as into onto if so not no yes than then be is are was were it its this that one who which when where his her their our your'.split(' '));
const SKIP_GLOSS = /^(obsolete|archaic|rare|dated|nonstandard|alternative|abbreviation|initialism|acronym|clipping|form of|see |synonym|plural of|singular of|comparative|superlative|inflection of|misspelling|romanization|transliteration|surname|given name|a surname|a given name)/i;
const SKIP_POS = new Set(['name', 'romanization', 'character', 'prefix', 'suffix', 'interfix', 'infix', 'symbol', 'punct', 'phrase', 'proverb', 'conj']);

function lvFromRank(rank) {
  if (rank <= 300) return 'A1';
  if (rank <= 800) return 'A2';
  if (rank <= 1800) return 'B1';
  if (rank <= 3500) return 'B2';
  if (rank <= 8000) return 'C1';
  return 'C2';
}

async function textOf(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url + ' ' + res.status);
  return res.text();
}

function freqMap(text, { script, limit }) {
  const map = new Map();
  for (const line of text.split(/\n/)) {
    const m = /^(\S+)\s+(\d+)\s*$/.exec(line);
    if (!m || (script && !script.test(m[1]))) continue;
    const w = m[1].normalize('NFC').toLowerCase();
    if (map.has(w)) continue;
    map.set(w, map.size + 1);
    if (map.size >= limit) break;
  }
  return map;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; }
        else q = false;
      } else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cur);
      cur = '';
      if (row.some((x) => x)) rows.push(row);
      row = [];
    } else cur += c;
  }
  if (cur || row.length) { row.push(cur); if (row.some((x) => x)) rows.push(row); }
  return rows;
}

function emit(code, words, src) {
  const plain = (w) => String(w).replace(/^[^\p{L}\p{N}]+/u, '');
  words.sort((a, b) => (LV[a.lv] || 9) - (LV[b.lv] || 9) || (a.rank || 9e9) - (b.rank || 9e9) || plain(a.w).localeCompare(plain(b.w), code));
  const payload = {
    src,
    words: words.map((w) => {
      const o = {};
      for (const [k, v] of Object.entries(w)) {
        if (k === 'rank' || k === 'key' || k === 'score' || v == null || v === '') continue;
        o[k] = v;
      }
      return o;
    }),
  };
  const path = new URL(`../public/data/${code}-words.json`, import.meta.url);
  const text = JSON.stringify(payload);
  writeFileSync(path, text);
  console.log(JSON.stringify({ lang: code, words: words.length, bytes: Buffer.byteLength(text) }));
}

async function buildJa() {
  const levels = [['n5', 'A1'], ['n4', 'A2'], ['n3', 'B1'], ['n2', 'B2'], ['n1', 'C1']];
  const seen = new Set();
  const words = [];
  for (const [file, lv] of levels) {
    const rows = parseCsv(await textOf(`https://raw.githubusercontent.com/jamsinclair/open-anki-jlpt-decks/main/src/${file}.csv`));
    const head = rows[0].map((x) => x.trim());
    const iW = head.indexOf('expression');
    const iR = head.indexOf('reading');
    const iM = head.indexOf('meaning');
    for (const row of rows.slice(1)) {
      const w = clip(row[iW], 40);
      const en = clip(row[iM], 160);
      if (!w || !en || seen.has(w)) continue;
      seen.add(w);
      const reading = clip(row[iR], 40);
      words.push({ w, en, ipa: reading && reading !== w ? reading : '', lv });
    }
  }
  emit('ja', words, [{
    name: 'open-anki-jlpt-decks',
    url: 'https://github.com/jamsinclair/open-anki-jlpt-decks',
    license: 'MIT',
  }, {
    name: 'JLPT resources by Jonathan Waller',
    url: 'https://www.tanos.co.uk/jlpt/',
    license: 'CC BY',
  }]);
}

const ZH_POS = {
  n: 'noun', v: 'verb', a: 'adj', ad: 'adv', d: 'adv', r: 'pron', m: 'num', q: 'mw',
  p: 'prep', c: 'conj', u: 'part', y: 'part', e: 'interj', vn: 'verb', an: 'adj',
};
function zhLevel(tags) {
  const news = [];
  const olds = [];
  for (const t of tags || []) {
    const n = /^n(\d)$/.exec(t);
    const o = /^o(\d)$/.exec(t);
    if (n) news.push(+n[1]);
    if (o) olds.push(+o[1]);
  }
  const n = news.length ? Math.min(...news) : (olds.length ? Math.min(...olds) : 7);
  return ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'C2'][Math.min(n, 7) - 1];
}

async function buildZh() {
  const data = JSON.parse(await textOf('https://github.com/drkameleon/complete-hsk-vocabulary/raw/main/complete.min.json'));
  const words = [];
  const seen = new Set();
  for (const row of data) {
    const w = clip(row.s, 24);
    if (!w || seen.has(w)) continue;
    const meanings = [];
    let pinyin = '';
    for (const f of row.f || []) {
      if (!pinyin && f.i?.y) pinyin = f.i.y;
      for (const m of f.m || []) {
        const bit = clip(m, 80);
        if (bit && !meanings.includes(bit) && meanings.length < 3) meanings.push(bit);
      }
    }
    const en = clip(meanings.join(', '), 160);
    if (!en) continue;
    seen.add(w);
    const pos = ZH_POS[(row.p || [])[0]] || '';
    words.push({ w, en, ipa: clip(pinyin, 40), pos, lv: zhLevel(row.l), rank: row.q || 9e9 });
  }
  emit('zh', words, [{
    name: 'complete-hsk-vocabulary',
    url: 'https://github.com/drkameleon/complete-hsk-vocabulary',
    license: 'MIT',
  }]);
}

function accent(s) {
  return String(s || '').replace(/(.)'/g, '$1\u0301');
}

async function buildRu(freq) {
  const files = [
    ['nouns.csv', 'noun'],
    ['verbs.csv', 'verb'],
    ['adjectives.csv', 'adj'],
    ['others.csv', ''],
  ];
  const by = new Map();
  for (const [file, pos] of files) {
    const text = await textOf('https://raw.githubusercontent.com/Badestrand/russian-dictionary/master/' + file);
    const lines = text.split(/\n/);
    const head = lines[0].split('\t');
    const iBare = head.indexOf('bare');
    const iAcc = head.indexOf('accented');
    const iEn = head.indexOf('translations_en');
    const iG = head.indexOf('gender');
    for (const line of lines.slice(1)) {
      if (!line) continue;
      const col = line.split('\t');
      const bare = clip(col[iBare], 40).toLowerCase();
      const rank = freq.get(bare.replace(/ё/g, 'е'));
      const en = clip(col[iEn], 160);
      if (!bare || !en || !rank) continue;
      const word = {
        w: bare,
        en,
        ipa: clip(accent(col[iAcc]), 48),
        pos,
        g: iG >= 0 ? clip(col[iG], 4) : '',
        lv: lvFromRank(rank),
        est: 1,
        rank,
      };
      const cur = by.get(bare);
      if (!cur || rank < cur.rank) by.set(bare, word);
    }
  }
  const words = [...by.values()].sort((a, b) => a.rank - b.rank).slice(0, 4000);
  emit('ru', words, [{
    name: 'OpenRussian',
    url: 'https://en.openrussian.org',
    license: 'CC BY-SA 4.0',
  }, {
    name: 'FrequencyWords',
    url: 'https://github.com/hermitdave/FrequencyWords',
    license: 'CC BY-SA 4.0',
  }]);
}

function koGloss(gloss, enRank) {
  const hit = glossHit(gloss, enRank);
  if (hit) return { text: hit.text, score: hit.rank };
  const g = gloss.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim().split(/[,;/]/)[0].trim();
  if (!g || g.length > 32 || g.split(/\s+/).length > 3) return null;
  return { text: clip(g, 40), score: 30000 + g.length };
}
async function buildKo(freq, enRank) {
  const text = await textOf('https://raw.githubusercontent.com/garfieldnate/kengdic/master/kengdic.tsv');
  const by = new Map();
  for (const line of text.split(/\n/).slice(1)) {
    if (!line) continue;
    const col = line.split('\t');
    if (col.length < 7) continue;
    const w = clip(col[1], 24).normalize('NFC');
    const hit = koGloss(col.slice(3, col.length - 3).join(' '), enRank);
    if (!w || !hit || /\s/.test(w) || !/[\uac00-\ud7a3]/.test(w) || /[A-Za-z0-9]/.test(w)) continue;
    const rank = freq.get(w);
    if (!rank) continue;
    const cur = by.get(w);
    if (!cur || hit.score < cur.score) by.set(w, { w, en: hit.text, lv: lvFromRank(rank), est: 1, rank, score: hit.score });
  }
  const words = [...by.values()].sort((a, b) => a.rank - b.rank).slice(0, 3500);
  emit('ko', words, [{
    name: 'Kengdic',
    url: 'https://github.com/garfieldnate/kengdic',
    license: 'MPL 2.0',
  }, {
    name: 'FrequencyWords',
    url: 'https://github.com/hermitdave/FrequencyWords',
    license: 'CC BY-SA 4.0',
  }]);
}

/* A learner gloss: one everyday English word, optionally with "to" for a verb. */
function glossHit(gloss, enRank) {
  let g = gloss.replace(/\([^)]*\)/g, ' ').replace(/\[[^\]]*\]/g, ' ').replace(/[“”"'!?()]/g, '').replace(/\s+/g, ' ').trim();
  g = g.split(/[;,/]/)[0].trim();
  if (!g || SKIP_GLOSS.test(g)) return null;
  const verb = /^to\s+/i.test(g);
  g = g.replace(/^(to|a|an|the)\s+/i, '');
  if (!/^[a-z]+$/i.test(g)) return null;
  const key = g.toLowerCase();
  if (key.length < 3 || STOP.has(key) || !enRank.has(key)) return null;
  return { rank: enRank.get(key), key, text: verb ? 'to ' + key : key };
}
function takeBalanced(items, enRank, limit, perKey = 2) {
  const groups = new Map();
  for (const w of items) {
    const arr = groups.get(w.key) || [];
    arr.push(w);
    groups.set(w.key, arr);
  }
  const keys = [...groups.keys()].sort((a, b) => (enRank.get(a) || 9e9) - (enRank.get(b) || 9e9));
  const words = [];
  for (const key of keys) {
    const weight = (w) => {
      const n = [...w.w].length;
      if (n >= 2 && n <= 8) return n;
      return 20 + n;
    };
    const arr = groups.get(key).sort((a, b) => weight(a) - weight(b) || a.en.length - b.en.length);
    for (const w of arr.slice(0, perKey)) words.push(w);
    if (words.length >= limit) break;
  }
  return words.slice(0, limit);
}

async function forLines(url, fn) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url + ' ' + res.status);
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  let n = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i);
      buf = buf.slice(i + 1);
      if (line.length > 1_500_000) continue;
      if (line) { n++; fn(line); }
      if (n % 200000 === 0) console.log(url.split('/').at(-2), n);
    }
  }
  if (buf.trim() && buf.length < 1_500_000) fn(buf);
  return n;
}

async function buildKaikki(code, script, enRank) {
  const url = `https://kaikki.org/dictionary/${{ sa: 'Sanskrit', te: 'Telugu', ta: 'Tamil' }[code]}/kaikki.org-dictionary-${{ sa: 'Sanskrit', te: 'Telugu', ta: 'Tamil' }[code]}.jsonl`;
  const by = new Map();
  const lines = await forLines(url, (line) => {
    let o;
    try { o = JSON.parse(line); } catch { return; }
    if (o.lang_code !== code || SKIP_POS.has(o.pos)) return;
    const w = clip(o.word, 24).normalize('NFC');
    if (!w || /\s/.test(w) || !script.test(w) || /[A-Za-z0-9]/.test(w)) return;
    let best = null;
    for (const sense of o.senses || []) {
      for (const gloss of sense.glosses || []) {
        const hit = glossHit(gloss, enRank);
        if (hit && (!best || hit.rank < best.rank)) best = hit;
      }
    }
    if (!best) return;
    const ipa = clip((o.sounds || []).find((s) => s.ipa)?.ipa || '', 40);
    const cur = by.get(w);
    if (!cur || best.rank < cur.rank) {
      by.set(w, { w, en: best.text, key: best.key, pos: clip(o.pos, 16), ipa: cur?.ipa || ipa, lv: lvFromRank(best.rank), est: 1, rank: best.rank });
    }
  });
  console.log(code, 'lines', lines, 'kept', by.size);
  const words = takeBalanced([...by.values()], enRank, 8000, 25);
  emit(code, words, [{
    name: 'English Wiktionary via kaikki.org',
    url: 'https://kaikki.org/',
    license: 'CC BY-SA 4.0',
  }, {
    name: 'FrequencyWords',
    url: 'https://github.com/hermitdave/FrequencyWords',
    license: 'CC BY-SA 4.0',
  }]);
}

const enText = await textOf('https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/en/en_50k.txt');
const enRank = freqMap(enText, { limit: 5000 });
const ruFreq = freqMap(await textOf('https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/ru/ru_50k.txt'), {
  script: /^[\u0400-\u04ff]+$/,
  limit: 20000,
});
const koFreq = freqMap(await textOf('https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/ko/ko_50k.txt'), {
  script: /[\uac00-\ud7a3]/,
  limit: 20000,
});
console.log(JSON.stringify({ en: enRank.size, ruFreq: ruFreq.size, koFreq: koFreq.size }));

await buildJa();
await buildZh();
await buildRu(ruFreq);
await buildKo(koFreq, enRank);
await buildKaikki('te', /[\u0c00-\u0c7f]/, enRank);
await buildKaikki('ta', /[\u0b80-\u0bff]/, enRank);
await buildKaikki('sa', /[\u0900-\u097f]/, enRank);
