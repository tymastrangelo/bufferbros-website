import { fillOffer } from '@/lib/offer';
import { giftOffer } from '@/lib/gift';
import { buildHours } from '@/lib/hours';
import { getCloudflareContext } from '@opennextjs/cloudflare';

/* ===========================================================
   Services catalog — prices, durations, add-ons.
   Live data comes from Supabase (edited in the admin dashboard's
   Settings page). Marketing copy lives here in COPY. If Supabase
   is unreachable or env vars are missing (e.g. fresh local dev),
   the FALLBACK snapshot below is served so nothing ever breaks.

   Per-visit maintenance-plan prices are backend-only: the site
   never shows them. Plans book a first visit (a full Standard
   Detail at the sign-up discount); the recurring rate is agreed
   in person at that visit.
   =========================================================== */

const COPY = {
  currency: '$',
  sizes: [
    { id: 'sedan',   label: 'Car / Sedan / Coupe',  note: 'Sedans, coupes, small hatchbacks' },
    { id: 'midsize', label: 'Midsize SUV / Truck',  note: '2-row SUVs, midsize trucks' },
    { id: 'large',   label: 'Large SUV / Truck',    note: '3-row SUVs, full-size trucks, vans' },
  ],
  detail: {
    promise: 'Showroom finish, every single time.',
    tagline: 'A complete inside and out detail. No tiers, no upsells to get a clean car. This is the whole thing.',
    includes: [
      'Full interior vacuum, seats, carpets and mats',
      'Hand wash with a double foam bath',
      'Layer of protective spray wax',
      'Wheels, tires and tire shine',
      'All interior surfaces wiped down',
      'Interior and exterior glass',
      'Door jambs cleaned',
    ],
  },
  maintenance: {
    monthly:  { name: 'Monthly',   cadence: 'Every month',     note: 'Keep it consistently clean' },
    biweekly: { name: 'Bi-Weekly', cadence: 'Every two weeks', note: 'Most popular', popular: true },
    weekly:   { name: 'Weekly',    cadence: 'Every week',      note: 'Lowest price per visit' },
  },
  /* Boat services are priced per foot of hull. Rates live in Supabase under
     service_id 'boat-detail'; every job is still quoted personally. */
  boat: [
    { id: 'wash-ft',        name: 'Wash' },
    { id: 'interior-ft',    name: 'Interior detail' },
    { id: 'wax-ft',         name: 'Wax' },
    { id: 'sealant-ft',     name: 'Sealant' },
    { id: 'oxidation-ft',   name: 'Oxidation removal' },
    { id: 'ceramic-ft',     name: 'Ceramic coating' },
    { id: 'maintenance-ft', name: 'Maintenance wash' },
  ],
};

