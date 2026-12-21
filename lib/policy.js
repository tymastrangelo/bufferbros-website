/* Cancellation policy (Tyler, 2026-12-21). One place for the words the booking form shows, the
   version a booking records when the customer ticks "I agree", and the free-change deadline.
   Change the wording here and bump VERSION: every appointment stores the version it agreed to
   (appointments.policy_version, admin migration 0066). The admin dashboard has the same numbers
   in src/lib/cancel-policy.ts; keep HOURS and FEE_PCT in step. */

export const POLICY = {
  version: '2026-12-21.2', // .2: prepaid plan visits get a use-by date
  hours: 48, // free to move or cancel until this many hours before the start
  feePct: 50, // of the job's price, for a late cancel or a no-show
  // Maintenance plan visits (Tyler, 2026-12-21: "more lax" for plans, but repeat late cancels still cost).
  // Plan visits are paid per visit, so a late cancel needs a fee to mean anything: the first one in any
  // planWindowDays is free, the rest cost feePct of that visit.
  planHours: 24,
  planFreeLate: 1,
  planWindowDays: 90,
  prepaidGraceDays: 30, // prepaid visits are good for the period paid for plus this (admin PREPAID_GRACE_DAYS)
};

/* The window that applies to a booking: plan visits get the shorter one. */
export const policyHours = (isPlan) => (isPlan ? POLICY.planHours : POLICY.hours);

// The short form under the booking summary. Every line states a rule; the full text is /terms section 7.
// A plan booking shows PLAN_POLICY_LINES instead (its first visit already follows the plan rule).
export const POLICY_LINES = [
  `Move or cancel for free up to ${POLICY.hours} hours before your appointment.`,
  `Inside ${POLICY.hours} hours, we'll move you to another day once at no charge.`,
  `Cancelling inside ${POLICY.hours} hours, or the car not being there when we arrive, costs ${POLICY.feePct}% of the job.`,
  'Bad weather or a problem on our end never costs you anything.',
];

export const PLAN_POLICY_LINES = [
  `Skip or move a plan visit for free up to ${POLICY.planHours} hours before.`,
  `Inside ${POLICY.planHours} hours, or the car not being there when we arrive: your first one in any 3 months is free. After that, it costs ${POLICY.feePct}% of the visit.`,
  `Prepaid visits are good for the period you paid for, plus ${POLICY.prepaidGraceDays} days. After that, unused visits expire.`,
  'Bad weather or a problem on our end never costs you anything, and a visit we cancel always carries over.',
];

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const clock = (min) => {
  let h = Math.floor(min / 60);
  const m = min % 60;
  const ap = h >= 12 ? 'PM' : 'AM';
  h %= 12;
  if (h === 0) h = 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
};

/* The last moment a change is free, as Florida wall-clock time: the same time of day, hours/24 days
   earlier ("2026-12-28", 600 -> "Saturday, December 26 at 10:00 AM"). Wall-clock on purpose: it is
   what the customer reads, and the one-hour DST shift twice a year doesn't matter here. */
export function freeUntil(date, startMin, hours = POLICY.hours) {
  const [y, m, d] = String(date).split('-').map(Number);
  if (!y || !m || !d || !Number.isInteger(startMin)) return null;
  const dt = new Date(Date.UTC(y, m - 1, d, 12));
  dt.setUTCDate(dt.getUTCDate() - Math.round(hours / 24));
  return `${DAYS[dt.getUTCDay()]}, ${MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()} at ${clock(startMin)}`;
}

/* Text link that opens their messages app with the ask already written. */
export function moveTextHref(smsHref, when) {
  const body = `Hi, I need to move my Buffer Bros appointment on ${when}.`;
  return `${smsHref}?&body=${encodeURIComponent(body)}`;
}
