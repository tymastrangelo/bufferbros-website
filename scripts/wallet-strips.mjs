// Makes the parts of the walk-up card's Wallet banner (lib/wallet-strip.js puts them together with today's amount).
//   node scripts/wallet-strips.mjs
// Writes lib/wallet-strip-art.js: the photo, the badge, the lines of type and the digits, at 1x/2x/3x, plus the white logo.
// The amount is a setting, so the banner can't be one finished picture, and a Worker has nothing to draw type with: photos are
// 8-bit palette pixels whose last 17 colours run black to white, and type is a mask of those 17 steps.
// Type is Archivo Expanded Black (OFL, scripts/fonts), which sits well with the wide letters of the logo.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { deflateSync, inflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const file = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const conf = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'strip-')), 'fonts.conf');
fs.writeFileSync(conf, `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${file('scripts/fonts')}</dir><cachedir>${path.dirname(conf)}</cachedir></fontconfig>`);
process.env.FONTCONFIG_FILE = conf; // before sharp loads
const { default: sharp } = await import('sharp');

const W = 375, H = 144, COLOURS = 236, RAMP = 17;
// where each photo sits in the 375x144 pt strip: its width there and the offset of its top left corner
const PHOTOS = {
  side: { src: 'public/work/aston-exterior-01.jpg', width: 330, x: 118, y: -36, light: 1.1 },
};
const LINES = { next: ['OFF YOUR', 'NEXT DETAIL'], credit: ['CREDIT ON', 'YOUR CARD'] };
const FONT = 'font-family="Archivo Expanded" font-weight="900" font-stretch="expanded"';

async function photo({ src, width, x, y, light }, s) {
  const full = await sharp(file(src)).rotate().resize(width * s).linear(light * 1.1, -12.8 * light).toBuffer({ resolveWithObject: true });
  const left = Math.max(0, x) * s, cropX = Math.max(0, -x) * s;
  const cw = Math.min(full.info.width - cropX, W * s - left);
  const crop = await sharp(full.data).extract({ left: cropX, top: -y * s, width: cw, height: H * s }).toBuffer();
  const shade = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * s}" height="${H * s}"><defs><linearGradient id="g"><stop offset="0"/><stop offset=".3"/><stop offset=".44" stop-opacity=".8"/><stop offset=".62" stop-opacity=".2"/><stop offset=".75" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
  const flat = await sharp({ create: { width: W * s, height: H * s, channels: 3, background: '#000' } })
    .composite([{ input: crop, left, top: 0 }, { input: Buffer.from(shade) }]).png().toBuffer();
  return indexed(await sharp(flat).png({ palette: true, quality: 100, dither: 0.8, compressionLevel: 9 }).toBuffer());
}

// A palette PNG taken apart: { plte, px } with one byte a pixel, whatever bit depth and row filters it was saved with.
function indexed(png) {
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
  if (png[24] !== 8 || png[25] !== 3) throw new Error('expected an 8-bit palette PNG');
  let at = 8, plte, idat = [];
  while (at < png.length) {
    const n = png.readUInt32BE(at), type = png.toString('latin1', at + 4, at + 8), body = png.subarray(at + 8, at + 8 + n);
    if (type === 'PLTE') plte = body; else if (type === 'IDAT') idat.push(body);
    at += n + 12;
  }
  const raw = inflateSync(Buffer.concat(idat)), px = Buffer.alloc(w * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (w + 1)];
    for (let x = 0; x < w; x++) {
      const a = x ? px[y * w + x - 1] : 0, b = y ? px[(y - 1) * w + x] : 0, c = x && y ? px[(y - 1) * w + x - 1] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      px[y * w + x] = raw[y * (w + 1) + 1 + x] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f];
    }
  }
  // sharp gives up to 256 colours; fold the least used into their nearest until the type's own steps fit
  const n = plte.length / 3, used = new Array(n).fill(0);
  for (const i of px) used[i]++;
  const keep = [...used.keys()].sort((i, j) => used[j] - used[i]).slice(0, COLOURS);
  const far = (i, j) => [0, 1, 2].reduce((d, k) => d + (plte[i * 3 + k] - plte[j * 3 + k]) ** 2, 0);
  const to = used.map((_, i) => { const at = keep.indexOf(i); return at >= 0 ? at : keep.reduce((best, k, at) => (far(i, k) < far(i, keep[best]) ? at : best), 0); });
  return { plte: Buffer.concat(keep.map((i) => plte.subarray(i * 3, i * 3 + 3))), px: px.map((i) => to[i]) };
}

