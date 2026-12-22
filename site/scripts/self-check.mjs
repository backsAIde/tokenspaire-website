// A Lighthouse-like self check in headless Chrome, with no extra packages: serves dist/ with the .htaccess
// headers (scripts/serve-csp.mjs), opens every page and reports per page
//   best practices  console errors, CSP violations, failed requests, requests to other hosts, doctype, charset
//   accessibility   lang, one h1, heading order, alt on images, names on links and buttons, video labels,
//                   form-free, skip link, no positive tabindex
//   SEO             title and description length, canonical, hreflang, robots meta, viewport, share tags
// Usage: node scripts/self-check.mjs   (run npm run build first). Exit 1 when anything fails.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('..', import.meta.url));
const PORT = 4339;
const BASE = `http://127.0.0.1:${PORT}`;
const PAGES = ['/', '/en/', '/impressum/', '/datenschutz/', '/en/imprint/', '/en/privacy/', '/gibt-es-nicht/'];

const local = process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe') : null;
const chromePath = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', local,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));
if (!chromePath) { console.error('no Chrome or Edge found (set CHROME_PATH)'); process.exit(2); }

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const server = spawn(process.execPath, [join(here, 'scripts/serve-csp.mjs'), String(PORT)], { stdio: 'ignore' });
const profile = join(here, '.taste-skill/chrome-self');
mkdirSync(profile, { recursive: true });
const chrome = spawn(chromePath, ['--headless=new', '--remote-debugging-port=9339', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
const stop = () => { try { chrome.kill(); } catch {} try { server.kill(); } catch {} };
process.on('exit', stop);

async function target() {
  for (let i = 0; i < 50; i++) {
    try { const list = await (await fetch('http://127.0.0.1:9339/json/list')).json(); const t = list.find((x) => x.type === 'page'); if (t) return t.webSocketDebuggerUrl; } catch {}
    await wait(200);
  }
  throw new Error('Chrome did not start');
}

const ws = new WebSocket(await target());
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map(); const listeners = [];
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } else listeners.forEach((f) => f(m));
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable');

const AUDIT = `(() => {
  const out = { bp: [], a11y: [], seo: [] };
  const q = (s) => document.querySelector(s), qa = (s) => [...document.querySelectorAll(s)];
  const name = (e) => (e.getAttribute('aria-label') || e.textContent || (e.querySelector('img') && e.querySelector('img').alt) || e.title || '').trim();
  if (!document.doctype || document.doctype.name !== 'html') out.bp.push('no html doctype');
  if (!q('meta[charset]')) out.bp.push('no charset meta');
  const lang = document.documentElement.lang; if (!/^(de|en)$/.test(lang)) out.a11y.push('html lang is "' + lang + '"');
  const h1 = qa('h1'); if (h1.length !== 1) out.a11y.push(h1.length + ' h1 on the page');
  let last = 0; for (const h of qa('main h1, main h2, main h3, main h4, main h5, main h6')) { const l = +h.tagName[1]; if (last && l > last + 1) out.a11y.push('heading jumps from h' + last + ' to h' + l + ': ' + h.textContent.trim().slice(0, 40)); last = l; }
  for (const i of qa('img')) if (!i.hasAttribute('alt')) out.a11y.push('img without alt: ' + i.src);
  for (const a of qa('a[href]')) if (!name(a)) out.a11y.push('link without a name: ' + a.getAttribute('href'));
  for (const b of qa('button')) if (!name(b)) out.a11y.push('button without a name');
  for (const v of qa('video')) if (!v.getAttribute('aria-label')) out.a11y.push('video without a label');
  for (const e of qa('[tabindex]')) if (+e.getAttribute('tabindex') > 0) out.a11y.push('positive tabindex');
  const first = qa('a[href], button')[0]; if (!first || !/^#/.test(first.getAttribute('href') || '')) out.a11y.push('the first focusable element is not a skip link');
  const ids = new Map(); for (const e of qa('[id]')) ids.set(e.id, (ids.get(e.id) || 0) + 1); for (const [k, n] of ids) if (n > 1) out.a11y.push('duplicate id ' + k);
  const t = document.title.length; if (t < 10 || t > 70) out.seo.push('title is ' + t + ' characters');
  const d = (q('meta[name=description]') || {}).content || ''; if (d.length < 50 || d.length > 170) out.seo.push('description is ' + d.length + ' characters');
  if (!q('meta[name=viewport]')) out.seo.push('no viewport meta');
  const noindex = /noindex/.test((q('meta[name=robots]') || {}).content || '');
  if (!noindex) {
    if (!q('link[rel=canonical]')) out.seo.push('no canonical');
    for (const l of ['de', 'en', 'x-default']) if (!q('link[rel=alternate][hreflang="' + l + '"]')) out.seo.push('no hreflang ' + l);
    for (const p of ['og:title', 'og:description', 'og:image', 'og:url']) if (!q('meta[property="' + p + '"]')) out.seo.push('no ' + p);
  }
  out.noindex = noindex;
  // the CSP in force: an inline script and an inline style must both be refused
  const s = document.createElement('script'); s.textContent = 'window.__inl = 1'; document.head.append(s);
  if (window.__inl) out.bp.push('an inline script ran: the Content-Security-Policy is not in force');
  const probe = document.createElement('div'); probe.setAttribute('style', 'width: 123px'); document.body.append(probe);
  if (probe.getBoundingClientRect().width === 123) out.bp.push('an inline style applied: the Content-Security-Policy is not in force');
  probe.remove();
  return JSON.stringify(out);
})()`;

let failed = 0; const injected = new Set();
for (const path of PAGES) {
  const events = [];
  const on = (m) => events.push(m); listeners.push(on);
  await send('Page.navigate', { url: BASE + path });
  await new Promise((r) => { const f = (m) => { if (m.method === 'Page.loadEventFired') { listeners.splice(listeners.indexOf(f), 1); r(); } }; listeners.push(f); });
  await send('Runtime.evaluate', { expression: 'window.scrollTo(0, document.body.scrollHeight)' });
  await wait(1200);
  listeners.splice(listeners.indexOf(on), 1);
  const res = JSON.parse((await send('Runtime.evaluate', { expression: AUDIT, returnByValue: true })).result.result.value);
  const bp = res.bp;
  for (const m of events) {
    if (m.method === 'Runtime.exceptionThrown') bp.push('script error: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') bp.push('console error: ' + (m.params.args[0]?.value ?? '').toString().slice(0, 120));
    if (m.method === 'Log.entryAdded' && (m.params.entry.level === 'error' || /Content Security Policy/i.test(m.params.entry.text))) {
      // the deliberately missing page answers 404: that is the page under test, not a fault
      if (path === '/gibt-es-nicht/' && /404/.test(m.params.entry.text) && /gibt-es-nicht/.test(m.params.entry.url || '')) continue;
      bp.push('log: ' + m.params.entry.text.slice(0, 160));
    }
    if (m.method === 'Network.requestWillBeSent') {
      const u = new URL(m.params.request.url);
      // a desktop antivirus (Kaspersky web protection) injects its own script into every plain-http page on this
      // machine; it is not part of the site and is counted apart
      if (/kaspersky-labs\.com$/.test(u.hostname)) { injected.add(u.hostname); continue; }
      if (!/^(127\.0\.0\.1|localhost)$/.test(u.hostname) && u.protocol !== 'data:') bp.push('request to another host: ' + u.href);
    }
    if (m.method === 'Network.responseReceived' && m.params.type === 'Document' && !Object.keys(m.params.response.headers).some((h) => h.toLowerCase() === 'content-security-policy')) bp.push('the page came without a Content-Security-Policy header');
    if (m.method === 'Network.loadingFailed' && !m.params.canceled) bp.push('failed request: ' + m.params.errorText);
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && !(path === '/gibt-es-nicht/' && m.params.type === 'Document')) bp.push(m.params.response.status + ' for ' + m.params.response.url);
  }
  const score = (list) => (list.length ? 'FAIL ' + list.length : 'PASS');
  console.log(`${path.padEnd(18)} best practices ${score(bp).padEnd(7)} accessibility ${score(res.a11y).padEnd(7)} SEO ${score(res.seo).padEnd(7)}${res.noindex ? ' (noindex)' : ''}`);
  for (const [k, list] of [['bp', bp], ['a11y', res.a11y], ['seo', res.seo]]) for (const x of list) { console.log(`    ${k}: ${x}`); failed++; }
}
ws.close(); stop();
if (injected.size) console.log(`note: requests to ${[...injected].join(', ')} came from software on this machine injecting into pages, not from the site`);
console.log(failed ? `${failed} finding(s)` : 'all pages pass: no console errors, no CSP violations, nothing from other hosts, a11y and SEO basics in place');
process.exit(failed ? 1 : 0);