const FALLBACK = {
  currency: COPY.currency,
  sizes: COPY.sizes,
  detail: {
    id: 'standard',
    name: 'The Standard Detail',
    ...COPY.detail,
    pricing: {
      sedan:   { price: 229, minutes: 120 },
      midsize: { price: 249, minutes: 150 },
      large:   { price: 289, minutes: 180 },
    },
  },
  maintenance: ['monthly', 'biweekly', 'weekly'].map((id) => ({ id, ...COPY.maintenance[id] })),
  plan: { firstVisitDiscountPct: 10 },
  offer: null, // the seasonal offer is live data only
  hours: null, // opening hours are live data only (Google listing, settings.google_hours); callers fall back to BB.hours
  google: { rating: '4.9', count: 17 }, // the Google profile's rating; live from the dashboard's settings
  boat: [
    { id: 'wash-ft',        name: 'Wash',              perFt: 10 },
    { id: 'interior-ft',    name: 'Interior detail',   perFt: 8 },
    { id: 'wax-ft',         name: 'Wax',               perFt: 5 },
    { id: 'sealant-ft',     name: 'Sealant',           perFt: 25 },
    { id: 'oxidation-ft',   name: 'Oxidation removal', perFt: 20 },
    { id: 'ceramic-ft',     name: 'Ceramic coating',   perFt: 100 },
    { id: 'maintenance-ft', name: 'Maintenance wash',  perFt: 6 },
  ],
  addons: [
    { id: 'clay-bar',   name: 'Clay Bar + Hand Wax',   price: 100, minutes: 60, note: 'Deep paint decontamination plus hand wax',
      pricing: { sedan: { price: 100, minutes: 60 }, midsize: { price: 125, minutes: 75 }, large: { price: 150, minutes: 90 } } },
    { id: 'pet-hair',   name: 'Pet Hair Removal',      price: 50, minutes: 30, note: 'Heavy shedding cases may be quoted up' },
    { id: 'engine-bay', name: 'Engine Bay Cleaning',   price: 45, minutes: 30, note: 'Degreased and dressed' },
    { id: 'headlights', name: 'Headlight Restoration', price: 99, minutes: 45, note: "Per pair. Clears yellowed, foggy lenses. Cracked lenses or haze inside the lens can't be fixed by sanding and get quoted first." },
    { id: 'odor',       name: 'Odor / Ozone Treatment', price: 65, minutes: 45, note: 'Heavy smoke may be quoted up' },
  ],
  // Booked on their own, without a detail: one flat price and time for any vehicle.
  standalone: [
    { id: 'headlight-restoration', name: 'Headlight Restoration', price: 149, minutes: 60,
      note: "Per pair, about an hour. Sands and polishes yellowed, foggy lenses back to clear and seals them. Cracked lenses or haze inside the lens can't be fixed by sanding and get quoted first." },
  ],
};

/* GET from Supabase, shared by every component in one render. Pages are force-dynamic (app/layout.js),
   so they read fresh anyway; the 60 s cache only applies where a route allows caching. `fresh` makes
   it explicit for API routes that act on the answer. */
export async function sb(path, { fresh = false } = {}) {
  const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, {
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
    },
    ...(fresh ? { cache: 'no-store' } : { next: { revalidate: 60 } }),
  });
  if (!res.ok) throw Object.assign(new Error(`${path} ${res.status}`), { status: res.status }); // callers log the status, never the path
  return res.json();
}

const setting = (settings, key, fallback) => {
  const row = settings.find((s) => s.key === key);
  const n = row ? Number(row.value) : NaN;
  return Number.isFinite(n) ? n : fallback;
};

/* The live seasonal offer (made in the dashboard, Marketing → Offers; SQL live_offer()), filled for
   the site by lib/offer.js, or null: no offer, no Supabase env, or the call failed. Never throws.
   live_offer() is stable SQL, so PostgREST serves it on GET (shared within a render like the rest). */
export async function getLiveOffer({ fresh = false } = {}) {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  try {
    // Dev only: OFFER_OVERRIDE='none' or one live_offer() row as JSON tries an offer without touching the data.
    const override = process.env.NODE_ENV !== 'production' && process.env.OFFER_OVERRIDE;
    const [rows, settings] = await Promise.all([
      override ? (override === 'none' ? [] : [JSON.parse(override)]) : sb('rpc/live_offer', { fresh }),
      sb('settings?select=key,value', { fresh }),
    ]);
    return fillOffer(rows[0], setting(settings, 'plan_initial_discount_pct', 10));
  } catch (err) {
    console.error('offer: none shown —', err.message);
    return null;
  }
}


/* ponytail: per-isolate memo, 60 s ceiling (10 min hard max), stale-while-revalidate. A dashboard edit can take up to a minute
   to show (more across colos, each isolate has its own copy). Best effort: isolates are short-lived, and
   a snapshot fallback is never kept. Per-request things (availability, booking API) must not use this. */
export function memo(fn, { keep = () => true, ttl = 60_000, maxAge = 600_000 } = {}) {
  let val, at = 0, inflight = null;
  const refresh = () => (inflight ||= fn().then((r) => { if (keep(r)) { val = r; at = Date.now(); } return r; })
    .finally(() => { inflight = null; }));
  return async () => {
    // hard ceiling: past maxAge a failed refresh is never papered over with the old value (loaders return the snapshot on failure)
    if (val === undefined || Date.now() - at >= maxAge) return refresh();
    if (Date.now() - at >= ttl) {
      const p = refresh().catch(() => {});
      try { getCloudflareContext().ctx.waitUntil(p); } catch {} // outside Workers (build, dev) the refresh just runs on its own
    }
    return val;
  };
}

