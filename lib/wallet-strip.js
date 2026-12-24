/* The banner on the walk-up card's Wallet pass (type only, the amount in a white badge) and on the loyalty card it turns into
   (a car we did, with the amount big on it). The amount comes from the card, so the strip is put together here from the parts that
   scripts/wallet-strips.mjs makes. Everyone else's loyalty card keeps its own photo strip (lib/wallet-images.js). */
import { deflateSync, inflateSync } from 'node:zlib';
import { ART } from './wallet-strip-art.js';

// Every palette ends in 17 steps from black (236) to white; the badge's also starts with 17 from white (0) to blue.
const W = 375, H = 144, WHITE = 236, BLUE = 0;
const bytes = (b64) => Buffer.from(b64, 'base64');

const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = (b) => { let c = ~0; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (type, body) => {
  const b = Buffer.alloc(body.length + 12);
  b.writeUInt32BE(body.length, 0);
  b.write(type, 4, 'latin1');
  body.copy(b, 8);
  b.writeUInt32BE(crc32(b.subarray(4, body.length + 8)), body.length + 8);
  return b;
};

function draw({ photo, line, amount }, s) {
  const w = W * s, h = H * s, bg = ART.photos[photo][s];
  const px = Buffer.from(inflateSync(bytes(bg.px)));
  const stamp = (m, left = m.left, ink0 = WHITE) => {
    const ink = inflateSync(bytes(m.px));
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const v = ink[y * m.w + x], at = (y + m.top) * w + x + left;
      if (v && x + left < w) px[at] = ink0 + v;
    }
  };
  stamp(ART.lines[line][s]);
  const inBadge = photo === 'badge';
  if (inBadge) stamp(ART.lines.off[s], undefined, BLUE);
  if (amount) {
    const set = !inBadge ? ART.glyphs : amount < 100 ? ART.badge : ART.badgeSmall, gap = Math.round((inBadge ? 1.6 : 2.2) * s);
    const type = [...`$${amount}`].map((ch) => set[ch][s]);
    let at = inBadge ? Math.round(ART.middle * s - (type.reduce((n, g) => n + g.w + gap, -gap)) / 2) : 15 * s;
    for (const g of type) { stamp(g, at, inBadge ? BLUE : WHITE); at += g.w + gap; }
  }

  const rows = Buffer.alloc((w + 1) * h); // a leading 0 on each row: no filter
  for (let y = 0; y < h; y++) px.copy(rows, y * (w + 1) + 1, y * w, (y + 1) * w);
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 3, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('PLTE', bytes(bg.plte)),
    chunk('IDAT', deflateSync(rows, { level: 5 })), chunk('IEND', Buffer.alloc(0))]);
}

// Room for three digits, whole dollars. Anything else and the pass shows its amount as text on the old strip.
export const stripFits = (amount) => Number.isInteger(+amount) && +amount > 0 && +amount < 1000;

const made = new Map(); // the same few banners over and over
/* The strip and the white logo for a pass, as { name: bytes } to lay over WALLET_IMAGES. `want` is { photo, line, amount }:
   { photo: 'badge', line: 'first' } for the offer, else photo side with line next, credit, or plain (the tagline, no amount). */
export function stripImages(want) {
  const amount = +want.amount || 0;
  const key = `${want.photo}|${want.line}|${amount}`;
  if (!made.has(key)) {
    if (made.size > 20) made.clear();
    made.set(key, Object.fromEntries([1, 2, 3].flatMap((s) => {
      const at = s === 1 ? '' : `@${s}x`;
      return [[`strip${at}.png`, draw({ ...want, amount }, s)], [`logo${at}.png`, bytes(ART.logo[s])]];
    })));
  }
  return made.get(key);
}
