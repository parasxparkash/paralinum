import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync('public/css/style.css', 'utf8');
const classes = [...css.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]);
const uniq = [...new Set(classes)];

function walk(dir, acc = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, acc);
    else if (/\.(js|mjs|html|css)$/.test(f) && !p.includes('bundle') && !p.includes(`${join('public', 'uk')}`) && !/public[\\/](ar|zh|ru|nb|pl|en|uk)/.test(p)) acc.push(p);
  }
  return acc;
}

const files = [...walk('public/js'), ...walk('public/widget'), 'public/index.html', 'public/sw.js', ...walk('tests'), ...walk('scripts').filter((f) => !f.endsWith('_unused-css.mjs'))];
const src = files.map((f) => readFileSync(f, 'utf8')).join('\n');
const skip = new Set(['before', 'after', 'root', 'not', 'has', 'hover', 'active', 'focus', 'checked', 'disabled', 'first', 'last', 'nth']);
const unused = uniq.filter((c) => {
  if (skip.has(c)) return false;
  return !new RegExp('(?:^|[^\\w-])' + c.replace(/-/g, '\\-') + '(?:[^\\w-]|$)').test(src);
});
console.log('classes', uniq.length, 'unused outside style.css', unused.length);
console.log(unused.sort().join('\n'));
