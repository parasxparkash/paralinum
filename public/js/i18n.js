/* Interface strings. The app itself is always English. Tables for other languages
   supply part-of-speech and gender labels when a card is explained in that language. */
(() => {
  const A = window.App;
  const D = (A.i18nData ||= {});
  const rules = {};

  function lang() {
    return 'en';
  }
  const table = (l) => D[l] || (l === 'nn' ? D.nb : null) || null;
  const fmt = (s, vars) => (vars ? String(s).replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m)) : String(s));

  function t(key, vars) {
    const tb = table(lang());
    return fmt(tb?.[key] ?? D.en?.[key] ?? key, vars);
  }

  function rule(l, n) {
    try { return (rules[l] ||= new Intl.PluralRules(l)).select(n); } catch { return n === 1 ? 'one' : 'other'; }
  }
  function tn(key, n, vars) {
    const l = lang();
    const tb = table(l);
    let s = tb && (tb[`${key}_${rule(l, n)}`] ?? tb[`${key}_other`]);
    if (s == null) s = D.en[`${key}_${rule('en', n)}`] ?? D.en[`${key}_other`] ?? key;
    return fmt(s, { ...vars, n });
  }

  // a string in a given language if there is a table for it, else in English
  const tIn = (l, key) => fmt(table(l)?.[key] ?? t(key));

  A.t = t;
  A.tn = tn;
  A.i18n = { lang, tIn };
})();
