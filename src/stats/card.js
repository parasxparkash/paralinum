/* Public counts of words learned per language, as JSON.
   GET /api/stats/<id> is what a GitHub portfolio fetches. Updating it needs the token from creation; only a hash is stored. */
import { HttpError, json, readJSON, str, sha256, randomCode, isCode, safeEqual } from '../core/util.js';
import { takeSimple } from '../core/limits.js';

const HOUR = 36e5;

function languagesOf(body, allowEmpty) {
  if (!body || !Array.isArray(body.languages)) throw new HttpError(400, 'bad_stats');
  const out = [];
  for (const row of body.languages.slice(0, 24)) {
    const code = str(row?.code, 12).toLowerCase();
    const name = str(row?.name, 40);
    const n = Math.round(Number(row?.n));
    if (!/^[a-z]{2,8}$/.test(code) || !name || !Number.isFinite(n) || n < 1 || n > 1_000_000) continue;
    out.push({ code, name, n });
  }
  if (!out.length && !allowEmpty) throw new HttpError(400, 'empty');
  return out.sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
}

function randomHex(n) {
  return [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function statsCreate(request, env, key) {
  await takeSimple(env, 'statcard', key, 20, HOUR);
  const languages = languagesOf(await readJSON(request, 8000), false);
  const token = randomHex(16);
  const auth = await sha256(token);
  const d = JSON.stringify({ languages });
  let id = '';
  for (let i = 0; i < 5; i++) {
    id = randomCode(8);
    const r = await env.DB.prepare('INSERT OR IGNORE INTO statcards (id, auth, d, t) VALUES (?, ?, ?, ?)').bind(id, auth, d, Date.now()).run();
    if (r.meta.changes) break;
    id = '';
  }
  if (!id) throw new HttpError(503, 'busy');
  return json({ id, token });
}

function bearer(request) {
  const header = request.headers.get('Authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!/^[a-f0-9]{32}$/.test(token)) throw new HttpError(401, 'no_token');
  return token;
}

export async function statsUpdate(request, env, id) {
  if (!isCode(id, 8)) throw new HttpError(404, 'gone');
  const token = bearer(request);
  const languages = languagesOf(await readJSON(request, 8000), true);
  const row = await env.DB.prepare('SELECT auth FROM statcards WHERE id = ?').bind(id).first();
  if (!row || !safeEqual(row.auth, await sha256(token))) throw new HttpError(401, 'no_token');
  await env.DB.prepare('UPDATE statcards SET d = ?, t = ? WHERE id = ?').bind(JSON.stringify({ languages }), Date.now(), id).run();
  return json({ id });
}

export async function statsGet(env, id) {
  if (!isCode(id, 8)) throw new HttpError(404, 'gone');
  const row = await env.DB.prepare('SELECT d FROM statcards WHERE id = ?').bind(id).first();
  if (!row) throw new HttpError(404, 'gone');
  const languages = JSON.parse(row.d).languages || [];
  return json({ id, languages }, 200, {
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=300',
  });
}
