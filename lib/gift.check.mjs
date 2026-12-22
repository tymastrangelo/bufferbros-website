// node lib/gift.check.mjs
import assert from 'node:assert/strict';
import { cleanCode, giftOff, giftOffer, goesThere, showCode } from './gift.js';

const S = (o) => Object.entries(o).map(([key, value]) => ({ key, value }));
const rows = S({ gift_on: 'true', gift_discount: '50', gift_ends_on: '2026-12-31' });
assert.deepEqual(giftOffer(rows, new Date('2027-01-01T04:59:00Z')), { on: true, off: 50, endsOn: '2026-12-31' }); // 11:59 PM Dec 31 in Florida
assert.equal(giftOffer(rows, new Date('2027-01-01T05:00:00Z')).off, 0);
assert.deepEqual(giftOffer([]), { on: false, off: 0, endsOn: '' });
assert.equal(cleanCode('k7px2-qmhrt'), 'K7PX2QMHRT');
assert.equal(cleanCode('nope'), null);
assert.equal(showCode('K7PX2QMHRT'), 'K7PX2-QMHRT');
assert.ok(goesThere('34145-1234') && !goesThere('34102') && !goesThere(''));
const g = { state: 'ready', worth: 249 };
assert.equal(giftOff(g, { price: 354 }), 249);
assert.equal(giftOff(g, { price: 229 }), 229);
assert.equal(giftOff(g, { price: 354, isPlan: true }), 0);
assert.equal(giftOff({ ...g, state: 'used' }, { price: 354 }), 0);
console.log('gift.check: all passed');
