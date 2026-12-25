import { getCatalogFresh } from '@/lib/catalog';
import { OFFER, referralCode, referralOff, welcomeFor } from '@/lib/offer';
import { checkReferral } from '@/lib/loyalty';
import { quote, standaloneFor } from '@/lib/quote';
import { cleanCode, giftOff, showCode } from '@/lib/gift';
import { getVoucher, giftRpc } from '@/lib/gift-db';
import { checkWalkup, bookWalkup } from '@/lib/walkup-db';
import { POLICY, freeUntil, policyHours } from '@/lib/policy';
import { ok, bad, isValidDate, fmtWhen, sbRpc, sbPatch, sendEmail, escapeHtml, cleanAttribution } from '@/lib/server/util';

export const dynamic = 'force-dynamic';

const MAX_MIN = 720; // longest duration a browser-supplied value can book (12 h)

// Lowercased, trimmed email, or null when it is not a plausible address.
const cleanEmail = (v) => {
  const e = String(v ?? '').trim().toLowerCase();
  return e.length <= 200 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) ? e : null;
};

const sbHeaders = () => ({
  apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
  'content-type': 'application/json',
});

/* Claim an email's signup: one conditional PATCH that only matches while redeemed_at is null, so it
   either wins (true), finds nothing (false) or fails ('error'). Logs the status only (paths hold the email). */
