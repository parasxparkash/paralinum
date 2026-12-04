/* Email login. The server keeps the account and one copy of that person's data.
   Passwords are stored as a PBKDF2 hash. A session token is random; only its hash is stored. */
import { HttpError, json, readJSON, sha256, str, safeEqual, randomCode } from '../core/util.js';
import { takeSimple } from '../core/limits.js';

const HOUR = 36e5;
const SESSION = 30 * 864e5;
const MAX_DATA = 1_900_000;
const enc = new TextEncoder();

const emailOf = (v) => {
  const s = str(v, 120).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : '';
};
const passwordOf = (v) => (typeof v === 'string' && v.length >= 8 && v.length <= 200 ? v : '');

function hex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function randomHex(n) {
  return hex(crypto.getRandomValues(new Uint8Array(n)));
}

async function hashPassword(password, saltHex) {
  const salt = new Uint8Array(saltHex.match(/../g).map((b) => parseInt(b, 16)));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  // Workers' WebCrypto refuses a PBKDF2 count above 100000 (NotSupportedError), so this is the highest it allows.
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, key, 256);
  return hex(bits);
}

async function bearer(request) {
  const header = request.headers.get('Authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!/^[a-f0-9]{64}$/.test(token)) throw new HttpError(401, 'no_token');
  return token;
}

async function userOf(request, env) {
  const token = await bearer(request);
  const row = await env.DB.prepare('SELECT uid, exp FROM sessions WHERE id = ?').bind(await sha256(token)).first();
  if (!row || row.exp < Date.now()) throw new HttpError(401, 'no_token');
  return row.uid;
}

async function issue(env, uid) {
  const token = randomHex(32);
  const exp = Date.now() + SESSION;
  await env.DB.prepare('INSERT INTO sessions (id, uid, exp) VALUES (?, ?, ?)').bind(await sha256(token), uid, exp).run();
  const account = await env.DB.prepare('SELECT id, email FROM accounts WHERE id = ?').bind(uid).first();
  return { token, id: account.id, email: account.email };
}

export async function register(request, env, key) {
  await takeSimple(env, 'register', key, 10, HOUR);
  const body = await readJSON(request, 4000);
  const email = emailOf(body.email);
  const password = passwordOf(body.password);
  if (!email) throw new HttpError(400, 'bad_email');
  if (!password) throw new HttpError(400, 'weak');
  const taken = await env.DB.prepare('SELECT id FROM accounts WHERE email = ?').bind(email).first();
  if (taken) throw new HttpError(409, 'email_taken');
  const salt = randomHex(16);
  const pass = await hashPassword(password, salt);
  let id = '';
  for (let i = 0; i < 5; i++) {
    id = randomCode(10);
    const r = await env.DB.prepare('INSERT OR IGNORE INTO accounts (id, email, salt, pass, t) VALUES (?, ?, ?, ?, ?)')
      .bind(id, email, salt, pass, Date.now()).run();
    if (r.meta.changes) break;
    id = '';
  }
  if (!id) throw new HttpError(503, 'busy');
  return json(await issue(env, id));
}

export async function login(request, env, key) {
  await takeSimple(env, 'login', key, 30, HOUR);
  const body = await readJSON(request, 4000);
  const email = emailOf(body.email);
  const password = typeof body.password === 'string' ? body.password : '';
  const row = email ? await env.DB.prepare('SELECT id, salt, pass FROM accounts WHERE email = ?').bind(email).first() : null;
  const hash = await hashPassword(password || ' ', row?.salt || '00'.repeat(16));
  if (!row || !safeEqual(hash, row.pass)) throw new HttpError(401, 'bad_login');
  return json(await issue(env, row.id));
}

export async function logout(request, env) {
  const token = await bearer(request);
  await env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(await sha256(token)).run();
  return json({ ok: true });
}

export async function me(request, env) {
  const uid = await userOf(request, env);
  const row = await env.DB.prepare('SELECT id, email FROM accounts WHERE id = ?').bind(uid).first();
  if (!row) throw new HttpError(401, 'no_token');
  return json({ id: row.id, email: row.email });
}

export async function readData(request, env) {
  const uid = await userOf(request, env);
  const row = await env.DB.prepare('SELECT v, d FROM account_data WHERE uid = ?').bind(uid).first();
  if (!row) return json({ v: 0, d: null });
  return json({ v: row.v, d: JSON.parse(row.d) });
}

export async function writeData(request, env) {
  const uid = await userOf(request, env);
  const body = await readJSON(request, MAX_DATA + 2000);
  if (!body.d || typeof body.d !== 'object' || Array.isArray(body.d)) throw new HttpError(400, 'bad_data');
  const text = JSON.stringify(body.d);
  if (text.length > MAX_DATA) throw new HttpError(413, 'too_large');
  const expected = Number(body.v) || 0;
  const row = await env.DB.prepare('SELECT v, d FROM account_data WHERE uid = ?').bind(uid).first();
  const now = Date.now();
  if (!row) {
    if (expected !== 0) throw new HttpError(409, 'conflict', { v: 0, d: null });
    await env.DB.prepare('INSERT INTO account_data (uid, v, d, t) VALUES (?, 1, ?, ?)').bind(uid, text, now).run();
    return json({ v: 1 });
  }
  if (row.v !== expected) throw new HttpError(409, 'conflict', { v: row.v, d: JSON.parse(row.d) });
  const r = await env.DB.prepare('UPDATE account_data SET d = ?, v = v + 1, t = ? WHERE uid = ? AND v = ?')
    .bind(text, now, uid, expected).run();
  if (!r.meta.changes) throw new HttpError(409, 'conflict', { v: row.v, d: JSON.parse(row.d) });
  return json({ v: expected + 1 });
}

export async function clearData(request, env) {
  const uid = await userOf(request, env);
  await env.DB.prepare('DELETE FROM account_data WHERE uid = ?').bind(uid).run();
  return json({ deleted: true });
}
