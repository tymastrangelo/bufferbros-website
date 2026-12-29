/* Apple Wallet pass for the loyalty card (PassKit: pass.json + manifest.json + PKCS#7 detached
   signature with the Pass Type ID certificate and Apple's WWDR intermediate, zipped as .pkpass;
   passkit-generator does the manifest, signature and zip). Nothing runs until every WALLET_* var
   below is set: walletConfigured() gates the card-page button, the pass route and the web service.
   The serial and the web-service auth token are HMACs of the card token, so the token is never a
   serial or a database key; it appears only in the "Your card" link on the back of the pass. The QR on the
   front is the referral link (/r/CODE), made to be scanned by a friend: never put the card link there.
   Pure apart from env, so `node lib/wallet.check.mjs` can run it. */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { PKPass } from 'passkit-generator';
import { WALLET_IMAGES } from './wallet-images.js';

const SITE = 'https://bufferbros.org';
const REQUIRED = ['WALLET_PASS_TYPE_ID', 'WALLET_TEAM_ID', 'WALLET_SIGNER_CERT_PEM', 'WALLET_SIGNER_KEY_PEM', 'WALLET_WWDR_PEM', 'WALLET_AUTH_SECRET'];
export const walletConfigured = () => REQUIRED.every((k) => process.env[k]);

// ponytail: rotating WALLET_AUTH_SECRET changes every serial and orphans passes already in Wallets.
const hmac = (label, value) => createHmac('sha256', process.env.WALLET_AUTH_SECRET).update(`${label}:${value}`).digest('hex');
export const serialFor = (token) => hmac('serial', token);
export const authTokenFor = (serial) => hmac('auth', serial);
export const serialForGift = (code) => hmac('gift', code);
export const serialForWalkup = (code) => hmac('walkup', code);
export const SERIAL = /^[a-f0-9]{64}$/;
export const DEVICE_VALUE = /^[A-Za-z0-9._-]{1,200}$/; // deviceLibraryIdentifier and pushToken, safe in a REST filter

export const sameSecret = (a, b) => {
  const x = Buffer.from(String(a ?? '')), y = Buffer.from(String(b ?? ''));
  return x.length === y.length && timingSafeEqual(x, y);
};

/* PassKit web service gate: null when the request may go on, else the Response to send.
   Pass serial undefined for the one endpoint Apple calls without a pass (the serials list). */
export function walletRefusal(passTypeId, serial, request) {
  const no = (status) => new Response(null, { status });
  if (!walletConfigured()) return no(503);
  if (passTypeId !== process.env.WALLET_PASS_TYPE_ID) return no(404);
  if (serial === undefined) return null;
  if (!SERIAL.test(serial)) return no(404);
  return sameSecret(request.headers.get('authorization'), `ApplePass ${authTokenFor(serial)}`) ? null : no(401);
}

const when = (ymd, opts) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...opts }).format(new Date(`${ymd}T12:00:00Z`));
const md = (d) => when(d, { month: 'long', day: 'numeric' });
const mdShort = (d) => when(d, { month: 'short', day: 'numeric' });
/* 480 -> "8 AM", 570 -> "9:30 AM" (minutes after midnight, as appointments.start_min). */
export const clock = (min) => `${Math.floor(min / 60) % 12 || 12}${min % 60 ? `:${String(min % 60).padStart(2, '0')}` : ''} ${min < 720 ? 'AM' : 'PM'}`;
const dayTime = (d, min) => `${mdShort(d)}${min == null ? '' : `, ${clock(min)}`}`;
const money = (n) => `$${Number.isInteger(+n) ? +n : (+n).toFixed(2)}`;

/* pass.json for one card (the loyalty_card RPC answer, as app/card/[token]/page.js reads it).
   Layout: a photo strip (scripts/wallet-images.mjs) with the credit as the big primary field, the offer
   (next detail or first detail) top right in the header, then one row of Book by or Booked for, Details,
   Member since (on the back once a visit is booked), Referral code. Booked for is their next booked job of any kind, plan visits too, and Details is
   every finished job (admin migration 0097). `visit` on the back is the line that shows a notice when a job is booked or moved:
   it is on every pass from the start, because Wallet only announces a field it already had. The name sits on the back. Colours are the site tokens (app/globals.css).
   `serial` differs from the token's own only for a client whose phone has their walk-up card: that pass becomes this one. */
