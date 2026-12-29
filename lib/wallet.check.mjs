// Self-check for the Apple Wallet pass in lib/wallet.js. Run: node lib/wallet.check.mjs
// Uses a throwaway self-signed certificate (as both signer and WWDR) so signing runs without Apple's.
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import forge from 'node-forge';
import { WALLET_IMAGES } from './wallet-images.js';
import { walletConfigured, buildPass, buildGiftPass, buildWalkupPass, serialForGift, serialForWalkup, signPass, serialFor, authTokenFor, walletRefusal } from './wallet.js';

const TOKEN = 'AbCdEfGhIjKlMnOpQrStUvWx';
const CARD = {
  first_name: 'Dana',
  status: {
    view: 'client', details: { count: 2, last_on: '2026-11-02' }, banked: 20,
    comeback: { state: 'available', amount: 25, expires_on: '2027-03-02', days: 120, booked_on: null },
    member: null, welcome: null, plan_pitch: { pct: 10 },
    referrals: { code: 'K7PX2QM', credit: 20, booked: 1, completed: 1, earned: 20 },
  },
};

// 1. Off until every required var is set (the passphrase is optional).
for (const k of Object.keys(process.env)) if (k.startsWith('WALLET_')) delete process.env[k];
assert.equal(walletConfigured(), false);
assert.equal(walletRefusal('pass.org.bufferbros.card').status, 503);

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const keyPem = privateKey.export({ type: 'pkcs1', format: 'pem' });
const cert = forge.pki.createCertificate();
cert.publicKey = forge.pki.setRsaPublicKey(forge.pki.privateKeyFromPem(keyPem).n, forge.pki.privateKeyFromPem(keyPem).e);
cert.serialNumber = '01';
cert.validity.notBefore = new Date(Date.now() - 60e3);
cert.validity.notAfter = new Date(Date.now() + 864e5);
cert.setSubject([{ name: 'commonName', value: 'Wallet check' }]);
cert.setIssuer([{ name: 'commonName', value: 'Wallet check' }]);
cert.sign(forge.pki.privateKeyFromPem(keyPem), forge.md.sha256.create());
const certPem = forge.pki.certificateToPem(cert);

Object.assign(process.env, {
  WALLET_PASS_TYPE_ID: 'pass.org.bufferbros.card', WALLET_TEAM_ID: 'ABCDE12345', WALLET_AUTH_SECRET: 'check-secret',
  WALLET_SIGNER_CERT_PEM: certPem.replace(/\n/g, '\\n'), // one-line env form must work too
  WALLET_SIGNER_KEY_PEM: keyPem, WALLET_WWDR_PEM: certPem,
});
assert.equal(walletConfigured(), true);

// 2. Required PassKit keys.
const pass = buildPass(CARD, TOKEN);
for (const k of ['formatVersion', 'passTypeIdentifier', 'teamIdentifier', 'serialNumber', 'organizationName', 'description',
  'webServiceURL', 'authenticationToken', 'storeCard']) assert.ok(pass[k], `pass.json needs ${k}`);
assert.equal(pass.formatVersion, 1);
assert.equal(pass.passTypeIdentifier, 'pass.org.bufferbros.card');
assert.equal(pass.teamIdentifier, 'ABCDE12345');
assert.equal(pass.organizationName, 'Buffer Bros Mobile Detailing');
assert.equal(pass.description, 'Buffer Bros loyalty card');
assert.equal(pass.webServiceURL, 'https://bufferbros.org/api/wallet');

// 3. The serial is stable per card and is not the token; the auth token is the serial's HMAC.
assert.notEqual(pass.serialNumber, TOKEN);
assert.ok(!pass.serialNumber.includes(TOKEN));
assert.match(pass.serialNumber, /^[a-f0-9]{64}$/);
assert.equal(buildPass(CARD, TOKEN).serialNumber, pass.serialNumber);
assert.notEqual(serialFor('ZyXwVuTsRqPoNmLkJiHgFeDc'), pass.serialNumber);
assert.equal(pass.authenticationToken, authTokenFor(pass.serialNumber));
assert.ok(pass.authenticationToken.length >= 16);
assert.ok(!JSON.stringify(pass).replace(`https://bufferbros.org/card/${TOKEN}`, '').includes(TOKEN), 'token only in the card link on the back');

