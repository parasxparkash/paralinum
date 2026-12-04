/* A Paralinum address → the app's route. Only its route (#/s/ID, /s/ID, #/lib/ID…) is used. */
(() => {
  const A = window.App;
  const ROUTES = new Set(['', 's', 'lib', 'look', 'library', 'dict', 'grammar', 'practice', 'link']);

  // an address (or a route) → the app's #/route, or null when it is not one of ours
  function routeOf(text) {
    const s = String(text || '').trim();
    if (!s) return null;
    let u;
    try { u = new URL(s, location.origin); } catch { return null; }
    if (!/^https?:$/.test(u.protocol)) return null;
    const path = /^\/(s|look|lib)\/([0-9A-Za-z]{8})\/?$/.exec(u.pathname); // a link's own address, as chat apps show it
    if (path) return `#/${path[1]}/${path[2].toUpperCase()}`;
    if (!u.hash.startsWith('#/')) return null;
    const name = u.hash.slice(2).split(/[/?]/)[0];
    return ROUTES.has(name) ? u.hash : null;
  }

  A.openLink = { routeOf };
})();