export function buildPass(card, token, serial = serialFor(token)) {
  const { first_name: first, status: s } = card;
  const cb = s.comeback, mem = s.member, ref = s.referrals;
  const cardUrl = `${SITE}/card/${token}`;
  const referralUrl = `${SITE}/r/${ref.code}`;

  const back = [
    { key: 'booking', label: 'Book a detail', value: `${SITE}/booking` },
    { key: 'card', label: 'Your card', value: cardUrl },
  ];
  const base = {
    formatVersion: 1,
    passTypeIdentifier: process.env.WALLET_PASS_TYPE_ID,
    teamIdentifier: process.env.WALLET_TEAM_ID,
    serialNumber: serial,
    organizationName: 'Buffer Bros Mobile Detailing',
    description: 'Buffer Bros loyalty card',
    backgroundColor: 'rgb(11, 11, 11)',
    foregroundColor: 'rgb(245, 245, 245)',
    labelColor: 'rgb(168, 168, 168)',
    sharingProhibited: true, // the back holds the card's secret link
    webServiceURL: `${SITE}/api/wallet`,
    authenticationToken: authTokenFor(serial),
    barcodes: [{ format: 'PKBarcodeFormatQR', message: referralUrl, messageEncoding: 'iso-8859-1', altText: `Friends scan for ${money(ref.credit)} off` }],
  };

  // A team card (admin migration 0073; `owner` in the RPC answer): Tyler's and each crew member's. A QR to hand
  // out and nothing else. No caption under the code: Wallet widens the white box to fit one.
  if (s.owner) {
    const { altText, ...qr } = base.barcodes[0];
    return {
      ...base,
      description: 'Buffer Bros referral card',
      barcodes: [qr],
      storeCard: {
        headerFields: [{ key: 'from', label: 'From', value: first }],
        primaryFields: [{ key: 'off', label: 'Your first detail', value: `${money(ref.credit)} off` }],
        backFields: [{ key: 'referral', label: 'Your link', value: referralUrl }, ...back],
      },
    };
  }

  const header = [];
  if (cb?.state === 'available' || cb?.state === 'booked') header.push(
    { key: 'offer', label: 'Next detail', value: money(cb.amount) + ' off', changeMessage: 'Your next detail is %@.' });
  else if (s.welcome?.state === 'pending') header.push(
    { key: 'welcome', label: 'First detail', value: money(s.welcome.amount) + ' off' });

  // Wallet lays secondary then auxiliary on one row for a storeCard; keep the pair at 4 fields at most.
  const secondary = [];
  if (cb?.state === 'available') secondary.push({ key: 'book', label: 'Book by', value: mdShort(cb.expires_on) });
  if (s.next_booking) secondary.push({ key: 'booked', label: 'Booked for', value: dayTime(s.next_booking.date, s.next_booking.start_min) });
  else if (cb?.state === 'booked') secondary.push({ key: 'booked', label: 'Booked for', value: md(cb.booked_on) });
  // Same words for a new day and a moved one. Nothing booked has no changeMessage, so finishing or cancelling a job stays quiet.
  const next = s.next_booking;
  const visit = { key: 'visit', label: 'Your next detail', ...(next
    ? { value: `Your next detail is ${when(next.date, { weekday: 'long', month: 'long', day: 'numeric' })}${next.start_min == null ? '' : ` at ${clock(next.start_min)}`}.`, changeMessage: '%@' }
    : { value: 'Nothing booked yet.' }) };
  // No alert when the count goes up: the receipt text already tells them the detail is done.
  secondary.push({ key: 'details', label: 'Details', value: String(s.details?.done ?? s.details?.count ?? 0) });

  const auxiliary = [];
  // Four fields with a day and time in one don't fit across the card, so with a visit booked this moves to the back.
  const since = mem?.since && { key: 'plan', label: 'Member since', value: when(mem.since, { month: 'long', year: 'numeric' }) };
  if (since && !s.next_booking) auxiliary.push(since);
  auxiliary.push({ key: 'code', label: 'Referral code', value: ref.code });

  return {
    ...base,
    storeCard: {
      headerFields: header,
      // no notice for a $0 credit: a walk-up card turning into this one would announce it
      primaryFields: [{ key: 'credit', label: 'Credit', value: money(s.banked ?? 0), ...(s.banked > 0 || serial === serialFor(token) ? { changeMessage: 'Your credit is now %@.' } : {}) }],
      secondaryFields: secondary,
      auxiliaryFields: auxiliary,
      backFields: [
        { key: 'holder', label: 'Card holder', value: first || 'Buffer Bros' },
        visit,
        ...(since && s.next_booking ? [since] : []),
        { key: 'referral', label: 'Send a friend',
          value: `${referralUrl}\nThey get ${money(ref.credit)} off their first detail. You get ${money(ref.credit)} off a future detail once theirs is done.` },
        ...back,
      ],
    },
  };
}

