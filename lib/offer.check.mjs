// Self-check for the live-offer rules in lib/offer.js. Run: node lib/offer.check.mjs
import assert from 'node:assert/strict';
import { fillOffer, offerOn, welcomeOn, welcomeFor, referralCode, referralOff, nyToday } from './offer.js';

// The seeded "Holiday 2026" row (admin migration 0049), exactly as live_offer() returns it.
const HOLIDAY = {
  id: '4a57fd71-56c3-4154-957d-73d062c0aaa9', name: 'Holiday 2026', active: true, starts_on: null, ends_on: '2026-12-31',
  headline: 'Ring in the new year with a clean car',
  strip_text: 'Start a plan by {ends} and your first detail is {pct}% off.',
  strip_text_short: '{pct}% off your first detail with a plan. Ends {ends}.',
  link_href: '/packages#plans',
  plans_note: 'Start a plan by {ends} and the first detail is {pct}% off.',
  popup_on: true,
  popup_body: 'Start a maintenance plan by {ends} and your first detail is {pct}% off. Weekly, every two weeks or monthly, with plan visits starting in January.',
  popup_button: 'Book my first detail',
  plan_discount_pct: 20, snow: true, pauses_welcome: true, push_brief: 'internal',
};
const DEC2 = new Date('2026-12-02T17:00:00Z');

// 1. The seeded row reproduces the hand-written December site word for word.
const h = fillOffer(HOLIDAY, 10, DEC2);
assert.equal(h.pct, 20);
assert.equal(`${h.stripLead} ${h.stripText}`, 'Ring in the new year with a clean car. Start a plan by Dec 31 and your first detail is 20% off.');
assert.equal(h.stripShort, '20% off your first detail with a plan. Ends Dec 31.');
assert.equal(h.plansNote, 'Start a plan by Dec 31 and the first detail is 20% off.');
assert.equal(h.headline, 'Ring in the new year with a clean car');
assert.equal(h.popup.body, 'Start a maintenance plan by Dec 31 and your first detail is 20% off. Weekly, every two weeks or monthly, with plan visits starting in January.');
assert.equal(h.popup.button, 'Book my first detail');
assert.equal(h.href, '/packages#plans');
assert.equal(h.ends, 'Dec 31');
assert.equal(h.snow, true);
assert.equal(h.pausesWelcome, true);
assert.ok(!('push_brief' in h) && !('name' in h), 'internal fields stay on the server');

// 2. Tokens: every occurrence in every text field; {pct} as a whole number.
const t = fillOffer({ ...HOLIDAY, headline: '{pct}% {pct}% by {ends}', popup_button: 'Save {pct}%', plan_discount_pct: 12.5, ends_on: '2027-01-05' }, 10, DEC2);
assert.equal(t.headline, '13% 13% by Jan 5');
assert.equal(t.popup.button, 'Save 13%');
assert.ok(![t.stripLead, t.stripText, t.stripShort, t.plansNote, t.popup.body].join(' ').includes('{'));

// 3. Strip: a period only when the headline doesn't end a sentence; blank short line → headline.
assert.equal(fillOffer({ ...HOLIDAY, headline: 'Spring clean!' }, 10, DEC2).stripLead, 'Spring clean!');
assert.equal(fillOffer({ ...HOLIDAY, headline: 'Ready?' }, 10, DEC2).stripLead, 'Ready?');
const bare = fillOffer({ ...HOLIDAY, strip_text: null, strip_text_short: '  ', plans_note: '', popup_on: false }, 10, DEC2);
assert.equal(bare.stripText, '');
assert.equal(bare.stripShort, HOLIDAY.headline);
// 4. Plans line hidden when blank; popup only when popup_on.
assert.equal(bare.plansNote, null);
assert.equal(bare.popup, null);
assert.equal(fillOffer({ ...HOLIDAY, popup_body: null }, 10, DEC2).popup.body, '');

