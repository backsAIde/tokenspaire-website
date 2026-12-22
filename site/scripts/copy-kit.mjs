// Copies the parts of the design kit (taste-skill) this site uses into public/assets, as plain files.
// Usage: node scripts/copy-kit.mjs <kit assets folder>
import { cpSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const kit = process.argv[2];
if (!kit) { console.error('usage: node scripts/copy-kit.mjs <kit assets folder>'); process.exit(1); }
const out = fileURLToPath(new URL('../public/assets/', import.meta.url));
const files = [
  'system.css', 'system.js',
  'ui/cards.css', 'ui/ui.js',
  'motion/motion.css', 'motion/motion.js',
  'layout/layout.css', 'layout/layout.js',
  'moments/moments.js', 'moments/lib.js',
  'moments/line-carries-colour/moment.css', 'moments/line-carries-colour/moment.js',
];
for (const f of files) {
  mkdirSync(dirname(join(out, f)), { recursive: true });
  cpSync(join(kit, f), join(out, f));
  console.log('copied', f);
}