// 4. The QR is the referral link a friend scans, never the holder's own card link (that is on the back).
assert.deepEqual(pass.barcodes, [{ format: 'PKBarcodeFormatQR', message: 'https://bufferbros.org/r/K7PX2QM', messageEncoding: 'iso-8859-1', altText: 'Friends scan for $20 off' }]);
assert.ok(!JSON.stringify(pass.barcodes).includes(TOKEN));
assert.deepEqual(pass.storeCard.backFields.at(-1), { key: 'card', label: 'Your card', value: `https://bufferbros.org/card/${TOKEN}` });
assert.equal(pass.backgroundColor, 'rgb(11, 11, 11)');

// 5. The card's numbers land in the fields: credit is primary, the offer is the header.
const st = pass.storeCard;
const keys = (a) => a.map((x) => x.key);
assert.deepEqual(keys(st.primaryFields), ['credit']);
assert.deepEqual(keys(st.headerFields), ['offer']);
assert.equal(st.headerFields[0].value, '$25 off');
assert.deepEqual(keys([...st.secondaryFields, ...st.auxiliaryFields]), ['book', 'details', 'code']);
assert.ok(st.secondaryFields.length + st.auxiliaryFields.length <= 4);
const f = Object.fromEntries(Object.values(st).flat().map((x) => [x.key, x.value]));
assert.equal(f.holder, 'Dana');
assert.equal(f.credit, '$20');
assert.equal(f.offer, '$25 off');
assert.equal(f.booking, 'https://bufferbros.org/booking');
assert.equal(st.secondaryFields[0].label, 'Book by');
assert.equal(st.secondaryFields[0].value, 'Mar 2');
assert.equal(f.details, '2');
assert.equal(f.code, 'K7PX2QM');
assert.equal(f.plan, undefined);
assert.match(f.referral, /^https:\/\/bufferbros\.org\/r\/K7PX2QM\n/);
const member = buildPass({ first_name: '', status: { ...CARD.status, view: 'member', banked: 0, comeback: null,
  member: { since: '2026-06-10', visits: 3, next_visit_on: null, perk: null } } }, TOKEN);
const m = Object.fromEntries(Object.values(member.storeCard).flat().map((x) => [x.key, x.value]));
assert.equal(m.plan, 'June 2026');
assert.equal(member.storeCard.auxiliaryFields[0].label, 'Member since');
assert.equal(m.credit, '$0');
assert.equal(m.holder, 'Buffer Bros');
assert.equal(m.offer, undefined);
assert.equal(member.storeCard.headerFields.length, 0);
const booked = buildPass({ ...CARD, status: { ...CARD.status, comeback: { state: 'booked', amount: 25, expires_on: null, days: 0, booked_on: '2027-01-05' } } }, TOKEN);
assert.equal(booked.storeCard.secondaryFields[0].label, 'Booked for');
assert.equal(booked.storeCard.secondaryFields[0].value, 'January 5');
// Every finished job counts and the next booked job shows with its time, whatever kind of client (admin migration 0097).
const tracked = (over) => Object.fromEntries(Object.values(buildPass({ ...CARD, status: { ...CARD.status, ...over } }, TOKEN).storeCard).flat().map((x) => [x.key, x]));
const NEXT = { date: '2026-12-30', start_min: 480 };
const first = tracked({ view: 'prospect', comeback: null, details: { count: 0, done: 0, last_on: null, last_done_on: null }, next_booking: NEXT });
assert.deepEqual([first.booked.label, first.booked.value, first.details.value], ['Booked for', 'Dec 30, 8 AM', '0']);
const plan = buildPass({ ...CARD, status: { ...CARD.status, view: 'member', comeback: null, details: { count: 0, done: 29 }, next_booking: { date: '2027-01-05', start_min: 585 },
  member: { since: '2026-07-15', visits: 16, next_visit_on: '2027-01-05', perk: null } } }, TOKEN).storeCard;
