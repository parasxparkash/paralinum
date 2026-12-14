/* Public words learned per language, as JSON.
   GET /api/stats/<id> is the counts. GET /api/stats/<id>/words is the list a GitHub portfolio
   downloads (repository variable WORDS_URL). Both are read from the account at that moment,
   and only the first read of a day does that: later reads that day get the same JSON.
   The counts address leaves the words out. The words address is public to anyone who has it. */
import { App } from '../core/shared.js';
import { HttpError, json, norm, today, isCode } from '../core/util.js';

const KNOWN_BOX = 4;

export function languagesFrom(data) {
  const bags = new Map();
  const add = (code, word) => {
    const c = String(code || '').toLowerCase();
    const w = norm(word);
    if (!/^[a-z]{2,8}$/.test(c) || !w) return;
    let set = bags.get(c);
    if (!set) bags.set(c, set = new Set());
    set.add(w);
  };
  const take = (key) => {
    const text = String(key || '');
    const i = text.indexOf(':');
    if (i > 0) add(text.slice(0, i), text.slice(i + 1));
  };
  const words = data?.words && typeof data.words === 'object' ? data.words : {};
  for (const k of [].concat(words.learned || [], words.known || [])) take(k);
  const pairs = data?.pairs && typeof data.pairs === 'object' ? data.pairs : {};
  for (const [pair, p] of Object.entries(pairs)) {
    const target = String(pair).split(':')[0];
    const cards = p?.cards && typeof p.cards === 'object' ? p.cards : {};
    for (const c of Object.values(cards)) {
      if ((Math.round(Number(c?.box)) || 0) >= KNOWN_BOX) add(target, c?.term);
    }
  }
  return [...bags.entries()]
    .map(([code, set]) => ({
      code,
      name: App.langs.name(code),
      n: set.size,
      words: [...set].sort((a, b) => a.localeCompare(b)),
    }))
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name))
    .slice(0, 24);
}

const countsOf = (languages) => (languages || []).map(({ code, name, n }) => ({ code, name, n }));
const wordsOf = (languages) => (languages || []).map(({ code, name, words }) => ({
  code, name, words: Array.isArray(words) ? words : [],
}));
const hasWords = (rows) => Array.isArray(rows) && rows.every((row) => Array.isArray(row?.words));

function publish(id, languages, kind) {
  return json({ id, languages: kind === 'words' ? wordsOf(languages) : countsOf(languages) }, 200, {
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=300',
  });
}

function savedOf(text) {
  try {
    const v = JSON.parse(text);
    return v && typeof v === 'object' ? v : {};
  } catch { return {}; }
}

async function live(env, uid, kind) {
  const account = await env.DB.prepare('SELECT id FROM accounts WHERE id = ?').bind(uid).first();
  if (!account) throw new HttpError(404, 'gone');
  const row = await env.DB.prepare('SELECT d FROM statcards WHERE id = ?').bind(uid).first();
  const saved = savedOf(row?.d);
  const day = today();
  const fresh = saved.day === day && Array.isArray(saved.languages) && (kind !== 'words' || hasWords(saved.languages));
  if (fresh) return publish(uid, saved.languages, kind);
  const dataRow = await env.DB.prepare('SELECT d FROM account_data WHERE uid = ?').bind(uid).first();
  let data = {};
  try { data = dataRow ? JSON.parse(dataRow.d) : {}; } catch { data = {}; }
  const languages = languagesFrom(data);
  await env.DB.prepare(
    'INSERT INTO statcards (id, auth, d, t) VALUES (?1, ?1, ?2, ?3) ON CONFLICT(id) DO UPDATE SET d = ?2, t = ?3',
  ).bind(uid, JSON.stringify({ day, languages }), Date.now()).run();
  return publish(uid, languages, kind);
}

async function read(env, id, kind) {
  if (isCode(id, 10)) return live(env, id, kind);
  if (!isCode(id, 8)) throw new HttpError(404, 'gone');
  const row = await env.DB.prepare('SELECT auth, d FROM statcards WHERE id = ?').bind(id).first();
  if (!row) throw new HttpError(404, 'gone');
  const saved = savedOf(row.d);
  // an older address that stored a snapshot, or one tied to an account before the account id was the address
  if (!isCode(row.auth, 10)) return publish(id, Array.isArray(saved.languages) ? saved.languages : [], kind);
  return live(env, row.auth, kind);
}

export function statsGet(env, id) {
  return read(env, id, 'counts');
}

export function wordsGet(env, id) {
  return read(env, id, 'words');
}
