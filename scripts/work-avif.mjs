// Writes a .avif next to every job photo in public/work (originals, sm/, md/). The .jpg files stay the
// source of truth, the fallback and the grading baseline; the AVIF is the same pixels at about half the
// bytes, offered through <picture> (components/ui/Pic.jsx). Re-run after adding photos:
//   node scripts/work-avif.mjs
import sharp from 'sharp';
import { readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';

const Q = 50;
let jpg = 0, avif = 0;
for (const dir of ['public/work', 'public/work/sm', 'public/work/md']) {
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.jpg'))) {
    const src = join(dir, f), out = src.replace(/\.jpg$/, '.avif');
    if (!existsSync(out) || statSync(out).mtimeMs < statSync(src).mtimeMs) await sharp(src).avif({ quality: Q, effort: 4 }).toFile(out);
    jpg += statSync(src).size; avif += statSync(out).size;
  }
}
// xs/: 750px-wide AVIF copies of the sm photos, for phones at 2x or less (the hero's first screen);
// there is no JPEG twin, the <source type="image/avif"> is the only place they are used.
mkdirSync('public/work/xs', { recursive: true });
for (const f of readdirSync('public/work/sm').filter((f) => f.endsWith('.jpg'))) {
  const src = join('public/work/sm', f), out = join('public/work/xs', f.replace(/\.jpg$/, '.avif'));
  if (!existsSync(out) || statSync(out).mtimeMs < statSync(src).mtimeMs) await sharp(src).resize({ width: 750, height: 750, fit: 'inside' }).avif({ quality: Q, effort: 4 }).toFile(out);
}
console.log(`jpg ${(jpg / 1e6).toFixed(1)} MB -> avif ${(avif / 1e6).toFixed(1)} MB`);