export const getCatalog = memo(() => loadCatalog(), { keep: (c) => !c.fallback });

/* Unmemoized, fresh reads: anything that charges a price or applies an offer (api/book) uses this, never getCatalog. */
export const getCatalogFresh = () => loadCatalog({ fresh: true });

async function loadCatalog({ fresh = false } = {}) {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return { ...FALLBACK, fallback: true };
  try {
    const [services, pricing, settings, offer] = await Promise.all([
      sb('services?select=*&active=eq.true&order=sort', { fresh }),
      sb('service_pricing?select=*', { fresh }),
      sb('settings?select=key,value', { fresh }),
      getLiveOffer({ fresh }),
    ]);

    const rowsFor = (id) => pricing.filter((p) => p.service_id === id);
    const sizePricing = (rows) => Object.fromEntries(
      rows.filter((r) => r.size_id !== '*').map((r) => [r.size_id, { price: +r.price, minutes: r.minutes }]));

    const std = services.find((s) => s.id === 'standard');
    const detail = {
      id: 'standard',
      name: (std && std.name) || 'The Standard Detail',
      ...COPY.detail,
      pricing: sizePricing(rowsFor('standard')),
    };

    const maintenance = ['monthly', 'biweekly', 'weekly'].map((id) => ({ id, ...COPY.maintenance[id] }));
    // While an offer runs, its plan discount (or the base) is the one number every page shows and books.
    const plan = { firstVisitDiscountPct: offer ? offer.pct : setting(settings, 'plan_initial_discount_pct', 10) };
    // Never typed by hand on the site: one decimal, exactly as Google shows it.
    const google = { rating: setting(settings, 'google_rating', 4.9).toFixed(1), count: setting(settings, 'google_review_count', 17) };

    // Opening hours copied from the Google listing by the dashboard's nightly sync: { summary, spec, days } or null. Read as text, not a number.
    const hours = buildHours(settings.find((s) => s.key === 'google_hours')?.value);

    const addons = services.filter((s) => s.kind === 'addon').map((s) => {
      const rows = rowsFor(s.id);
      const flat = rows.find((r) => r.size_id === '*') || rows.find((r) => r.size_id === 'sedan') || rows[0] || { price: 0, minutes: 0 };
      const perSize = rows.some((r) => r.size_id !== '*');
      return {
        id: s.id, name: s.name, note: s.note || '',
        price: +flat.price, minutes: flat.minutes,
        ...(perSize ? { pricing: sizePricing(rows) } : {}),
      };
    });

    // Booked on their own (kind 'standalone'): the '*' row's one price and time for any vehicle; a service without one is left out.
    const standalone = services.filter((s) => s.kind === 'standalone').map((s) => {
      const flat = rowsFor(s.id).find((r) => r.size_id === '*');
      return flat && { id: s.id, name: s.name, note: s.note || '', price: +flat.price, minutes: flat.minutes };
    }).filter(Boolean);

    const boatRows = rowsFor('boat-detail');
    const boat = COPY.boat
      .map((b) => {
        const row = boatRows.find((r) => r.size_id === b.id);
        return row ? { ...b, perFt: +row.price } : null;
      })
      .filter(Boolean);

    // The loyalty program's switch (admin settings.loyalty_on); referred friends skip WELCOME5 only while it is on (lib/offer.js welcomeFor).
    const loyaltyOn = settings.find((s) => s.key === 'loyalty_on')?.value === 'true';

    return { currency: COPY.currency, sizes: COPY.sizes, detail, maintenance, plan, google, addons, standalone, boat, offer, hours, loyaltyOn, gift: giftOffer(settings) };
  } catch (err) {
    console.error('catalog: falling back to snapshot —', err.message);
    return { ...FALLBACK, fallback: true }; // callers that price from it say so (api/book)
  }
}
