// Serves dist/ on 127.0.0.1 with the same security headers as public/.htaccess, to test the
// Content-Security-Policy in a real browser before uploading. Usage: node scripts/serve-csp.mjs [port]
import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { join, extname, posix } from 'node:path';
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

// every file and folder of dist/, read once at start: requests are looked up here, never on disk
// (restart the server after a new build)
const files = new Map();
const dirs = new Map([['/', '/']]);
(function walk(dir, base) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const key = base + e.name;
    if (e.isDirectory()) { dirs.set(key + '/', key + '/'); walk(join(dir, e.name), key + '/'); }
    else files.set(key, join(dir, e.name));
  }
})(root, '/');
const notFound = files.get('/404.html');

const port = Number(process.argv[2] || 4331);
createServer((req, res) => {
  const p = posix.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  // hidden files are refused, as on IONOS (FilesMatch "^\.")
  if (/\/\.[^/]+$/.test(p)) { res.writeHead(403, { ...headers, 'Content-Type': types['.html'] }); return res.end(readFileSync(notFound)); }
  // a folder without trailing slash: redirect to the stored folder name, never to the raw request
  const dir = dirs.get(p + '/');
  if (dir) { res.writeHead(301, { Location: dir }); return res.end(); }
  const known = files.get(dirs.has(p) ? p + 'index.html' : p);
  const ok = Boolean(known);
  const f = known || notFound;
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
