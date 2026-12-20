// Self-check for lib/quote.js. Run: node lib/quote.check.mjs
import assert from 'node:assert/strict';
import { quote, firstVisitPrice, oneOfGroup } from './quote.js';

// The FALLBACK catalog snapshot (not exported), read from the source so this needs no network.
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('./catalog.js', import.meta.url), 'utf8');
const body = src.slice(src.indexOf('const FALLBACK = {'), src.indexOf('/* GET from Supabase'));
const COPY = { currency: '$', sizes: [], detail: {}, maintenance: {}, boat: [] };
const S = new Function('COPY', `${body}; return FALLBACK;`)(COPY);
S.addons.push(
  { id: 'golf-cart-2', name: 'Golf cart (2 seat)', price: 60, minutes: 30 },
  { id: 'golf-cart-4', name: 'Golf cart (4 seat)', price: 80, minutes: 45 },
);

// each size, one-time
assert.deepEqual([quote(S, { sizeId: 'sedan' }).price, quote(S, { sizeId: 'sedan' }).minutes], [229, 120]);
assert.deepEqual([quote(S, { sizeId: 'midsize' }).price, quote(S, { sizeId: 'midsize' }).minutes], [249, 150]);
assert.deepEqual([quote(S, { sizeId: 'large' }).price, quote(S, { sizeId: 'large' }).minutes], [289, 180]);
assert.equal(quote(S, { sizeId: null }).price, 0);
// add-ons: flat and per-size
let q = quote(S, { sizeId: 'large', addonIds: ['clay-bar', 'pet-hair'] });
assert.equal(q.price, 289 + 150 + 50); assert.equal(q.minutes, 180 + 90 + 30);
assert.deepEqual(q.addons, [{ id: 'clay-bar', name: 'Clay Bar + Hand Wax', price: 150 }, { id: 'pet-hair', name: 'Pet Hair Removal', price: 50 }]);
// either/or golf carts: last wins; unknown ids reported, not priced
assert.deepEqual(oneOfGroup(['golf-cart-2', 'pet-hair', 'golf-cart-4']), ['pet-hair', 'golf-cart-4']);
q = quote(S, { sizeId: 'sedan', addonIds: ['golf-cart-2', 'golf-cart-4', 'nope'] });
assert.equal(q.price, 229 + 80); assert.deepEqual(q.unknown, ['nope']);
// plan first visit at the base 10%, then the live offer's 20%; rounding is Math.round
assert.equal(quote(S, { sizeId: 'sedan', isPlan: true }).price, 206);        // 206.1
assert.equal(firstVisitPrice(S, 249), 224);                                  // 224.1
assert.equal(firstVisitPrice(S, 289), 260);                                  // 260.1
const live = { ...S, plan: { firstVisitDiscountPct: 20 } };
assert.equal(quote(live, { sizeId: 'sedan', isPlan: true }).price, 183);     // 183.2
assert.equal(quote(live, { sizeId: 'large', isPlan: true, addonIds: ['pet-hair'] }).price, 231 + 50); // add-ons stay full price
// a deliberate 0% plan discount stays 0 (number or string); missing falls back to 10
assert.equal(quote({ ...S, plan: { firstVisitDiscountPct: 0 } }, { sizeId: 'sedan', isPlan: true }).price, 229);
assert.equal(quote({ ...S, plan: { firstVisitDiscountPct: '0' } }, { sizeId: 'sedan', isPlan: true }).price, 229);
assert.equal(quote({ ...S, plan: {} }, { sizeId: 'sedan', isPlan: true }).price, 206);
assert.equal(quote({ ...S, plan: null }, { sizeId: 'sedan', isPlan: true }).price, 206);
// WELCOME5: one-time only, on detail + add-ons, rounded; never stacks with a plan
q = quote(S, { sizeId: 'sedan', welcomePct: 5 });
assert.equal(q.discount, 11); assert.equal(q.price, 218);                    // 11.45 -> 11
q = quote(S, { sizeId: 'midsize', addonIds: ['engine-bay'], welcomePct: 5 });
assert.equal(q.discount, 15); assert.equal(q.price, 279);                    // 14.7 -> 15
assert.equal(quote(S, { sizeId: 'sedan', isPlan: true, welcomePct: 5 }).discount, 0);
// headlight restoration: the add-on is $99 with a detail; on its own it is a flat $149, 60 min for any
// vehicle, with no add-ons, no plan and no size pricing; WELCOME5 applies as on a one-time detail
const HL = 'headlight-restoration';
assert.equal(S.addons.find((a) => a.id === 'headlights').price, 99);
assert.equal(quote(S, { sizeId: 'sedan', addonIds: ['headlights'] }).price, 229 + 99);
q = quote(S, { packageId: HL, sizeId: 'large', addonIds: ['pet-hair', 'nope'], isPlan: true });
assert.deepEqual(q, { price: 149, minutes: 60, discount: 0, addons: [], unknown: [] });
assert.deepEqual([quote(S, { packageId: HL }).price, quote(S, { packageId: HL }).minutes], [149, 60]); // no size needed
q = quote(S, { packageId: HL, welcomePct: 5 });
assert.equal(q.discount, 7); assert.equal(q.price, 142);                     // 7.45 -> 7
assert.equal(quote(S, { packageId: 'standard', sizeId: 'sedan' }).price, 229); // the detail's own id still prices the detail
console.log('quote.check: all passed');
