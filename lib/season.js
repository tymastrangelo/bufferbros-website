/* The seasonal offer layer (strip above the nav, the popup, the hero line, snowfall).
   One switch: it all turns itself off after ENDS, no deploy needed. The discount itself
   is the live plan first-visit discount from the dashboard (catalog.plan.firstVisitDiscountPct),
   so the number shown here always matches the price at booking.
   Holiday 2026: start a maintenance plan by Dec 31, first detail 20% off. */
export const SEASON = {
  ends: '2026-12-31',
  endsLabel: 'Dec 31',
  headline: 'Ring in the new year with a clean car',
  /* 'snow' = light snowfall over the hero photo; 'still' = no moving snow. */
  winter: 'snow',
};

/** True through the end date, in Florida time (so it doesn't end early for anyone). */
export const seasonOn = (now = new Date()) =>
  now.toLocaleDateString('en-CA', { timeZone: 'America/New_York' }) <= SEASON.ends;
