// Serves dist/ on 127.0.0.1 with the same security headers as public/.htaccess, to test the
// Content-Security-Policy in a real browser before uploading. Usage: node scripts/serve-csp.mjs [port]
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const ht = readFileSync(fileURLToPath(new URL('../public/.htaccess', import.meta.url)), 'utf8');
const headers = {};
for (const m of ht.matchAll(/Header always set (\S+) "([^"]+)"/g)) headers[m[1]] = m[2];
// plain http on localhost: no HSTS, no upgrade
delete headers['Strict-Transport-Security'];
headers['Content-Security-Policy'] = headers['Content-Security-Policy'].replace(/; upgrade-insecure-requests/, '');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.mp4': 'video/mp4', '.vtt': 'text/vtt; charset=utf-8','.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json' };

const port = Number(process.argv[2] || 4331);
createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = normalize(join(root, p));
  // only paths inside dist/ (a sibling folder like dist-old/ must not pass a plain prefix test)
  const rel = relative(root, f);
  if (rel.startsWith('..') || isAbsolute(rel)) { res.writeHead(403); return res.end(); }
  // hidden files are refused, as on IONOS (FilesMatch "^\.")
  if (/[\\/]\.[^\\/]+$/.test(f)) { f = join(root, '404.html'); res.writeHead(403, { ...headers, 'Content-Type': types['.html'] }); return res.end(readFileSync(f)); }
  if (existsSync(f) && statSync(f).isDirectory()) {
    // redirect target built from the checked path inside dist/, never from the raw request
    if (!p.endsWith('/')) { res.writeHead(301, { Location: '/' + rel.split(sep).join('/') + '/' }); return res.end(); }
    f = join(f, 'index.html');
  }
  const ok = existsSync(f);
  if (!ok) f = join(root, '404.html');
  const body = readFileSync(f);
  const type = { ...headers, 'Content-Type': types[extname(f)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
  // byte ranges, as Apache serves them, so the video can seek
  const m = ok && /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (m) {
    const start = m[1] ? Number(m[1]) : body.length - Number(m[2]);
    const end = m[1] && m[2] ? Math.min(Number(m[2]), body.length - 1) : body.length - 1;
    res.writeHead(206, { ...type, 'Content-Range': `bytes ${start}-${end}/${body.length}`, 'Content-Length': end - start + 1 });
    return res.end(body.subarray(start, end + 1));
  }
  res.writeHead(ok ? 200 : 404, type);
  res.end(body);
}).listen(port, '127.0.0.1', () => console.log(`serving dist with CSP on http://127.0.0.1:${port}/`));
