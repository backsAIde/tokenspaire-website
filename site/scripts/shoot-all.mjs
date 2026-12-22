// Full-page screenshots of every built page at 390 and 1440 px into shots/, one headless Chrome at a time,
// through the design kit's shoot.mjs. Usage: node scripts/shoot-all.mjs <kit folder> [page filter]
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const kit = process.argv[2];
const only = process.argv[3] || '';
if (!kit) { console.error('usage: node scripts/shoot-all.mjs <kit folder>'); process.exit(1); }
const site = fileURLToPath(new URL('../', import.meta.url));
const dist = site + 'dist';
mkdirSync(site + 'shots', { recursive: true });
const pages = [
  ['de-home', 'index.html'], ['en-home', 'en/index.html'],
  ['de-impressum', 'impressum/index.html'], ['en-imprint', 'en/imprint/index.html'],
  ['de-datenschutz', 'datenschutz/index.html'], ['en-privacy', 'en/privacy/index.html'],
  ['404', '404.html'],
];
for (const [name, file] of pages.filter(([n]) => n.includes(only))) {
  for (const w of [390, 1440]) {
    const h = w === 390 ? '844' : '900';
    const out = execFileSync(process.execPath, [kit + '/scripts/shoot.mjs', '--url', `${dist}/${file}`, '--root', dist, '--w', String(w), '--h', h,
      '--out', `${site}shots/${name}-${w}.png`, '--profile', site + '.taste-skill/chrome-check', '--tiles', `${site}.taste-skill/tiles-${name}-${w}`],
      { encoding: 'utf8', timeout: 600000 });
    console.log(out.trim().split('\n').join(' | '));
  }
}
