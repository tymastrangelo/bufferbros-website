/* Job photos in public/work, described by public/work/manifest.json (car, kind, size, alt, pair).
   Every client-car photo has a 1000px copy (long edge) in public/work/sm. Aligned before/after photos
   wider than 1150px also have a 1050px-wide copy in public/work/md: a phone at 3x draws the slider
   350px wide, which needs 1050px, and the sm copy (750px wide) would be soft. GMC photos are Gabe's
   truck and never go on the site. Every size also has an .avif twin (scripts/work-avif.mjs); <picture> offers it
   first (components/ui/Pic.jsx) and the .jpg stays the fallback. */
import manifest from '@/public/work/manifest.json';

const M = Object.fromEntries(manifest.map((m) => [m.file.replace(/\.(jpg|mp4)$/, ''), m]));

// Names as people say them (captions); everything else uses the manifest's name.
const CAR = {
  'Chevrolet Traverse': 'Chevy Traverse',
  'Aston Martin DB11 Volante': 'Aston Martin DB11',
  'Mercedes-Benz S-Class Cabriolet': 'Mercedes-Benz S-Class',
  'Bentley Continental GTC': 'Bentley Continental',
  'MINI John Cooper Works': 'Mini Cooper',
};

/** Manifest entry for a photo name (file name without .jpg). Throws on a typo so it fails in dev. */
export function entry(name) {
  const m = M[name];
  if (!m) throw new Error(`No photo "${name}" in public/work/manifest.json`);
  return m;
}

/** The car's everyday name, for captions. */
export const carName = (name) => { const m = entry(name); return CAR[m.car] || m.car; };

/** <img> attributes: the 1000px copy as src, both sizes in srcset, intrinsic width/height, alt. */
export function photo(name, sizes) {
  const m = entry(name);
  const smW = m.width >= m.height ? 1000 : Math.round((1000 * m.width) / m.height);
  const md = m.aligned && m.width > 1150 ? `, /work/md/${name}.jpg 1050w` : '';
  return {
    src: `/work/sm/${name}.jpg`,
    srcSet: `/work/sm/${name}.jpg ${smW}w${md}, /work/${name}.jpg ${m.width}w`,
    sizes, width: m.width, height: m.height, alt: m.alt,
  };
}

/** The AVIF twin of a photo() srcSet (same names and widths, .avif; made by scripts/work-avif.mjs). */
export const avifSet = (srcSet) => (srcSet || '').replace(/\.jpg\b/g, '.avif');
