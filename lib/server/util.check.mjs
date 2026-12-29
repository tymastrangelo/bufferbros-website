// Self-check for the photo sniffing in lib/server/util.js. Run: node lib/server/util.check.mjs
import assert from 'node:assert/strict';
import { sniffImage } from './util.js';

const type = (s) => sniffImage(Buffer.from(Buffer.from(s, 'latin1').toString('base64'), 'base64'))?.type ?? null;

assert.equal(type('\xff\xd8\xff\xe0rest'), 'image/jpeg');
assert.equal(type('\x89PNG\r\n\x1a\nrest'), 'image/png');
assert.equal(type('RIFF\0\0\0\0WEBPVP8 '), 'image/webp');
assert.equal(type('\0\0\0\x18ftypheic'), 'image/heic');
assert.equal(type('\0\0\0\x18ftypisom'), null); // mp4
assert.equal(type('RIFF\0\0\0\0WAVEfmt '), null);
assert.equal(type('<svg></svg>'), null);
assert.equal(type(''), null);
console.log('util ok');
