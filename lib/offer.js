/* Offers on the site.

   1. The live seasonal offer. Tyler creates and edits it in the admin dashboard (Marketing →
      Offers, table `offers`); getCatalog() reads SQL live_offer() and fills it with fillOffer()
      below, and pages pass the plain result down as `S.offer`. Nothing about an offer is written
      here. These rules are pure, used on the server and in the browser (lib/offer.check.mjs).
   2. The 5% welcome code (browser side). One code for everyone who joins the email list; the
      dashboard sees who claimed it (email_signups) and who redeemed it (booking notes +
      redeemed_at). Booking applies it automatically once claimed here, unless the live offer
      pauses it. */
export const OFFER = { pct: 5, code: 'WELCOME5' };

/** Today in Florida as YYYY-MM-DD (so string order is date order). */
export const nyToday = (now = new Date()) => now.toLocaleDateString('en-CA', { timeZone: 'America/New_York' });

/** True through the offer's last day in Florida time, inclusive. The browser re-checks this, so a
    page rendered before midnight still drops the offer on time. */
export const offerOn = (offer, now) => !!offer && nyToday(now) <= offer.endsOn;

/** The 5% welcome code works unless a live offer pauses it (so the two never stack). */
export const welcomeOn = (offer, now) => !(offerOn(offer, now) && offer.pausesWelcome);

/** The referral code a booking's attribution carries, read the way the database credits it
    (admin trigger appointments_referral_attribution: last.ref, else first.ref), or null. */
export const referralCode = (a) => {
  const r = a?.last?.ref ?? a?.first?.ref;
  return typeof r === 'string' && r.trim() ? r.trim().toUpperCase() : null;
};

/** The 5% welcome code for this visitor. Referred friends get the $20 referral credit instead of the
    5%, never both: off while loyalty is on and the booking carries a referral code. `S` is the catalog
    (`offer`, `loyaltyOn`); /api/book applies the same rule and is the authority. */
export const welcomeFor = (S, attribution, now) =>
  welcomeOn(S.offer, now) && !(S.loyaltyOn && referralCode(attribution));

/** What a referral takes off this booking. `ref` is the referral_check answer (admin migration 0072:
    credit, min_price, ok), or null. Only a one-time full detail at or above the floor takes it, as the
    database applies it at completion (loyalty_job_offer). The page and /api/book both use this. */
export const referralOff = (ref, { price, isPlan = false, solo = false }) =>
  (ref && ref.ok !== false && !isPlan && !solo && price > 0 && price >= Number(ref.min_price || 0)
    ? Math.min(Number(ref.credit) || 0, price) : 0);

/** "2026-12-31" → "Dec 31" (what {ends} becomes, same as the dashboard). */
export const fmtEnds = (ymd) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' }).format(new Date(`${ymd}T12:00:00Z`));

/** A live_offer() row → what the site shows, every {pct} and {ends} filled. `pct` is the plan
    first-detail discount while it runs (the row's, else the base setting). Null when there is no
    row or it has ended. Internal fields (name, push_brief) never leave the server. */
export function fillOffer(row, basePct, now) {
  if (!row || !row.ends_on || !offerOn({ endsOn: row.ends_on }, now)) return null;
  const pct = row.plan_discount_pct != null && row.plan_discount_pct !== '' ? Number(row.plan_discount_pct) : basePct;
  const ends = fmtEnds(row.ends_on);
  const fill = (s) => String(s || '').replaceAll('{pct}', String(Math.round(pct))).replaceAll('{ends}', ends).trim();
  const headline = fill(row.headline);
  return {
    id: row.id,
    endsOn: row.ends_on,
    ends,
    pct,
    headline,
    // computers: the headline as a sentence, then strip_text; phones: strip_text_short, else the headline
    stripLead: /[.!?]$/.test(headline) ? headline : `${headline}.`,
    stripText: fill(row.strip_text),
    stripShort: fill(row.strip_text_short) || headline,
    href: row.link_href || '/packages#plans',
    plansNote: fill(row.plans_note) || null,
    popup: row.popup_on ? { body: fill(row.popup_body), button: fill(row.popup_button) } : null,
    snow: !!row.snow,
    pausesWelcome: !!row.pauses_welcome,
  };
}

const SEEN = 'bb_offer_seen';
const CLAIM = 'bb_offer';

const read = (k) => {
  try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; }
};
const write = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ }
};

export const getClaim = () => read(CLAIM);
export const setClaim = (email) => {
  write(CLAIM, { code: OFFER.code, pct: OFFER.pct, email, at: Date.now() });
  window.dispatchEvent(new Event('bb:offer-claimed'));
};
export const clearClaim = () => {
  try { localStorage.removeItem(CLAIM); } catch { /* ignore */ }
};
/** Auto-popup: a seasonal offer once per visitor (keyed by its id, so each new offer shows once,
    even to people who saw the welcome one); the welcome one at most once every 14 days, and never
    after claiming. */
export const shouldAutoOpen = (offerId = null) => {
  if (offerId) return !read(`${SEEN}_${offerId}`);
  if (getClaim()) return false;
  const seen = read(SEEN);
  return !seen || Date.now() - seen > 14 * 864e5;
};
export const markSeen = (offerId = null) => write(offerId ? `${SEEN}_${offerId}` : SEEN, Date.now());
export const openOffer = () => window.dispatchEvent(new Event('bb:offer-open'));
