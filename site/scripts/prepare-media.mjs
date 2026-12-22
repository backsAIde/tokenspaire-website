// Copies the supplied material from ../paket into public/ and makes the derived files:
// video posters (ffmpeg), favicon and app icons, the 1200x630 share picture (sharp).
// Usage: node scripts/prepare-media.mjs   (run again whenever paket/ gets new files, e.g. the English videos)
import { cpSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const PAKET = here('../../paket/');
const PUB = here('../public/');
const TMP = here('../.taste-skill/frames/');
// ffmpeg by its full path, not looked up on PATH: set FFMPEG, or it is taken from the usual install folder
const FFMPEG = process.env.FFMPEG || 'E:/ffmpeg/bin/ffmpeg.exe';
mkdirSync(TMP, { recursive: true });
for (const d of ['video', 'handbuch', 'img', 'img/smiley']) mkdirSync(PUB + d, { recursive: true });

// logo (stroke wordmark in backsAIde style, made by stil-backsaide.py), symbol.
// A phone gets its own file: the big hexagon and the wordmark only (the small ones shrink to specks).
cpSync(PAKET + 'logo/tokenspaire-dunkel.svg', PUB + 'logo.svg');
cpSync(PAKET + 'logo/tokenspaire-mobil-dunkel.svg', PUB + 'logo-mobile.svg');
cpSync(PAKET + 'logo/symbol-10.svg', PUB + 'favicon.svg');

// handbooks
cpSync(PAKET + 'inhalt/tokenspAIre-2.0.1-Handbuch.pdf', PUB + 'handbuch/tokenspAIre-2.0.1-Handbuch.pdf');
cpSync(PAKET + 'inhalt/tokenspAIre-2.0.1-Handbook-EN.pdf', PUB + 'handbuch/tokenspAIre-2.0.1-Handbook-EN.pdf');

// smileys of the restore test
for (const k of ['A-alt', 'B-gespart', 'C-zurueck', 'D-jetzt']) cpSync(PAKET + `inhalt/ruecksicherungstest/smiley-${k}.svg`, PUB + `img/smiley/${k}.svg`);

// videos and their posters (the poster is a frame from the video itself)
const POSTER_AT = { 'tokenspaire-intro': '8', 'restore-test': '4' };
for (const name of ['tokenspaire-intro-de', 'restore-test-de', 'tokenspaire-intro-en', 'restore-test-en']) {
  const src = PAKET + `videos/${name}.mp4`;
  if (!existsSync(src)) { console.log('missing (ok until delivered):', name); continue; }
  cpSync(src, PUB + `video/${name}.mp4`);
  // subtitles (WebVTT, same base name): required, every video speaks
  const vtt = PAKET + `videos/${name}.vtt`;
  if (!existsSync(vtt)) throw new Error('subtitles missing: ' + vtt);
  if (!readFileSync(vtt, 'utf8').replace(/^\uFEFF/, '').startsWith('WEBVTT')) throw new Error('not a WebVTT file: ' + vtt);
  cpSync(vtt, PUB + `video/${name}.vtt`);
  const at = POSTER_AT[name.replace(/-(de|en)$/, '')];
  const tmp = TMP + `${name}.png`;
  if (!existsSync(FFMPEG)) throw new Error('ffmpeg not found at ' + FFMPEG + ' (set FFMPEG to its full path)');
  execFileSync(FFMPEG, ['-v', 'error', '-y', '-ss', at, '-i', src, '-frames:v', '1', '-vf', 'scale=1280:-2', tmp]);
  await sharp(tmp).webp({ quality: 80 }).toFile(PUB + `video/${name}.webp`);
  console.log('video + poster:', name);
}

// app icons from the symbol
const symbol = readFileSync(PAKET + 'logo/symbol-10.svg');
const bg = { r: 10, g: 8, b: 20, alpha: 1 };
async function icon(size, file, pad) {
  const inner = Math.round(size * (1 - 2 * pad));
  const mark = await sharp(symbol, { density: 384 }).resize(inner, inner).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: bg } })
    .composite([{ input: mark, gravity: 'centre' }]).png().toFile(PUB + file);
}
await icon(180, 'apple-touch-icon.png', 0.08);
await icon(192, 'icon-192.png', 0.08);
await icon(512, 'icon-512.png', 0.08);