// The offer's banner has no photo: black, with a white badge on the right for the amount. Its first 17 colours run white to the
// logo's blue, for the type inside the badge.
const BADGE = { x: 177, y: 10, w: 184, h: 124 };
async function badge(s) {
  const m = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W * s}" height="${H * s}"><rect transform="scale(${s})" x="${BADGE.x}" y="${BADGE.y}" width="${BADGE.w}" height="${BADGE.h}" rx="9" fill="#fff"/></svg>`))
    .ensureAlpha().extractChannel(3).raw().toBuffer();
  const blue = Buffer.from(Array.from({ length: RAMP }, (_, i) => i / (RAMP - 1)).flatMap((t) => [0, 118, 184].map((c) => Math.round(255 + (c - 255) * t))));
  return { plte: blue, px: Buffer.from(m.map((v) => COLOURS + Math.round(v / 255 * (RAMP - 1)))) };
}

// Text as a mask of 0..16, cut to its ink. `top` is where that ink starts below the top of the strip.
async function mask(svgText, s) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * s}" height="${H * s}"><g transform="scale(${s})" fill="#fff">${svgText}</g></svg>`;
  const { data, info } = await sharp(Buffer.from(svg)).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, x1 = -1, y0 = info.height, y1 = -1;
  data.forEach((v, i) => { if (v > 7) { const x = i % info.width, y = (i / info.width) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } });
  const w = x1 - x0 + 1, h = y1 - y0 + 1, m = Buffer.alloc(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m[y * w + x] = Math.round(data[(y + y0) * info.width + x + x0] / 255 * (RAMP - 1));
  return { w, h, left: x0, top: y0, px: deflateSync(m, { level: 9 }).toString('base64') };
}

const art = { photos: {}, lines: {}, glyphs: {}, badge: {}, badgeSmall: {}, middle: BADGE.x + BADGE.w / 2, logo: {} };
const ramp = Buffer.from(Array.from({ length: RAMP }, (_, i) => Math.round(i / (RAMP - 1) * 255)).flatMap((v) => [v, v, v]));
for (const s of [1, 2, 3]) {
  for (const [name, p] of [...Object.entries(PHOTOS), ['badge']]) {
    const { plte, px } = p ? await photo(p, s) : await badge(s);
    const colours = Buffer.concat([plte, Buffer.alloc(COLOURS * 3 - plte.length), ramp]);
    (art.photos[name] ??= {})[s] = { plte: colours.toString('base64'), px: deflateSync(px, { level: 9 }).toString('base64') };
  }
  for (const [name, [a, b]] of Object.entries(LINES)) {
    (art.lines[name] ??= {})[s] = await mask(`<text x="17" y="114.5" ${FONT} font-size="15.5">${a}</text><text x="17" y="131" ${FONT} font-size="15.5">${b}</text>`, s);
  }
  // the tagline, when there is no amount
  art.lines.plain ??= {};
  art.lines.plain[s] = await mask(`<text x="17" y="68" ${FONT} font-size="27">ONE DETAIL.</text><text x="17" y="97" ${FONT} font-size="27">DONE RIGHT.</text>`, s);
  // the offer: what it's for on the left, OFF under the amount in the badge
  art.lines.first ??= {};
  art.lines.first[s] = await mask(`<text x="16" y="68" ${FONT} font-size="30">FIRST</text><text x="16" y="99" ${FONT} font-size="30">DETAIL</text>`, s);
  art.lines.off ??= {};
  art.lines.off[s] = await mask(`<text x="${BADGE.x + BADGE.w / 2}" y="123" text-anchor="middle" ${FONT} font-size="57">OFF</text>`, s);
  // big on a photo; in the badge, one size for two digits and a smaller one for three
  for (const [set, size, y] of [['glyphs', 88, 81.5], ['badge', 67, 73], ['badgeSmall', 51, 69]]) {
    for (const ch of '$0123456789') (art[set][ch] ??= {})[s] = await mask(`<text x="20" y="${y}" ${FONT} font-size="${size}">${ch}</text>`, s);
  }
  // the logo all in white: its blue marks would vanish on the blue card
  const logo = sharp(file('public/images/logo-head-1200.webp')), { width, height } = await logo.metadata();
  const white = await sharp({ create: { width, height, channels: 3, background: '#fff' } }).joinChannel(await logo.extractChannel(3).toBuffer()).png().toBuffer();
  art.logo[s] = (await sharp(white).resize(160 * s, 50 * s, { fit: 'inside' }).png({ compressionLevel: 9 }).toBuffer()).toString('base64');
}
fs.writeFileSync(file('lib/wallet-strip-art.js'), `// Generated by scripts/wallet-strips.mjs. Do not edit.\nexport const ART = ${JSON.stringify(art)};\n`);
console.log('lib/wallet-strip-art.js', fs.statSync(file('lib/wallet-strip-art.js')).size, 'bytes');
