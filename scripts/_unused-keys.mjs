import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const en = readFileSync('public/js/i18n/en.js', 'utf8');
const keys = [...en.matchAll(/'([a-z0-9_.]+)'\s*:/g)].map((m) => m[1]);
function walk(dir, acc = []) {
  for (const f of readdirSync(dir)) {
    if (f === 'i18n' || f === 'bundle.js') continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, acc);
    else if (p.endsWith('.js')) acc.push(readFileSync(p, 'utf8'));
  }
  return acc;
}
const src = walk('public/js').join('\n');
const unused = keys.filter((k) => !src.includes(k));
console.log(unused.join('\n'));
console.log('---', unused.length, 'of', keys.length);