// 5. Discount: the offer's, else the base (null, not 0, means "keep the base"); numeric may arrive as a string.
assert.equal(fillOffer({ ...HOLIDAY, plan_discount_pct: null }, 10, DEC2).pct, 10);
assert.equal(fillOffer({ ...HOLIDAY, plan_discount_pct: null }, 10, DEC2).stripShort, '10% off your first detail with a plan. Ends Dec 31.');
assert.equal(fillOffer({ ...HOLIDAY, plan_discount_pct: '15' }, 10, DEC2).pct, 15);
assert.equal(fillOffer({ ...HOLIDAY, plan_discount_pct: 0 }, 10, DEC2).pct, 0);

// 6. End date: inclusive, in New York time.
const lastMinute = new Date('2027-01-01T04:59:00Z'); // 11:59 PM Dec 31 in New York, already Jan 1 in UTC
const nextDay = new Date('2027-01-01T05:00:00Z'); // midnight Jan 1 in New York
assert.equal(nyToday(lastMinute), '2026-12-31');
assert.ok(offerOn(h, lastMinute));
assert.ok(!offerOn(h, nextDay));
assert.ok(fillOffer(HOLIDAY, 10, lastMinute));
assert.equal(fillOffer(HOLIDAY, 10, nextDay), null);
assert.ok(offerOn(fillOffer({ ...HOLIDAY, ends_on: '2026-12-02' }, 10, DEC2), DEC2), 'its last day still shows');
assert.equal(fillOffer({ ...HOLIDAY, ends_on: '2026-12-01' }, 10, DEC2), null, 'yesterday is over');

// 7. pauses_welcome: the 5% code is off only while a pausing offer runs.
assert.equal(welcomeOn(h, DEC2), false);
assert.equal(welcomeOn(fillOffer({ ...HOLIDAY, pauses_welcome: false }, 10, DEC2), DEC2), true);
assert.equal(welcomeOn(h, nextDay), true, 'back once the offer ends');

// 8. No offer.
assert.equal(fillOffer(null, 10, DEC2), null);
assert.equal(fillOffer(undefined, 10, DEC2), null);
assert.equal(offerOn(null), false);
assert.equal(welcomeOn(null), true);

// 9. Referred friends get the $20 referral credit instead of WELCOME5 (never both), only while loyalty is on.
//    The code is read like the database trigger: last.ref, else first.ref.
assert.equal(referralCode({ last: { ref: ' jan3t ' } }), 'JAN3T');
assert.equal(referralCode({ first: { ref: 'ABCD' }, last: { utm_source: 'google' } }), 'ABCD');
assert.equal(referralCode({ first: { ref: 'ABCD' }, last: { ref: 'WXYZ' } }), 'WXYZ', 'last touch wins');
assert.equal(referralCode({ last: { ref: '  ' } }), null);
assert.equal(referralCode({ last: { ref: 7 } }), null);
assert.equal(referralCode(null), null);
const ref = { first: { ref: 'ABCD' } };
assert.equal(welcomeFor({ offer: null, loyaltyOn: true }, ref), false, 'referred: no 5%');
assert.equal(welcomeFor({ offer: null, loyaltyOn: false }, ref), true, 'loyalty off: no referral credit, so the 5% stays');
assert.equal(welcomeFor({ offer: null }, ref), true, 'fallback catalog has no switch: treated as off');
assert.equal(welcomeFor({ offer: null, loyaltyOn: true }, { last: { utm_source: 'google' } }), true);
assert.equal(welcomeFor({ offer: null, loyaltyOn: true }, null), true);
assert.equal(welcomeFor({ offer: h, loyaltyOn: false }, null, DEC2), false, 'a pausing offer still pauses it');

// 10. The referral comes off a one-time full detail at or above the floor, once the check says yes.
const R = { first_name: 'Dana', credit: 20, min_price: 150, ok: true };
assert.equal(referralOff(R, { price: 249 }), 20);
assert.equal(referralOff(R, { price: 150 }), 20);
assert.equal(referralOff(R, { price: 149 }), 0, 'under the floor');
assert.equal(referralOff(R, { price: 249, isPlan: true }), 0, 'a plan start already has its own discount');
assert.equal(referralOff(R, { price: 149, solo: true }), 0);
assert.equal(referralOff({ ...R, ok: false }, { price: 249 }), 0, 'existing client, own code or a repeat');
assert.equal(referralOff(null, { price: 249 }), 0);
assert.equal(referralOff(R, { price: 0 }), 0, 'no size picked yet');

console.log('offer.check: all passed');