async function claimSignup(email, at) {
  try {
    const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/email_signups?email=eq.${encodeURIComponent(email)}&redeemed_at=is.null`, {
      method: 'PATCH',
      headers: { ...sbHeaders(), Prefer: 'return=representation' },
      body: JSON.stringify({ redeemed_at: at }),
      cache: 'no-store',
    });
    if (!res.ok) { console.error('book: offer claim', res.status); return 'error'; }
    const rows = await res.json();
    return Array.isArray(rows) && rows.length > 0;
  } catch {
    console.error('book: offer claim', 'network');
    return 'error';
  }
}

// Give a claim back when the booking did not happen (only the row we claimed, matched by its timestamp).
async function releaseClaim(claimed) {
  if (!claimed) return;
  try {
    const res = await sbPatch(`email_signups?email=eq.${encodeURIComponent(claimed.email)}&redeemed_at=eq.${encodeURIComponent(claimed.at)}`, { redeemed_at: null });
    if (!res.ok) console.error('book: offer release', res.status);
  } catch {
    console.error('book: offer release', 'network');
  }
}

// Why a referral code gives nothing (referral_check reasons), for the staff note.
const REF_NO = {
  own: 'same phone, email or address as whoever sent them',
  existing: 'already a customer',
  used: 'they already have a booking with a referral on it',
};

// POST /api/book — create a booking. Supabase (rpc/book_appointment) re-validates the
// slot under an advisory lock, so double-booking is impossible even if the admin
// dashboard books the same slot at the same moment.
export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return bad('Invalid request body'); }

  const {
    name, email, phone, address,
    packageId, sizeId, freq,
    addons = [], date, startMin, durationMin, notes = '', agreedTerms, agreedPolicy, attribution, offerCode, giftCode, walkupCode,
    bb_hp,
  } = body || {};

  // Bot trap. `bb_hp` is a hidden field no person fills: answer like a success, do nothing, leave a trace.
  // (The too-fast check lives in the client, which waits out the first 3 seconds; a server-side
  // age check wrongly rejected fast returning customers.)
  if (bb_hp) {
    console.warn('book: honeypot', {
      date, startMin,
      nameLen: String(name ?? '').length, phoneLen: String(phone ?? '').length, emailLen: String(email ?? '').length,
    });
    return ok({ id: null, when: isValidDate(date) && Number.isInteger(startMin) ? fmtWhen(date, startMin) : '', emailResults: {} });
  }

  if (!name || !email || !phone || !address) return bad('Missing contact details');
  if (!packageId) return bad('Missing package or vehicle size');
  if (!isValidDate(date)) return bad('Invalid date');
  if (!Number.isInteger(startMin) || !Number.isInteger(durationMin) || durationMin <= 0) return bad('Invalid time');
  if (!agreedTerms) return bad('You must agree to the terms and conditions');
  // The cancellation policy box (lib/policy.js). An older open tab sends no version: it never showed the box.
  if (agreedPolicy !== POLICY.version) return bad('You must agree to the cancellation policy');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return bad('Invalid email address');

  // --- price, add-ons and duration are ours, never the browser's (lib/quote.js, same math the page shows) ---
  const S = await getCatalogFresh();
  // A standalone service (S.standalone) is one price for any vehicle: no plan, no add-ons, and the
  // size is recorded when given but never required. The detail still needs its size.
  const solo = standaloneFor(S, packageId);
  if (!solo && packageId !== S.detail.id) return bad('Unknown package');
  if (!solo && !sizeId) return bad('Missing package or vehicle size');
  const size = sizeId ? S.sizes.find((z) => z.id === sizeId) : null;
  if (sizeId && !size) return bad('Unknown vehicle size');
  const wantsPlan = !solo && freq && freq !== 'onetime';
  const plan = wantsPlan ? S.maintenance.find((m) => m.id === freq) : null;
  if (wantsPlan && !plan) return bad('Unknown plan');
  const addonIds = Array.isArray(addons) ? addons.map((a) => a && a.id) : [];
  if (addonIds.some((id) => typeof id !== 'string')) return bad('Unknown add-on');

  // A gifted detail (admin migration 0075): the voucher is the booking's one offer, so no referral and no WELCOME5 with it.
  const gift = giftCode ? await getVoucher(giftCode) : null;
  if (giftCode && gift?.state !== 'ready') return bad('This gift was already booked or used', 409);
  if (gift && (plan || solo)) return bad('A gift is for a one-time detail');
  let attr = cleanAttribution(attribution); // what the appointment stores; the referral trigger reads its ref
  if (gift) { delete attr?.first?.ref; delete attr?.last?.ref; }
  // A walk-up card (admin migration 0081): its own amount instead of the $20, and whoever showed it gets the referral, so the
  // booking carries their code. No longer good for any reason = the usual referral rules, as if there were no card.
  const card = !gift && walkupCode && !solo ? await checkWalkup(walkupCode, { email, phone, address }) : null;
  if (card?.ok && card.ref) attr = { ...attr, last: { ...attr?.last, ref: card.ref } };
  // WELCOME5 only while the code works (a live offer can pause it), the booking is not a referred friend's
  // (referred friends get the $20 referral credit instead of the 5%, never both: lib/offer.js welcomeFor) AND an
  // unredeemed signup exists for the booking email, and only that email (one row per email; its code may be a
  // seasonal OFFER-…, they were still told the welcome offer applies). The grant is a conditional PATCH that
  // claims the row first, so two bookings can never both get it. Any error = full price, the booking still goes through.
  let welcome = false;
  let offerInvalid = false; // the claim is definitely gone (no row, or already redeemed): the page should forget it
  let claimed = null; // { email, at } when this request holds the claim
  if (offerCode === OFFER.code && !plan && !gift && !card?.ok && welcomeFor(S, attr)) {
    const e = cleanEmail(email);
    const at = new Date().toISOString();
    const res = e ? await claimSignup(e, at) : false;
    if (res === true) { welcome = true; claimed = { email: e, at }; }
    offerInvalid = res === false;
  }
  const q = quote(S, { packageId, sizeId, addonIds, isPlan: !!plan, welcomePct: welcome ? OFFER.pct : 0 });
  if (q.unknown.length) { await releaseClaim(claimed); return bad('Unknown add-on'); }
  const price = q.price;
  // A friend's referral link: shown and quoted here, taken off by the database when the job is completed
  // (loyalty_job_offer), so the saved price stays the full one and the crew's pay stays whole.
  const code = S.loyaltyOn ? referralCode(attr) : null;
  const ref = card?.ok ? card : code ? await checkReferral(code, { email, phone, address }) : null;
  const refOff = referralOff(ref, { price, isPlan: !!plan, solo: !!solo });
  const refFrom = ref?.first_name || 'a friend';
  const gOff = giftOff(gift, { price, isPlan: !!plan, solo: !!solo });
  // the server's own minutes; the browser's only if the server has none, capped at 12 hours
  const duration = q.minutes > 0 ? q.minutes : Math.min(durationMin, MAX_MIN);
  const packageName = solo ? solo.name : S.detail.name + (plan ? ` (${plan.name} plan)` : '');
  const sizeText = size ? ` (${escapeHtml(size.label)})` : '';
  const staffNotes = [
    notes,
    welcome && 'Welcome offer WELCOME5 (5% off, price already reduced)',
    refOff > 0 && card?.ok && `Offer card from ${refFrom}: $${refOff} off, so they pay $${price - refOff}. It comes off by itself when the job is completed.`,
    refOff > 0 && !card?.ok && `Referred by ${refFrom} (code ${code}): $${refOff} off, so they pay $${price - refOff}. It comes off by itself when the job is completed.`,
    ref && ref.ok === false && `Used ${refFrom}'s referral link (code ${code}), no credit: ${REF_NO[ref.reason] || 'not a new customer'}.`,
    gift && `Gift from ${gift.from} (voucher ${showCode(gift.code)}): covers $${gOff}, ${price > gOff ? `so they pay $${price - gOff}` : 'nothing to collect'}. It comes off by itself when the job is completed.`,
    S.fallback && 'Priced from the backup price list. Check the price.',
  ].filter(Boolean).join('\n');

  let row;
  try {
    const res = await sbRpc('book_appointment', {
      p_date: date,
      p_start_min: startMin,
      p_duration_min: duration,
      p_name: name,
      p_email: email,
      p_phone: phone,
      p_address: address,
      p_size_id: size ? size.id : null,
      p_size_label: size ? size.label : null,
      p_service_name: packageName,
      p_addons: q.addons,
      p_price: price,
      p_notes: staffNotes,
    });

    if (!res.ok) {
      let message = '';
      try { message = (await res.json()).message || ''; } catch { /* non-JSON error body */ }
      if (message === 'slot_taken') {
        await releaseClaim(claimed);
        return bad('Sorry, that time was just taken. Please pick another slot.', 409);
      }
      throw Object.assign(new Error('rpc'), { status: res.status });
    }

    const inserted = await res.json();
    row = Array.isArray(inserted) ? inserted[0] : inserted;
  } catch (err) {
    console.error('book: rpc failed', err.status ?? 'network'); // status only: the request holds the customer's details
    await releaseClaim(claimed); // the booking did not happen: do not burn their offer
    return bad('We could not complete the booking. Please call (239) 293-8511.', 500);
  }

  // --- where they came from, and the policy they agreed to (best effort; never blocks the booking) ---
  // Two separate writes, so a missing policy column (admin migration 0066 not yet applied) never costs the attribution.
  // Saving a good referral code also links the booking to a client (admin migration 0074), which is what makes the
  // credit come off at completion: so it gets a second try, and Tyler's email says so if both fail.
  let attrSaved = !attr;
  for (let i = 0; attr && row?.id && !attrSaved && i < 2; i++) {
    const res = await sbPatch(`appointments?id=eq.${row.id}`, { attribution: attr }).catch(() => null);
    attrSaved = !!res?.ok;
    if (!attrSaved) console.error('book: attribution', res?.status ?? 'network');
  }
  if (row?.id) {
    const res = await sbPatch(`appointments?id=eq.${row.id}`, { policy_version: POLICY.version, policy_agreed_at: new Date().toISOString() });
    if (!res.ok) console.error('book: policy', res.status);
  }
  // Ties the voucher to this job and the job to a client; with a second try, and Tyler's email says so if both fail.
  let giftSaved = !gift;
  for (let i = 0; gift && row?.id && !giftSaved && i < 2; i++) {
    giftSaved = await giftRpc('gift_book', { p_code: gift.code, p_appointment_id: row.id }).catch((err) => { console.error('book: gift', err.status ?? 'network'); return false; }) === true;
  }
  let cardSaved = !card?.ok;
  for (let i = 0; card?.ok && row?.id && !cardSaved && i < 2; i++) {
    cardSaved = await bookWalkup(walkupCode, row.id).catch((err) => { console.error('book: walkup', err.status ?? 'network'); return false; }) === true;
  }
  const source = describeSource(attr);
  // welcome offer: tie the claimed signup to this booking
  if (claimed && row?.id) {
    const res = await sbPatch(`email_signups?email=eq.${encodeURIComponent(claimed.email)}`, { appointment_id: row.id });
    if (!res.ok) console.error('book: offer attach', res.status);
  }

  // --- emails (best effort; booking is saved regardless) ---
  const when = fmtWhen(date, startMin);
  const addonList = q.addons.map((a) => a.name).join(', ') || 'None';
  const ownerEmail = process.env.OWNER_EMAIL;

  const ownerHtml = `
    <h2>New booking</h2>
    <p><strong>${escapeHtml(packageName)}</strong>${sizeText}</p>
    <p><strong>When:</strong> ${escapeHtml(when)} (about ${duration} min)</p>
    <p><strong>Name:</strong> ${escapeHtml(name)}<br>
       <strong>Phone:</strong> ${escapeHtml(phone)}<br>
       <strong>Email:</strong> ${escapeHtml(email)}<br>
       <strong>Address:</strong> ${escapeHtml(address)}</p>
    ${solo ? '' : `<p><strong>Add-ons:</strong> ${escapeHtml(addonList)}</p>`}
    <p><strong>Est. price:</strong> $${price}</p>
    ${card?.ok && refOff > 0 ? `<p><strong>Offer card:</strong> $${refOff} off, from ${escapeHtml(refFrom)}. They pay $${price - refOff}. ${cardSaved ? 'It comes off by itself when the job is completed.' : 'The card could NOT be tied to this job. Put it on in Marketing, Walk-ups before you complete it.'}</p>` : refOff > 0 ? `<p><strong>Referral:</strong> $${refOff} off from ${escapeHtml(refFrom)} (code ${escapeHtml(code)}). They pay $${price - refOff}. ${attrSaved ? 'It comes off by itself when the job is completed.' : 'The code could not be saved, so link the booking to a customer and set who referred them before you complete it.'}</p>` : ''}
    ${gift ? `<p><strong>Gift:</strong> from ${escapeHtml(gift.from)}, voucher ${showCode(gift.code)}, covers $${gOff}. They pay $${price - gOff}. ${giftSaved ? 'It comes off by itself when the job is completed.' : 'The voucher could NOT be tied to this job, maybe because it was used for another booking a moment ago. Check Marketing, Gifts before you go.'}</p>` : ''}
    <p><strong>Notes:</strong> ${escapeHtml(notes) || '-'}</p>
    <p><strong>Found us:</strong> ${escapeHtml(source)}</p>
    ${welcome ? '<p><strong>Welcome offer:</strong> WELCOME5, 5% off (already in the price)</p>' : ''}`;

  const customerHtml = `
    <h2>Your Buffer Bros appointment is booked</h2>
    <p>Thanks ${escapeHtml(name.split(' ')[0])}! Here are your details:</p>
    <p><strong>${escapeHtml(packageName)}</strong>${sizeText}<br>
       <strong>When:</strong> ${escapeHtml(when)}<br>
       <strong>Where:</strong> ${escapeHtml(address)}</p>
    <p>${solo ? '' : `Add-ons: ${escapeHtml(addonList)}<br>`}Estimated total: $${price - refOff - gOff}${gOff > 0 ? ` ($${price} minus the $${gOff} gift from ${escapeHtml(gift.from)})` : refOff > 0 ? (card?.ok ? ` ($${price} minus your $${refOff} first detail offer)` : ` ($${price} minus the $${refOff} referral credit from ${escapeHtml(refFrom)})`) : ''}</p>
    <p>The time given may be an arrival window. Final pricing is confirmed on site and may change if the vehicle needs more work than its package covers. Need to change anything? Call or text us at (239) 293-8511.</p>
    <p>You can move or cancel for free until ${escapeHtml(freeUntil(date, startMin, policyHours(!!plan)) || `${policyHours(!!plan)} hours before`)}. ${plan
      ? `After that, your first late cancel or no-show in any 3 months is free, and the next ones cost ${POLICY.feePct}% of the visit.`
      : `After that we'll move you to another day once at no charge, and a cancel or no-show costs ${POLICY.feePct}% of the job.`} Bad weather or a problem on our end never costs you anything.</p>
    <p>See you soon,<br>Buffer Bros</p>`;

  const emailResults = {};
  if (ownerEmail) emailResults.owner = await sendEmail({ to: ownerEmail, subject: `New booking: ${name} on ${when}`, html: ownerHtml, replyTo: email });
  emailResults.customer = await sendEmail({ to: email, subject: 'Your Buffer Bros appointment is confirmed', html: customerHtml });

  return ok({ id: row.id, when, emailResults, price, welcomeApplied: welcome, offerInvalid, giftOff: gOff, referralOff: refOff, walkupOff: !!card?.ok && refOff > 0, referralRefused: ref?.ok === false });
}

/* "Google Ads (summer-promo)", "Instagram", "Referral code JANET", "They said: A friend". */
function describeSource(a) {
  if (!a) return 'Unknown';
  const t = a.last || a.first || {};
  const parts = [];
  if (t.gclid || t.gbraid || t.wbraid) parts.push('Google Ads');
  else if (t.fbclid) parts.push('Facebook / Instagram ad');
  else if (t.utm_source) parts.push(t.utm_source);
  else if (t.referrer) parts.push(t.referrer.replace(/^https?:\/\//, '').split('/')[0]);
  if (t.utm_campaign) parts.push(`(${t.utm_campaign})`);
  if (t.ref) parts.push(`referral code ${t.ref}`);
  if (a.heard) parts.push(`· they said: ${a.heard}`);
  return parts.join(' ') || 'Direct visit';
}