// share picture 1200x630: the logo row on the page ground, the brand gradient as a hairline under it
const W = 1200, H = 630;
const ground = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="glow" cx="50%" cy="38%" r="60%"><stop offset="0" stop-color="#2a1850"/><stop offset="1" stop-color="#0a0814"/></radialGradient>
    <linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#22D3EE"/><stop offset=".35" stop-color="#818CF8"/><stop offset=".68" stop-color="#A855F7"/><stop offset="1" stop-color="#E046D9"/></linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#glow)"/>
  <rect x="300" y="404" width="600" height="3" rx="1.5" fill="url(#g)"/>
  <text x="600" y="476" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="#e9eef8">Erst messen, dann sparen · Measure first, then save</text>
  <text x="600" y="526" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#9aa6bd">Weniger Token-Verbrauch in Claude Code · MIT · kostenlos</text>
</svg>`);
const logo = await sharp(readFileSync(PAKET + 'logo/tokenspaire-dunkel.svg'), { density: 300 }).resize({ width: 900 }).png().toBuffer();
const meta = await sharp(logo).metadata();
await sharp(ground).composite([{ input: logo, left: Math.round((W - meta.width) / 2), top: Math.round(370 - meta.height) }])
  .jpeg({ quality: 88 }).toFile(PUB + 'share.jpg');
console.log('icons and share.jpg done');

// lizenzen.txt: the third-party parts this website ships, with their full licence texts
const NM = here('../node_modules/');
const KIT_LICENSE = process.env.TASTE_SKILL_LICENSE || PAKET + 'skills/design-taste-frontend/LICENSE';
const parts = [
  ['Urbanist (font, self-hosted via @fontsource-variable/urbanist)', NM + '@fontsource-variable/urbanist/LICENSE'],
  ['JetBrains Mono (font, self-hosted via @fontsource-variable/jetbrains-mono)', NM + '@fontsource-variable/jetbrains-mono/LICENSE'],
  ['taste-skill design kit (system.css, system.js, motion, layout, ui, moments in /assets/)', KIT_LICENSE],
];
let lic = 'Lizenzen der fremden Bausteine dieser Webseite / Licences of the third-party parts of this website\n'
  + 'tokenspaire.de, Stand / as of December 2026. tokenspAIre itself: MIT licence, https://github.com/backsAIde/tokenspAIre/blob/main/LICENSE\n';
for (const [name, file] of parts) lic += `\n\n==================================================================\n${name}\n==================================================================\n\n${readFileSync(file, 'utf8').trim()}\n`;
lic += `\n\n==================================================================\nNarrator voices in the videos / Sprecherstimmen der Videos\n==================================================================\n\n`
  + 'Generated with Kyutai Pocket TTS, model licence CC BY 4.0, https://huggingface.co/kyutai/pocket-tts\n'
  + 'English voice: based on the VCTK Corpus, CSTR, University of Edinburgh, CC BY 4.0, https://doi.org/10.7488/ds/2645\n'
  + 'German voice: from the Voice-Zero/LibriVox recordings, public domain (CC0)\n'
  + 'CC BY 4.0 licence text: https://creativecommons.org/licenses/by/4.0/legalcode\n';
writeFileSync(PUB + 'lizenzen.txt', lic);
console.log('lizenzen.txt done');

// web manifest (icons only; no tracking, no service worker)
writeFileSync(PUB + 'site.webmanifest', JSON.stringify({
  name: 'tokenspAIre', short_name: 'tokenspAIre', start_url: '/', display: 'browser',
  background_color: '#0a0814', theme_color: '#0a0814',
  icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }],
}, null, 2));
