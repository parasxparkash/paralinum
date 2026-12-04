/* Sync without accounts or passwords.

   Permanent link: a random secret S (32 bytes) is kept only on your devices.
   From it (HKDF) we derive: the id of the copy on the server, the write token and an AES-256-GCM key.
   The server receives only an encrypted, compressed snapshot of the data — it cannot be read without S.

   Linking a device: a one-time 16-character code = 6 characters of a server "mailbox" + 10 characters of key.
   The key part never leaves the devices (in the QR link it comes after #, which browsers never send to the server).
   The mailbox holds S (or the whole snapshot for a one-off transfer) encrypted with the key from the code; it lives 3 minutes
   and is deleted on the first read. */
(() => {
  const A = window.App;
  const enc = new TextEncoder();
  const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

  class SyncError extends Error {
    constructor(kind) { super(kind); this.kind = kind; }
  }

  /* ---------- bytes and encryption ---------- */
  function toB64(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function fromB64(b64) {
    const s = atob(b64);
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
  const b64url = (bytes) => toB64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  const randomB32 = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => B32[b & 31]).join('');

  async function gzip(text) {
    const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  async function gunzip(bytes) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).text();
  }
  async function seal(key, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, await gzip(JSON.stringify(obj))));
    const out = new Uint8Array(12 + ct.length);
    out.set(iv);
    out.set(ct, 12);
    return toB64(out);
  }
  async function unseal(key, b64) {
    const buf = fromB64(b64);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.subarray(0, 12) }, key, buf.subarray(12));
    return JSON.parse(await gunzip(new Uint8Array(plain)));
  }

  async function derive(secretB64) {
    const base = await crypto.subtle.importKey('raw', fromB64(secretB64), 'HKDF', false, ['deriveBits']);
    const bits = async (info, n) => new Uint8Array(await crypto.subtle.deriveBits(
      { name: 'HKDF', hash: 'SHA-256', salt: enc.encode('ordkort-sync-v1'), info: enc.encode(info) }, base, n * 8));
    return {
      id: hex(await bits('id', 16)),
      token: b64url(await bits('auth', 32)),
      key: await crypto.subtle.importKey('raw', await bits('enc', 32), 'AES-GCM', false, ['encrypt', 'decrypt']),
    };
  }
  async function pairKey(keyPart) {
    const base = await crypto.subtle.importKey('raw', enc.encode(keyPart), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('ordkort-pair-v1'), iterations: 250000 },
      base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }

  /* ---------- state (a separate localStorage key: never goes into backups) ---------- */
  let cfg = null; // { s, v, at, dirty, first }
  let keys = null;
  const status = { state: 'off', at: 0 };
  const listeners = new Set();

  function loadCfg() {
    try { cfg = JSON.parse(A.store.kvGet(A.config.syncKey) || 'null'); } catch { cfg = null; }
    if (cfg && !cfg.s) cfg = null;
    status.state = cfg ? 'idle' : 'off';
    status.at = cfg?.at || 0;
  }
  function saveCfg() {
    if (cfg) A.store.kvSet(A.config.syncKey, JSON.stringify(cfg));
    else A.store.kvDel(A.config.syncKey);
  }
  function setStatus(state, extra = {}) {
    Object.assign(status, { state, ...extra });
    listeners.forEach((fn) => { try { fn(status); } catch { /* ignore */ } });
  }
  const enabled = () => !!cfg?.s;
  async function ready() {
    if (!keys && cfg?.s) keys = await derive(cfg.s);
    return keys;
  }

  // through the site's API client, which also tries the API's spare address (js/ai.js call)
  async function request(path, opts = {}) {
    try {
      return await A.ai.call(path, opts);
    } catch (e) {
      throw new SyncError(e?.kind === 'offline' ? 'offline' : 'network');
    }
  }

  /* ---------- sync loop ---------- */
  let running = null;
  function syncNow() {
    if (!enabled()) return Promise.resolve();
    if (running) return running;
    running = (async () => {
      let restart = false;
      setStatus('syncing');
      try {
        const k = await ready();
        const headers = { 'X-Sync-Token': k.token };
        for (let attempt = 0; attempt < 4; attempt++) {
          const r = await request(`sync/${k.id}?since=${cfg.v}`, { headers });
          if (r.status === 404 && cfg.v > 0) {
            // the copy was deleted: start a new one from this device instead of staying local-only
            cfg = null; keys = null; saveCfg();
            setStatus('off');
            A.toast(A.t('sync.removed'));
            restart = true;
            break;
          }
          if (r.status === 403) throw new SyncError('forbidden');
          if (!r.ok && r.status !== 404 && r.status !== 204) throw new SyncError('server');
          let ahead = cfg.dirty || cfg.v === 0;
          if (r.status === 200) {
            const { v, d } = await r.json();
            const remote = await unseal(k.key, d);
            const res = A.store.merge(remote, { preferRemoteSettings: !!cfg.first });
            cfg.first = false;
            cfg.v = v;
            ahead = cfg.dirty || res.ahead;
            if (res.changed) { A.applyTheme?.(); A.refresh?.(); }
          }
          if (restart || !ahead) break;
          const body = JSON.stringify({ v: cfg.v, d: await seal(k.key, A.store.snapshot()) });
          const p = await request(`sync/${k.id}`, { method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' }, body });
          if (p.status === 409) continue; // someone was first — fetch their version and merge
          if (p.status === 413) throw new SyncError('too_large');
          if (!p.ok) throw new SyncError(p.status === 429 ? 'slow' : 'server');
          cfg.v = (await p.json()).v;
          cfg.dirty = false;
          break;
        }
        if (!restart) {
          cfg.at = Date.now();
          saveCfg();
          setStatus('idle', { at: cfg.at, error: '' });
          mediaSync(); // the files the cards refer to, after the cards themselves
        }
      } catch (e) {
        setStatus('error', { error: e.kind || 'server' });
      } finally {
        running = null;
      }
      if (restart) await ensure();
    })();
    return running;
  }

  /* ---------- files: recordings from Anki and photos of your own ----------
     The copy holds only their names (a hash of the bytes). Each file travels on its own, encrypted with the copy's key
     (not compressed: audio and JPEG already are): a device sends what it has and the copy has not, and fetches what
     its cards need and it has not. Gently: one file at a time, a little apart, and what is left waits for the next
     sync. Pictures found on the web are not sent: every device fetches them again from where they came from. */
  async function sealBytes(key, blob) {
    const type = enc.encode(blob.type || 'application/octet-stream');
    const plain = new Uint8Array(1 + type.length + blob.size);
    plain[0] = type.length;
    plain.set(type, 1);
    plain.set(new Uint8Array(await blob.arrayBuffer()), 1 + type.length);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));
    const out = new Uint8Array(12 + ct.length);
    out.set(iv);
    out.set(ct, 12);
    return toB64(out);
  }
  async function unsealBytes(key, b64) {
    const buf = fromB64(b64);
    const plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.subarray(0, 12) }, key, buf.subarray(12)));
    const type = new TextDecoder().decode(plain.subarray(1, 1 + plain[0]));
    return new Blob([plain.subarray(1 + plain[0])], { type });
  }
  // the names of the files the cards on this device refer to, in every language pair
  function wanted() {
    const out = new Set();
    try {
      for (const p of Object.values(A.store.allPairs || {})) {
        for (const c of Object.values(p.cards || {})) {
          if (c.audio) out.add(c.audio);
          if (c.img && !c.imgUrl) out.add(c.img);
        }
      }
    } catch { /* nothing to send */ }
    return out;
  }
  let mediaRunning = false;
  async function mediaSync() {
    if (mediaRunning || !enabled() || !A.idb) return;
    const need = wanted();
    if (!need.size) return;
    mediaRunning = true;
    let got = 0;
    try {
      const k = await ready();
      const headers = { 'X-Sync-Token': k.token };
      const r = await request(`media/${k.id}`, { headers });
      if (!r.ok) return;
      const remote = new Set((await r.json()).names || []);
      for (const name of need) {
        if (!enabled() || document.visibilityState === 'hidden') break;
        const have = await A.idb.mediaGet(name).catch(() => null);
        if (have && !remote.has(name)) {
          const p = await request(`media/${k.id}/${name}`, { method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ d: await sealBytes(k.key, have) }) });
          if (p.status === 429 || p.status === 413) break; // later, or the copy is full
        } else if (!have && remote.has(name)) {
          const g = await request(`media/${k.id}/${name}`, { headers });
          if (g.status === 429) break;
          if (!g.ok) continue;
          await A.idb.mediaPut(name, await unsealBytes(k.key, (await g.json()).d));
          got++;
        } else continue;
        await new Promise((res) => setTimeout(res, 250)); // well under the server's limit on bursts
      }
    } catch { /* offline or the server is busy: the next sync tries again */ } finally {
      mediaRunning = false;
      if (got) A.refresh?.();
    }
  }

  let timer = null;
  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(() => syncNow(), ms);
  }

  async function enable() {
    cfg = { s: toB64(crypto.getRandomValues(new Uint8Array(32))), v: 0, at: 0, dirty: true };
    keys = null;
    saveCfg();
    await syncNow();
    if (status.state === 'error') throw new SyncError(status.error);
  }

  let ensuring = null;
  function ensure() {
    if (enabled()) return syncNow();
    if (ensuring) return ensuring;
    ensuring = enable().catch(() => { /* offline or a full server: status is already error, and the timer retries */ })
      .finally(() => { ensuring = null; });
    return ensuring;
  }

  /* Drop the cloud copy and this device's key. The next ensure() starts a new copy. There is no local-only mode. */
  async function forget() {
    if (enabled()) {
      const k = await ready();
      const r = await request(`sync/${k.id}`, { method: 'DELETE', headers: { 'X-Sync-Token': k.token } });
      if (!r.ok && r.status !== 404) throw new SyncError('server');
    }
    cfg = null; keys = null;
    saveCfg();
    setStatus('off');
  }

  /* ---------- link codes ---------- */
  async function createCode(mode) {
    if (mode === 'link' && !enabled()) await enable();
    const keyPart = randomB32(10);
    const payload = mode === 'link' ? { kind: 'link', s: cfg.s } : { kind: 'transfer', data: A.store.snapshot() };
    const d = await seal(await pairKey(keyPart), payload);
    const r = await request('pair', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ d }) });
    if (r.status === 429) throw new SyncError('slow');
    if (r.status === 413) throw new SyncError('too_large');
    if (!r.ok) throw new SyncError('server');
    const { id, ttl } = await r.json();
    return { code: id + keyPart, slot: id, expires: Date.now() + ttl * 1000 };
  }

  async function codeAlive(slot) {
    const r = await request(`pair/${slot}?peek=1`);
    // only the server saying so means the code was taken: a refusal (a limit) or an error says nothing about it
    if (!r.ok) return true;
    return !!(await r.json()).alive;
  }

  const normCode = (raw) => String(raw || '').toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/U/g, 'V')
    .replace(/[^0-9A-Z]/g, '');
  const formatCode = (c) => c.match(c.length > 16 ? /.{1,6}/g : /.{1,4}/g).join('-');

  /* ---------- recovery key: the secret S as 54 characters (52 + 2 check characters) ---------- */
  const KEY_LEN = 54;
  function b32encode(bytes) {
    let bits = 0, val = 0, out = '';
    for (const b of bytes) {
      val = (val << 8) | b; bits += 8;
      while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; }
    }
    if (bits) out += B32[(val << (5 - bits)) & 31];
    return out;
  }
  function b32decode(str) {
    let bits = 0, val = 0;
    const out = [];
    for (const ch of str) {
      val = (val << 5) | B32.indexOf(ch); bits += 5;
      if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; }
    }
    return new Uint8Array(out);
  }
  async function checksum(bytes) {
    const h = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    return B32[h[0] & 31] + B32[h[1] & 31];
  }
  async function recoveryKey() {
    if (!enabled()) return '';
    const s = fromB64(cfg.s);
    return formatCode(b32encode(s) + (await checksum(s)));
  }
  async function restore(code) {
    const s = b32decode(code.slice(0, 52)).subarray(0, 32);
    if (s.length !== 32 || (await checksum(s)) !== code.slice(52)) throw new SyncError('bad_code');
    const prev = cfg;
    cfg = { s: toB64(s), v: 0, at: 0, dirty: false, first: true, restore: true };
    keys = null;
    const k = await ready();
    const r = await request(`sync/${k.id}`, { headers: { 'X-Sync-Token': k.token } });
    if (r.status === 404) { cfg = prev; keys = null; throw new SyncError('no_copy'); }
    if (!r.ok) { cfg = prev; keys = null; throw new SyncError(r.status === 429 ? 'slow' : 'server'); }
    cfg.dirty = A.store.ready;
    delete cfg.restore;
    saveCfg();
    await syncNow();
    if (status.state === 'error') throw new SyncError(status.error);
    return 'link';
  }

  async function join(raw) {
    const code = normCode(raw);
    if ([...code].some((c) => !B32.includes(c))) throw new SyncError('bad_code');
    if (code.length === KEY_LEN) return restore(code);
    if (code.length !== 16) throw new SyncError('bad_code');
    const r = await request(`pair/${code.slice(0, 6)}`);
    if (r.status === 404) throw new SyncError('gone');
    if (r.status === 429) throw new SyncError('slow');
    if (!r.ok) throw new SyncError('server');
    const { d } = await r.json();
    let payload;
    try { payload = await unseal(await pairKey(code.slice(6)), d); } catch { throw new SyncError('bad_code'); }

    if (payload.kind === 'transfer' && payload.data) {
      A.store.merge(payload.data, { preferRemoteSettings: true });
      return 'transfer';
    }
    if (payload.kind === 'link' && payload.s) {
      cfg = { s: payload.s, v: 0, at: 0, dirty: A.store.ready, first: true };
      keys = null;
      saveCfg();
      await syncNow();
      if (status.state === 'error') throw new SyncError(status.error);
      return 'link';
    }
    throw new SyncError('bad_code');
  }

  /* ---------- start ---------- */
  function start() {
    loadCfg();
    A.store.onChange(() => {
      if (!enabled()) { ensure(); return; }
      cfg.dirty = true;
      saveCfg();
      schedule(5000);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') {
        if (enabled() && cfg.dirty) syncNow();
        return;
      }
      if (enabled()) schedule(400);
      else ensure();
    });
    setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (enabled()) syncNow();
      else ensure();
    }, 10 * 60 * 1000);
    if (enabled()) schedule(1200);
    else ensure();
  }

  const errorText = (e) => A.t('sync.err_' + ({ gone: 'gone', bad_code: 'code', slow: 'slow', network: 'net', offline: 'net', too_large: 'large', no_copy: 'nocopy' }[e?.kind] || 'server'));

  A.sync = {
    start, syncNow, ensure, enable, forget, createCode, codeAlive, join, normCode, formatCode, errorText, recoveryKey, KEY_LEN,
    get enabled() { return enabled(); },
    get status() { return status; },
    onStatus: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    SyncError,
    _test: { seal, unseal, sealBytes, unsealBytes, derive, pairKey, b32encode, b32decode, checksum, toB64, fromB64 }, // for tests/sync.test.mjs
  };
})();