assert.deepEqual([...plan.secondaryFields, ...plan.auxiliaryFields].map((x) => x.value), ['Jan 5, 9:45 AM', '29', 'K7PX2QM']);
assert.equal(plan.backFields.find((x) => x.key === 'plan').value, 'July 2026');
assert.equal(tracked({ next_booking: null }).booked, undefined, 'a cancelled booking comes off');
assert.equal(tracked({ next_booking: { date: '2027-01-05', start_min: 720 }, comeback: { state: 'booked', amount: 25, booked_on: '2027-01-05' } }).booked.value, 'Jan 5, 12 PM');
assert.equal(plan.secondaryFields.some((x) => x.changeMessage), false, 'the front field stays quiet, so a booking pings once');
// Booking or moving a job shows one notice; an empty calendar shows none, so finishing or cancelling is quiet.
assert.deepEqual([first.visit.value, first.visit.changeMessage], ['Your next detail is Wednesday, December 30 at 8 AM.', '%@']);
const none = tracked({ next_booking: null }).visit;
assert.deepEqual([none.value, none.changeMessage], ['Nothing booked yet.', undefined], 'on every pass from the start, or the first booking would not show a notice');
const welcome = buildPass({ ...CARD, status: { ...CARD.status, comeback: null, welcome: { state: 'pending', amount: 20 } } }, TOKEN);
assert.deepEqual(welcome.storeCard.headerFields.map((x) => [x.key, x.value]), [['welcome', '$20 off']]);

// 5b. A team card is a QR to hand out: the offer, who it is from, no caption, no credit and no counts.
const team = buildPass({ first_name: 'Gabe', status: { ...CARD.status, owner: true } }, TOKEN);
const front = Object.entries(team.storeCard).filter(([k]) => k !== 'backFields').flatMap(([, v]) => v).map((x) => [x.key, x.value]);
assert.deepEqual(front, [['from', 'Gabe'], ['off', '$20 off']]);
assert.deepEqual(team.barcodes, [{ format: 'PKBarcodeFormatQR', message: 'https://bufferbros.org/r/K7PX2QM', messageEncoding: 'iso-8859-1' }]);
assert.ok(!/credit|gift/i.test(JSON.stringify(team.storeCard)));
assert.equal(team.serialNumber, pass.serialNumber, 'the same pass updates in place');

// 5c. A gift voucher (admin migration 0075): its own serial, the QR opens the voucher, and it greys out once used.
const GIFT = { code: 'K7PX2QMHRT', from: 'Sarah', to: 'Mike', note: 'Merry Christmas', size_id: 'midsize', worth: 249, state: 'ready', date: null };
const gp = buildGiftPass(GIFT);
assert.equal(gp.serialNumber, serialForGift('K7PX2QMHRT'));
assert.notEqual(gp.serialNumber, serialFor('K7PX2QMHRT'));
assert.equal(gp.authenticationToken, authTokenFor(gp.serialNumber));
assert.deepEqual([gp.barcodes[0].message, gp.barcodes[0].altText], ['https://bufferbros.org/gift/K7PX2QMHRT', 'K7PX2-QMHRT']);
assert.equal(gp.voided, undefined);
assert.equal(gp.coupon.auxiliaryFields[0].value, 'Ready to book');
assert.equal(buildGiftPass({ ...GIFT, state: 'booked', date: '2026-12-29', start_min: 600 }).coupon.auxiliaryFields[0].value, 'Dec 29, 10 AM');
assert.equal(buildGiftPass({ ...GIFT, state: 'used' }).voided, true);
assert.ok(!JSON.stringify(gp).includes('199'), 'never what the buyer paid');
assert.ok(signPass(gp).length > 1000);