/* pass.json for a gifted detail (gift_voucher, admin migration 0075). A coupon: who it's from up top, what it is
   in the middle, the car size and where it stands below. The QR and the back link open the voucher, which books. */
export function buildGiftPass(g) {
  const serial = serialForGift(g.code);
  const url = `${SITE}/gift/${g.code}`;
  const size = { sedan: 'Car or sedan', midsize: 'Midsize SUV or truck', large: 'Large SUV or truck' }[g.size_id] || 'Any car';
  const done = g.state === 'used' || g.state === 'off';
  const status = { ready: 'Ready to book', booked: g.date ? dayTime(g.date, g.start_min) : 'Booked', used: 'Used', off: 'Not active' }[g.state];
  return {
    formatVersion: 1,
    passTypeIdentifier: process.env.WALLET_PASS_TYPE_ID,
    teamIdentifier: process.env.WALLET_TEAM_ID,
    serialNumber: serial,
    organizationName: 'Buffer Bros Mobile Detailing',
    description: 'Buffer Bros gift voucher',
    backgroundColor: 'rgb(11, 11, 11)',
    foregroundColor: 'rgb(245, 245, 245)',
    labelColor: 'rgb(168, 168, 168)',
    sharingProhibited: true, // one voucher, one booking
    ...(done ? { voided: true } : {}),
    webServiceURL: `${SITE}/api/wallet`,
    authenticationToken: authTokenFor(serial),
    barcodes: [{ format: 'PKBarcodeFormatQR', message: url, messageEncoding: 'iso-8859-1', altText: `${g.code.slice(0, 5)}-${g.code.slice(5)}` }],
    coupon: {
      headerFields: [{ key: 'from', label: 'From', value: g.from }],
      primaryFields: [{ key: 'gift', label: `For ${g.to}`, value: 'A full detail' }],
      secondaryFields: [{ key: 'size', label: 'Covers', value: size }],
      auxiliaryFields: [{ key: 'status', label: g.state === 'booked' ? 'Booked for' : 'Status', value: status }],
      backFields: [
        { key: 'book', label: 'Book it, or see your day', value: url },
        ...(g.note ? [{ key: 'note', label: `From ${g.from}`, value: g.note }] : []),
        { key: 'how', label: 'How it works', value: `Covers ${money(g.worth)}: the full detail for a ${size.toLowerCase()}. A bigger car or extras, you pay the difference. It works once and never expires.` },
        { key: 'call', label: 'Call or text', value: '(239) 293-8511' },
      ],
    },
  };
}

