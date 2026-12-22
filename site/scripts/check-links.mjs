// Checks the built site in dist/: every internal link and asset resolves to a file, every anchor exists, every
// page lists the hreflang alternates de, en and x-default, and nothing is loaded from another server
// (HTML attributes, CSS url()/@import, JS imports and fetches). Links to other sites (<a href>) are allowed.
// Usage: node scripts/check-links.mjs   (after npm run build)
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const files = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p); else files.push(p);
  }
})(DIST);
const pages = files.filter((f) => f.endsWith('.html'));

let bad = 0;
const fail = (m) => { bad++; console.log('FAIL', m); };
const rel = (p) => relative(DIST, p).replace(/\\/g, '/');
function resolve(page, url) {
  const clean = decodeURI(url.split('#')[0].split('?')[0]);
  if (!clean) return null;
  let p = clean.startsWith('/') ? join(DIST, clean) : join(dirname(page), clean);
  if (clean.endsWith('/')) p = join(p, 'index.html');
  return p;
}
const idsOf = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const r = rel(page);
  const ids = idsOf(html);
  for (const m of html.matchAll(/<([a-z]+)\b[^>]*?\s(href|src|poster|srcset|content)="([^"]+)"/g)) {
    const [, tag, attr, url] = m;
    if (attr === 'content') { if (/^https?:/.test(url) && !/tokenspaire\.de/.test(url)) fail(`${r}: meta points at ${url}`); continue; }
    if (/^(tel:|mailto:)/.test(url)) continue;
    if (url.startsWith('#')) { if (url.length > 1 && !ids.has(url.slice(1))) fail(`${r}: anchor ${url} missing`); continue; }
    if (/^https?:/.test(url)) {
      // other sites only as plain links; canonical/alternate point at our own domain
      if (tag === 'a') continue;
      if (tag === 'link' && /tokenspaire\.de\//.test(url) && /rel="(canonical|alternate)"/.test(m[0])) continue;
      fail(`${r}: <${tag} ${attr}> loads external ${url}`);
      continue;
    }
    const p = resolve(page, url);
    if (p && !existsSync(p)) { fail(`${r}: ${attr} ${url} -> missing`); continue; }
    const hash = url.split('#')[1];
    if (p && hash && p.endsWith('.html') && !idsOf(readFileSync(p, 'utf8')).has(hash)) fail(`${r}: ${url} anchor missing on target`);
  }
  if (!r.startsWith('404')) {
    const langs = [...html.matchAll(/rel="alternate" hreflang="([^"]+)"/g)].map((m) => m[1]).sort((a, b) => a.localeCompare(b)).join(',');
    if (langs !== 'de,en,x-default') fail(`${r}: hreflang ${langs}`);
    if (!/<link rel="canonical" href="https:\/\/tokenspaire\.de\//.test(html)) fail(`${r}: no canonical`);
  }
  if (/\sstyle="/.test(html)) fail(`${r}: inline style attribute (blocked by the CSP)`);
  for (const s of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (!/\bsrc=/.test(s[1]) && !/application\/ld\+json/.test(s[1]) && s[2].trim()) fail(`${r}: inline script (blocked by the CSP)`);
  }
  if (/<style\b/.test(html)) fail(`${r}: inline <style> (blocked by the CSP)`);
  const lang = (html.match(/<html lang="([^"]+)"/) || [])[1];
  console.log('ok  ', r.padEnd(28), 'lang', lang);
}

// nothing in CSS or JS reaches another server (SVG namespaces inside data: URLs are no requests)
const NS = /https?:\/\/www\.w3\.org\/(2000\/svg|1999\/xhtml|1999\/xlink)/g;
for (const f of files.filter((x) => /\.(css|js|mjs)$/.test(x))) {
  const src = readFileSync(f, 'utf8').replace(NS, '');
  const r = rel(f);
  for (const m of src.matchAll(/url\(\s*['"]?(https?:[^'")]+)/g)) fail(`${r}: css url ${m[1]}`);
  for (const m of src.matchAll(/@import\s+(?:url\()?['"]?(https?:[^'")\s]+)/g)) fail(`${r}: @import ${m[1]}`);
  for (const m of src.matchAll(/(?:import\s*\(|from\s|fetch\s*\(|new\s+URL\s*\()\s*['"`](https?:[^'"`]+)/g)) fail(`${r}: js loads ${m[1]}`);
  const left = [...src.matchAll(/https?:\/\/[^\s'"`)<>]+/g)].map((m) => m[0]);
  if (left.length) console.log('note', r, 'mentions', [...new Set(left)].slice(0, 4).join(' '), '(text only, checked: no load)');
}
console.log(bad ? `${bad} problem(s)` : `all links and assets resolve, ${pages.length} pages, nothing loaded from other servers`);
process.exit(bad ? 1 : 0);
