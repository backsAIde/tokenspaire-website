// Measures the built pages at every viewport of the review (pruefung/DESIGN-BERICHT.md) instead of eyeballing:
//   overflow   an element that runs past its section's top or bottom, or past the window's sides
//   clip       a box that hides part of its text (overflow hidden/auto with more content than room)
//   empty      a section whose content ends far above its foot (more than 25 % of it, at least 200px)
//   cover      the hero's number card lying on the terminal
//   tracks     every <video> has a subtitle track that loads and has cues
//   csp        securitypolicyviolation events; console warnings and errors
//   targets    footer links under 24px high; more than one h3 size in main
// and saves a full-page screenshot per page and viewport to shots/review/.
// Usage: node scripts/layout-audit.mjs   (after npm run build). Exit 1 when anything is found.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('..', import.meta.url));
const PORT = 4341, CDP = 9341;
const BASE = `http://127.0.0.1:${PORT}`;
const VIEWPORTS = [[320, 640], [375, 812], [390, 844], [768, 1024], [1024, 768], [1280, 720], [1366, 657], [1440, 900], [1440, 1300], [1920, 1080], [2560, 1440]];
const PAGES = [['de-home', '/'], ['en-home', '/en/'], ['de-impressum', '/impressum/'], ['en-imprint', '/en/imprint/'], ['de-datenschutz', '/datenschutz/'], ['en-privacy', '/en/privacy/'], ['404', '/gibt-es-nicht/']];
const SHOT_DIR = join(here, 'shots/review');
mkdirSync(SHOT_DIR, { recursive: true });

const local = process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe') : null;
const chromePath = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', local,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));
if (!chromePath) { console.error('no Chrome or Edge found (set CHROME_PATH)'); process.exit(2); }

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const server = spawn(process.execPath, [join(here, 'scripts/serve-csp.mjs'), String(PORT)], { stdio: 'ignore' });
const profile = join(here, '.taste-skill/chrome-audit');
mkdirSync(profile, { recursive: true });
const chrome = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${CDP}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
const stop = () => { try { chrome.kill(); } catch {} try { server.kill(); } catch {} };
process.on('exit', stop);