// 11:59:59 PM Florida time on a day, as Wallet wants it. The offset is whichever one makes it 11 PM there.
const endOfDay = (ymd) => ['-05:00', '-04:00'].map((o) => `${ymd}T23:59:59${o}`)
  .find((t) => new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23' }).format(new Date(t)) === '23');

/* pass.json for a walk-up card (walkup_card, admin migration 0081): money off a first detail with a last day. A storeCard
   like the loyalty card, because after that detail the same pass becomes one (buildPass with this serial). Wallet files it
   under expired by itself after the last day. `news` on the back is the reminder line: a new value there is the only thing
   that shows a notice on the phone (walkup_remind). */
export function buildWalkupPass(w) {
  const serial = serialForWalkup(w.code);
  const url = `${SITE}/offer/${w.code}`;
  const booked = w.state === 'booked';
  return {
    formatVersion: 1,
    passTypeIdentifier: process.env.WALLET_PASS_TYPE_ID,
    teamIdentifier: process.env.WALLET_TEAM_ID,
    serialNumber: serial,
    organizationName: 'Buffer Bros Mobile Detailing',
    description: 'Buffer Bros first detail offer',
    backgroundColor: 'rgb(11, 11, 11)',
    foregroundColor: 'rgb(245, 245, 245)',
    labelColor: 'rgb(168, 168, 168)',
    sharingProhibited: true, // one card, one booking
    ...(w.state === 'off' || w.state === 'expired' ? { voided: true } : {}),
    ...(booked ? {} : { expirationDate: endOfDay(w.ends_on) }),
    webServiceURL: `${SITE}/api/wallet`,
    authenticationToken: authTokenFor(serial),
    storeCard: {
      headerFields: [booked && w.date ? { key: 'when', label: 'Booked for', value: dayTime(w.date, w.start_min) }
        : { key: 'when', label: 'Book by', value: when(w.ends_on, { month: 'short', day: 'numeric' }) }],
      primaryFields: [{ key: 'off', label: 'Your first detail', value: `${money(w.amount)} off` }],
      secondaryFields: [{ key: 'for', label: 'For', value: w.name }, { key: 'from', label: 'From', value: w.from }],
      // The link is on the back, under Wallet's own ••• button.
      ...(w.state === 'ready' || booked ? { auxiliaryFields: [{ key: 'tap', label: booked ? 'Your booking' : 'To book', value: 'Tap ••• up top' }] } : {}),
      backFields: [
        { key: 'book', label: booked ? 'Your booking' : 'Pick a day', value: url },
        { key: 'news', label: 'Latest', value: w.note || `Good through ${md(w.ends_on)}.`, changeMessage: '%@' },
        { key: 'how', label: 'How it works', value: `Book by ${md(w.ends_on)} and ${money(w.amount)} comes off your first full detail. The detail can be any day after that. For new customers, one offer per detail. After it, this card keeps your credit and offers.` },
        { key: 'call', label: 'Call or text', value: '(239) 293-8511' },
      ],
    },
  };
}

// Secrets pasted into a one-line env value keep their newlines as "\n".
const pem = (k) => process.env[k].replace(/\\n/g, '\n');

/* The signed .pkpass bytes. Throws on a bad certificate or key. `strip` (cardStrip, lib/wallet-db.js) is the
   client's own car in place of the Aston: { 'strip.png': Buffer, ... } or null. */
export function signPass(pass, strip = null) {
  const files = { 'pass.json': Buffer.from(JSON.stringify(pass)) };
  for (const [name, b64] of Object.entries(WALLET_IMAGES)) files[name] = Buffer.from(b64, 'base64');
  Object.assign(files, strip);
  return new PKPass(files, {
    wwdr: pem('WALLET_WWDR_PEM'),
    signerCert: pem('WALLET_SIGNER_CERT_PEM'),
    signerKey: pem('WALLET_SIGNER_KEY_PEM'),
    signerKeyPassphrase: process.env.WALLET_SIGNER_KEY_PASSPHRASE || undefined,
  }).getAsBuffer();
}

export const pkpassResponse = (bytes, headers = {}) => new Response(bytes, {
  headers: {
    'content-type': 'application/vnd.apple.pkpass',
    'content-disposition': 'attachment; filename=bufferbros-card.pkpass',
    'cache-control': 'no-store',
    ...headers,
  },
});
