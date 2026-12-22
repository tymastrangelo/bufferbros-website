/* Gift a detail (Tyler, 2026-12-22). Someone buys a Standard Detail for a friend on /gift, pays on
   /gift/order/<id>, and passes on /gift/<code>: the voucher, which opens the booking page already covered.
   The rules live in the database (admin migration 0075: gift_start, gift_order, gift_voucher, gift_book);
   Tyler turns the page on and sets the discount in the dashboard, Marketing → Gifts. Pure: used on both sides. */
import { nyToday } from './offer.js';

/** The settings rows → what the site shows. `off` is what a buyer saves today (0 once the last day has passed).
    The price charged is worked out again in SQL gift_start(). */
export function giftOffer(settings, now) {
  const get = (k) => settings.find((s) => s.key === k)?.value ?? '';
  const endsOn = get('gift_ends_on');
  const off = endsOn >= nyToday(now) ? Math.max(0, Number(get('gift_discount')) || 0) : 0;
  return { on: get('gift_on') === 'true', off, endsOn };
}

// Where we go (lib/site.js BB.area): a gift for a car anywhere else can't be used.
export const GIFT_ZIPS = ['34145', '34146', '34140', '34114'];
export const goesThere = (zip) => GIFT_ZIPS.includes(String(zip ?? '').trim().slice(0, 5));

export const cleanCode = (c) => {
  const x = String(c ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return /^[A-Z0-9]{10}$/.test(x) ? x : null;
};
export const showCode = (c) => `${c.slice(0, 5)}-${c.slice(5)}`;
export const voucherUrl = (code) => `https://bufferbros.org/gift/${code}`;

/** What a voucher takes off a booking. Only a one-time full detail takes it; extras and a bigger car pay the difference. */
export const giftOff = (gift, { price, isPlan = false, solo = false }) =>
  (gift && gift.state === 'ready' && !isPlan && !solo && price > 0 ? Math.min(Number(gift.worth) || 0, price) : 0);
