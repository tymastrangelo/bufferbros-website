/* The one price calculation. BookingClient shows it, /api/book recomputes it (never trusts the
   browser's price). Pure: no I/O. `S` is the catalog from lib/catalog.js getCatalog().

   Rules (unchanged from the old BookingClient math):
   - detail price + minutes come from the vehicle size; a plan's first visit is the full detail
     at the plan discount (S.plan.firstVisitDiscountPct, the live offer's pct while one runs).
   - add-ons add their per-size price/minutes when they have `pricing`, else their flat ones.
   - golf-cart add-ons are either/or: the last one picked wins.
   - the welcome code (welcomePct) is one-time only; a plan's first-visit discount never stacks.
   - a standalone service (S.standalone, picked by packageId) is its one flat price and time for any
     vehicle: no add-ons, no plan, the welcome code as on a one-time detail. */

// Add-ons that are either/or: a golf cart is one size or the other, never both (ids start with this).
const EXCLUSIVE_PREFIX = 'golf-cart';
export const exclusive = (id) => String(id).startsWith(EXCLUSIVE_PREFIX);
// Toggle an add-on; picking one of an either/or group drops the others.
export const toggleAddon = (list, id) => (list.includes(id)
  ? list.filter((x) => x !== id)
  : [...(exclusive(id) ? list.filter((x) => !exclusive(x)) : list), id]);
export const oneOfGroup = (list) => list.filter((id, i) => !exclusive(id) || list.findLastIndex(exclusive) === i);

// 0 is a real discount; only a missing/non-numeric value falls back to 10 (a "0" string counts as 0).
export const planPct = (S) => {
  const n = S.plan?.firstVisitDiscountPct;
  return n == null || n === '' || !Number.isFinite(Number(n)) ? 10 : Number(n);
};
export const firstVisitPrice = (S, p) => Math.round(p * (1 - planPct(S) / 100));
/** An add-on's price and minutes for a size. */
export const addonFor = (a, sizeId) => (a.pricing && a.pricing[sizeId]) || a;
/** The standalone service with this id, or null (the detail, or an unknown id). */
export const standaloneFor = (S, id) => (id && (S.standalone || []).find((s) => s.id === id)) || null;

/** → { price, minutes, discount, addons: [{ id, name, price }], unknown: [ids not in the catalog] }.
    An unknown size prices at 0 (the page shows "Quoted on site"); callers that book must check
    `S.sizes` and `unknown` themselves. Unknown add-on ids are skipped, as the page always did.
    A standalone packageId ignores sizeId, addonIds and isPlan. */
export function quote(S, { packageId, sizeId, addonIds = [], isPlan = false, welcomePct = 0 }) {
  const solo = standaloneFor(S, packageId);
  if (solo) {
    const discount = welcomePct ? Math.round((solo.price * welcomePct) / 100) : 0;
    return { price: solo.price - discount, minutes: solo.minutes, discount, addons: [], unknown: [] };
  }
  const detail = sizeId ? S.detail.pricing[sizeId] || {} : {};
  let price = !sizeId ? 0 : isPlan ? firstVisitPrice(S, detail.price || 0) : detail.price || 0;
  let minutes = detail.minutes || 0;
  const addons = [];
  const unknown = [];
  for (const id of oneOfGroup([...new Set(addonIds)])) {
    const a = S.addons.find((x) => x.id === id);
    if (!a) { unknown.push(id); continue; }
    const q = addonFor(a, sizeId);
    price += q.price || 0;
    minutes += q.minutes || 0;
    addons.push({ id: a.id, name: a.name, price: q.price || 0 });
  }
  const discount = welcomePct && !isPlan ? Math.round((price * welcomePct) / 100) : 0;
  return { price: price - discount, minutes, discount, addons, unknown };
}