// 5d. A walk-up card (admin migration 0081): a last day that Wallet enforces, one line that can notify, and after the detail
// the same serial carries the loyalty card, without announcing a $0 credit.
const WALK = { code: 'W7PX2QMHRT', name: 'Mike', from: 'Gabe', amount: 30, ends_on: '2027-01-23', state: 'ready', note: null, date: null };
const wp = buildWalkupPass(WALK);
assert.equal(wp.serialNumber, serialForWalkup('W7PX2QMHRT'));
assert.equal(wp.expirationDate, '2027-01-23T23:59:59-05:00');
assert.equal(buildWalkupPass({ ...WALK, ends_on: '2027-07-04' }).expirationDate, '2027-07-04T23:59:59-04:00');
assert.deepEqual([wp.storeCard.headerFields[0].value, wp.storeCard.primaryFields[0].value], ['Jan 23', '$30 off']);
assert.equal(wp.barcodes, undefined, 'the code only opened their own offer, so the front has none');
assert.deepEqual([wp.storeCard.auxiliaryFields[0].label, wp.storeCard.backFields[0].value], ['To book', 'https://bufferbros.org/offer/W7PX2QMHRT']);
const notifying = (p) => Object.values(p.storeCard).flat().filter((x) => x.changeMessage).map((x) => x.key);
assert.deepEqual(notifying(wp), ['news']);
const wb = buildWalkupPass({ ...WALK, state: 'booked', date: '2027-02-03', start_min: 570 });
assert.deepEqual([wb.expirationDate, wb.voided, wb.storeCard.headerFields[0].value], [undefined, undefined, 'Feb 3, 9:30 AM']);
assert.equal(wb.storeCard.backFields.find((x) => x.key === 'news').value, wp.storeCard.backFields.find((x) => x.key === 'news').value, 'booking never sends a notice');
assert.equal(buildWalkupPass({ ...WALK, state: 'expired' }).voided, true);
assert.equal(buildWalkupPass({ ...WALK, state: 'expired' }).storeCard.auxiliaryFields, undefined, 'nothing left to book');
const turned = buildPass({ ...CARD, status: { ...CARD.status, banked: 0 } }, TOKEN, wp.serialNumber);
assert.deepEqual([turned.serialNumber, turned.authenticationToken], [wp.serialNumber, wp.authenticationToken]);
assert.deepEqual(turned.barcodes, pass.barcodes, 'the referral QR shows up once it is the member card');
assert.deepEqual([notifying(turned), notifying(pass)], [['offer'], ['offer', 'credit']]);
assert.ok(turned.storeCard && wp.storeCard, 'same style, so the phone updates it in place');
assert.ok(signPass(wp).length > 1000);

// 6. Web service auth.
const req = (auth) => new Request('https://x', { headers: auth ? { authorization: auth } : {} });
assert.equal(walletRefusal('pass.other', pass.serialNumber, req()).status, 404);
assert.equal(walletRefusal('pass.org.bufferbros.card', 'nope', req()).status, 404);
assert.equal(walletRefusal('pass.org.bufferbros.card', pass.serialNumber, req()).status, 401);
assert.equal(walletRefusal('pass.org.bufferbros.card', pass.serialNumber, req(`ApplePass ${'0'.repeat(64)}`)).status, 401);
assert.equal(walletRefusal('pass.org.bufferbros.card', pass.serialNumber, req(`ApplePass ${pass.authenticationToken}`)), null);
assert.equal(walletRefusal('pass.org.bufferbros.card'), null);

// 7. Signing makes a zip holding pass.json, manifest.json, signature and the images.
const bytes = signPass(pass);
assert.equal(bytes.subarray(0, 4).toString('hex'), '504b0304');
for (const name of ['pass.json', 'manifest.json', 'signature', 'icon.png', 'icon@2x.png', 'icon@3x.png', 'logo.png', 'logo@2x.png',
  'strip.png', 'strip@2x.png', 'strip@3x.png']) {
  assert.ok(bytes.includes(Buffer.from(name)), `pkpass needs ${name}`);
}
// A client's own car replaces the Aston, and only the strip.
const own = Object.fromEntries(['strip.png', 'strip@2x.png', 'strip@3x.png'].map((n) => [n, Buffer.from(`own car ${n}`)]));
const withCar = signPass(pass, own);
for (const n of Object.keys(own)) assert.ok(withCar.includes(own[n]) && !withCar.includes(Buffer.from(WALLET_IMAGES[n], 'base64')), `their ${n}`);
assert.ok(withCar.includes(Buffer.from(WALLET_IMAGES['logo@3x.png'], 'base64')) && bytes.includes(Buffer.from(WALLET_IMAGES['strip@3x.png'], 'base64')));
const png = (k) => Buffer.from(WALLET_IMAGES[k], 'base64');
assert.deepEqual([png('icon.png').readUInt32BE(16), png('icon.png').readUInt32BE(20)], [38, 38]);
assert.deepEqual([png('strip@3x.png').readUInt32BE(16), png('strip@3x.png').readUInt32BE(20)], [1125, 432]);

console.log('wallet.check: all passed');