async function target() {
  for (let i = 0; i < 50; i++) {
    try { const list = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json(); const t = list.find((x) => x.type === 'page'); if (t) return t.webSocketDebuggerUrl; } catch {}
    await wait(200);
  }
  throw new Error('Chrome did not start');
}
const ws = new WebSocket(await target());
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map(); const listeners = [];
ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } else listeners.forEach((f) => f(m)); });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
// CSP violations are collected from the first line of every document (CDP scripts are not under the page's CSP)
await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.violatedDirective + ' ' + (e.blockedURI || '')));` });
// a still page for measuring: the kit's entrance and moments settle at once
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });

const MEASURE = `(async () => {
  const out = { overflow: [], clip: [], empty: [], cover: [], tracks: [], csp: window.__csp || [], targets: [], h3: [], hscroll: 0 };
  const vw = document.documentElement.clientWidth;
  const sel = (e) => { const p = []; for (let n = e; n && n !== document.body && p.length < 4; n = n.parentElement) { let s = n.tagName.toLowerCase(); if (n.id) { s += '#' + n.id; p.unshift(s); break; } if (n.classList.length) s += '.' + [...n.classList].slice(0, 2).join('.'); p.unshift(s); } return p.join(' > '); };
  const visible = (e) => { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') return false; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; if (e.closest('.sr-only, [hidden]')) return false; return true; };
  out.hscroll = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
  const blocks = [...document.querySelectorAll('main > section, main > article, body > footer')];
  for (const s of blocks) {
    const sr = s.getBoundingClientRect(), sy = sr.top + scrollY, sb = sr.bottom + scrollY;
    const cs = getComputedStyle(s); const padB = parseFloat(cs.paddingBottom), padT = parseFloat(cs.paddingTop);
    let contentBottom = sy + padT;
    for (const e of s.querySelectorAll('*')) {
      if (!visible(e)) continue;
      const r = e.getBoundingClientRect(), t = r.top + scrollY, b = r.bottom + scrollY;
      if (b > sb + 1 || t < sy - 1) out.overflow.push(sel(s) + ': ' + sel(e) + ' runs ' + Math.round(b > sb + 1 ? b - sb : sy - t) + 'px past the ' + (b > sb + 1 ? 'bottom' : 'top'));
      if (r.right > vw + 1 || r.left < -1) out.overflow.push(sel(s) + ': ' + sel(e) + ' runs ' + Math.round(r.right > vw + 1 ? r.right - vw : -r.left) + 'px past the window ' + (r.right > vw + 1 ? 'right' : 'left'));
      contentBottom = Math.max(contentBottom, b);
      const o = getComputedStyle(e);
      if (/(hidden|clip|auto|scroll)/.test(o.overflowX + o.overflowY) && !/^(VIDEO|IMG|SVG|PICTURE|CANVAS)$/.test(e.tagName) && e.textContent.trim()) {
        const dh = e.scrollHeight - e.clientHeight, dw = e.scrollWidth - e.clientWidth;
        if (dh > 2 || dw > 2) out.clip.push(sel(e) + ' hides ' + (dh > 2 ? dh + 'px of height' : '') + (dh > 2 && dw > 2 ? ', ' : '') + (dw > 2 ? dw + 'px of width' : ''));
      }
    }
    const inner = sb - padB - (sy + padT), gap = sb - padB - contentBottom;
    if (gap > 200 && gap > inner * 0.25) out.empty.push(sel(s) + ': ' + Math.round(gap) + 'px empty under the content (' + Math.round(gap / inner * 100) + ' %)');
  }
  // the hero card must not lie on the terminal
  const f = document.querySelector('.hero .ly-float'), tm = document.querySelector('.hero .term');
  if (f && tm && visible(f)) { const a = f.getBoundingClientRect(), b = tm.getBoundingClientRect(); const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (w > 0 && h > 0) out.cover.push('number card covers ' + Math.round(w) + 'x' + Math.round(h) + 'px of the terminal'); }
  // subtitles: every video has a track element that loads and holds cues
  for (const v of document.querySelectorAll('video')) {
    const t = v.querySelector('track');
    if (!t) { out.tracks.push(sel(v) + ': no <track>'); continue; }
    t.track.mode = 'showing';
    for (let i = 0; i < 40 && t.readyState < 2; i++) await new Promise((r) => setTimeout(r, 100));
    const cues = t.track.cues ? t.track.cues.length : 0;
    out.tracks.push((t.readyState === 2 && cues > 0 ? 'ok ' : 'FAIL ') + t.getAttribute('src') + ' kind=' + t.kind + ' srclang=' + t.srclang + ' label=' + t.label + (t.default ? ' default' : '') + ' readyState=' + t.readyState + ' cues=' + cues);
  }
  for (const a of document.querySelectorAll('footer .footer__col a')) { const h = a.getBoundingClientRect().height; if (visible(a) && h < 24) out.targets.push(sel(a) + ' ' + h.toFixed(1) + 'px high'); }
  out.h3 = [...new Set([...document.querySelectorAll('main h3')].filter(visible).map((h) => getComputedStyle(h).fontSize))];
  // the re-review's points (pruefung/DESIGN-BERICHT-2.md), measured on the home pages
  out.info = []; out.more = [];
  const cards = [...document.querySelectorAll('#so-gehts .tools > .card')].filter(visible);
  if (cards.length) {
    const rows = new Set(cards.map((c) => Math.round(c.getBoundingClientRect().top))).size;
    const want = vw >= 1024 ? 1 : cards.length;
    out.info.push('tools ' + cards.map((c) => Math.round(c.getBoundingClientRect().width)).join('/') + 'px in ' + rows + ' row(s)');
    if (rows !== want) out.more.push('tools ' + rows + ' row(s), want ' + want + (vw >= 1024 ? ' (three in a row)' : ' (stacked)'));
  }
  const facts = document.querySelector('.hero .hero-facts');
  if (facts) { const fh = facts.getBoundingClientRect().height; out.info.push('facts ' + Math.round(fh) + 'px'); if (!visible(facts)) out.more.push('hero facts hidden'); }
  const sec = document.querySelector('.hero .btn--secondary');
  if (sec) { const b = sec.getBoundingClientRect().bottom + scrollY; out.info.push('2nd button ends y ' + Math.round(b) + '/' + innerHeight); if (b > innerHeight) out.more.push('hero button "' + sec.textContent.trim() + '" ends at y ' + Math.round(b) + ', below the fold ' + innerHeight); }
  const tog = document.querySelector('.nav__toggle'), bar = document.querySelector('.nav__bar');
  if (tog && bar && getComputedStyle(tog).display !== 'none') { const bs = getComputedStyle(bar); const edge = bar.getBoundingClientRect().right - parseFloat(bs.paddingRight); const gap = Math.round(edge - tog.getBoundingClientRect().right); if (Math.abs(gap) > 2) out.more.push('menu button ' + gap + 'px short of the right content edge'); }
  for (const v of document.querySelectorAll('video')) {
    const t = v.querySelector('track'); if (t && t.kind !== 'captions') out.more.push('track kind=' + t.kind + ', want captions');
    const n = v.nextElementSibling; if (!n || !n.classList.contains('film-note') || !n.textContent.trim()) out.more.push(sel(v) + ': no voice note under the video');
  }
  for (const h of document.querySelectorAll('main h2')) if (/Tokensp/.test(h.textContent) && !h.querySelector('.ai')) out.more.push(sel(h) + ': tokenspAIre without the AI gradient');
  const copy = document.querySelector('.code__copy'), nav = document.querySelector('.nav');
  if (copy && nav) { copy.scrollIntoView({ block: 'start' }); copy.focus({ preventScroll: true }); await new Promise((r) => setTimeout(r, 150)); const top = copy.getBoundingClientRect().top, nb = nav.getBoundingClientRect().bottom; out.info.push('focused copy button top ' + Math.round(top) + ', bar ends ' + Math.round(nb)); if (top < nb) out.more.push('focused copy button ' + Math.round(nb - top) + 'px under the fixed bar'); copy.blur(); window.scrollTo(0, 0); }
  return JSON.stringify(out);
})()`;

let problems = 0; const report = [];
const log = (s) => { console.log(s); report.push(s); };
for (const [name, path] of PAGES) {
  const homePage = name.endsWith('home');
  for (const [w, h] of (homePage ? VIEWPORTS : VIEWPORTS.filter(([vw]) => [320, 390, 1366, 1920].includes(vw)))) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 640 });
    const msgs = []; const on = (m) => { if (m.method === 'Log.entryAdded' && /warning|error/.test(m.params.entry.level)) msgs.push(m.params.entry.level + ': ' + m.params.entry.text.slice(0, 140) + (m.params.entry.url ? ' ' + m.params.entry.url : '')); if (m.method === 'Runtime.consoleAPICalled' && /warning|error/.test(m.params.type)) msgs.push(m.params.type + ': ' + String(m.params.args[0]?.value ?? '').slice(0, 140)); };
    listeners.push(on);
    await send('Page.navigate', { url: BASE + path });
    await new Promise((r) => { const f = (m) => { if (m.method === 'Page.loadEventFired') { listeners.splice(listeners.indexOf(f), 1); r(); } }; listeners.push(f); });
    await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => 1)', awaitPromise: true });
    await send('Runtime.evaluate', { expression: 'window.scrollTo(0, document.body.scrollHeight)' }); await wait(400);
    await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 0)' }); await wait(500);
    const ev = await send('Runtime.evaluate', { expression: MEASURE, awaitPromise: true, returnByValue: true });
    if (!ev.result || ev.result.exceptionDetails) { console.error('measure failed on', name, w, h, JSON.stringify(ev.result?.exceptionDetails || ev.error).slice(0, 400)); process.exit(2); }
    const res = JSON.parse(ev.result.result.value);
    listeners.splice(listeners.indexOf(on), 1);
    // the missing page answers 404 on purpose, and Kaspersky's injected script on this machine is not the site
    const warnings = msgs.filter((m) => !(name === '404' && /404/.test(m)) && !/kaspersky/i.test(m));
    const found = [...res.overflow.map((x) => 'overflow ' + x), ...res.clip.map((x) => 'clip ' + x), ...res.empty.map((x) => 'empty ' + x), ...res.cover.map((x) => 'cover ' + x),
      ...res.tracks.filter((x) => !x.startsWith('ok')).map((x) => 'tracks ' + x), ...res.csp.map((x) => 'csp ' + x), ...warnings.map((x) => 'console ' + x), ...res.targets.map((x) => 'target ' + x),
      ...(res.hscroll ? ['hscroll page scrolls ' + res.hscroll + 'px sideways'] : []), ...(res.h3.length > 1 ? ['h3 sizes ' + res.h3.join(', ')] : []), ...res.more];
    log(`${name.padEnd(15)} ${String(w + 'x' + h).padEnd(10)} ${found.length ? 'FAIL ' + found.length : 'PASS'}${res.tracks.length ? '   tracks: ' + res.tracks.filter((x) => x.startsWith('ok')).length + '/' + res.tracks.length + ' ok' : ''}${res.h3.length ? '   h3 ' + res.h3.join(',') : ''}`);
    if (homePage && res.info.length) log('    ' + res.info.join(' | '));
    for (const x of found) log('    ' + x);
    problems += found.length;
    if (homePage && w === 1440 && h === 900) for (const x of res.tracks) log('    ' + x);
    // the full page as one picture
    const { result } = await send('Runtime.evaluate', { expression: 'JSON.stringify([document.documentElement.scrollWidth, document.documentElement.scrollHeight])', returnByValue: true });
    const [fw, fh] = JSON.parse(result.result.value);
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: fw, height: Math.min(fh, 16000), scale: 1 } });
    writeFileSync(join(SHOT_DIR, `${name}-${w}x${h}.png`), Buffer.from(shot.result.data, 'base64'));
  }
}
writeFileSync(join(here, '.taste-skill/layout-audit.txt'), report.join('\n') + '\n');
ws.close(); stop();
console.log(problems ? `${problems} finding(s)` : 'all pages and viewports: nothing runs out of its section or the window, nothing clipped, no large empty areas, tracks load, no CSP violations');
process.exit(problems ? 1 : 0);
