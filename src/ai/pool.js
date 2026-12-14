/* One copy of a word for every page. A card made for a deck, a word filled in by hand, and a dictionary entry
   all write the same record, and the next page reads it instead of asking the AI again. */
import { cacheGet, cacheSet } from '../core/db.js';
import { norm } from '../core/util.js';

export const lemmaKey = (target, native, term) => `lm1:${target}:${native}:${norm(term)}`;

const bareOf = (term) => {
  const parts = String(term || '').trim().split(/\s+/);
  return parts.length > 1 ? parts.slice(1).join(' ') : '';
};

export async function remember(env, target, native, words) {
  const seen = new Set();
  for (const w of words) {
    if (!w?.term || !w?.tr) continue;
    for (const term of [w.term, bareOf(w.term)]) {
      if (!term) continue;
      const k = lemmaKey(target, native, term);
      if (seen.has(k)) continue;
      seen.add(k);
      await cacheSet(env.DB, k, w);
    }
  }
}

/* The card already stored for this word, when its translation is the one asked for (or none was). */
export async function recall(env, target, native, term, tr = '') {
  if (!term) return null;
  const saved = await cacheGet(env.DB, lemmaKey(target, native, term));
  if (!saved?.term || !saved?.tr) return null;
  if (tr && tr.length > 1 && norm(saved.tr) !== norm(tr)) return null;
  return saved;
}

/* A card a dictionary entry can stand in for, so adding the word or filling a deck does not ask again. */
export function cardFromEntry(e) {
  if (!e || e.found === false || !e.lemma || !e.tr) return null;
  const ex = (e.senses || []).flatMap((s) => s.examples || []).find((x) => x?.text);
  const term = [e.article, e.lemma].filter(Boolean).join(' ');
  return {
    term, tr: e.tr, pos: String(e.pos || '').toLowerCase(), gram: '', forms: '',
    pron: e.pron || '', ex: ex?.text || '', ex_tr: ex?.tr || '',
  };
}

/* Headwords worth fetching with the one the learner opened. A word the dictionary does not have still
   names a few real ones ("did you mean"); those are fetched instead. */
export function relatedTerms(e) {
  if (!e) return [];
  const list = e.found === false ? (e.did_you_mean || []) : [
    e.lemma,
    ...(e.synonyms || []),
    ...(e.antonyms || []),
    ...(e.compounds || []),
    ...(e.alternatives || []).map((a) => a.lemma),
    ...(e.did_you_mean || []),
  ];
  const out = [];
  const seen = new Set();
  for (const raw of list) {
    const term = String(raw || '').trim();
    const k = norm(term);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(term);
  }
  return out.slice(0, 12);
}
