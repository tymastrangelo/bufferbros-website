/* Public receipt read (service role, receipt_view RPC from the admin repo migration 0071). Returns null
   for an unknown token or a failed call; the page treats null as "not found".
   Samples: /receipt/sample-1 … sample-5 render fixed made-up receipts (no database) so the layout can
   be checked for every case before any real one goes out. */
import 'server-only';
import { cache } from 'react';
import { sb } from '@/lib/catalog';

export const getReceipt = cache((token) => {
  if (SAMPLES[token]) return SAMPLES[token];
  return /^[a-f0-9]{32}$/.test(token)
    ? sb(`rpc/receipt_view?p_token=${token}`, { fresh: true }).catch((err) => {
        console.error('receipt: lookup failed', err.status ?? 'network'); // status only: the path holds the token
        return null;
      })
    : null;
});

/* Venmo pay link with the amount filled in (opens the app on a phone). */
export const venmoHref = (handle, amount, note = 'Buffer Bros detail') =>
  `https://venmo.com/${encodeURIComponent(handle.replace(/^@/, ''))}?txn=pay&amount=${amount}&note=${encodeURIComponent(note)}`;

/* Made-up receipts, one per case. Names and cars are invented; the pay details are the real ones. */
const base = {
  addons: [], vehicles: [], off: 0, offer_reason: null, methods: [], earlier_since: null, on_plan: false,
  plan_offer: false, card_token: null, pay_zelle: '(239) 293-8511', pay_venmo: 'tymastrangelo', plan_discount_pct: 10,
  loyalty: { status: { referrals: { code: 'SAMPLE1', credit: 20 } } }, sample: true,
};
const SAMPLES = {
  // 1. One-time job, paid at the visit, with something complimentary.
  'sample-1': { ...base, kind: 'job', first_name: 'Dana', date: '2026-12-18', service: 'The Standard Detail', vehicles: ['2022 Toyota Highlander'],
    addons: [{ id: 'pet-hair', name: 'Pet Hair Removal', price: 50 }, { id: 'free-spray-wax', name: 'Spray wax', price: 0, free: true }], price: 299, paid: 299, methods: ['zelle'], job_open: 0, total_due: 0 },
  // 2. One-time job, not paid yet, with a balance from an earlier visit.
  'sample-2': { ...base, kind: 'job', first_name: 'Mark', date: '2026-12-22', service: 'The Standard Detail', vehicles: ['2020 Ford F-150'],
    price: 249, paid: 0, job_open: 249, total_due: 394, earlier_since: '2026-12-08' },
  // 3. First Standard Detail, not paid yet: the plan offer next to pay.
  'sample-3': { ...base, kind: 'job', first_name: 'Erin', date: '2026-12-22', service: 'The Standard Detail', vehicles: ['2023 BMW X5'],
    price: 289, paid: 0, job_open: 289, total_due: 289, plan_offer: true },
  // 4. Plan client: the monthly summary instead of a receipt per visit.
  'sample-4': { ...base, kind: 'summary', first_name: 'Chris', month: '2026-12', cadence: 'weekly', per_visit: 60,
    visits: [{ date: '2026-12-01', status: 'completed' }, { date: '2026-12-08', status: 'completed' }, { date: '2026-12-15', status: 'cancelled' }, { date: '2026-12-22', status: 'completed' }, { date: '2026-12-29', status: 'scheduled' }],
    credit_left: 180, total_due: 0 },
  // 5. Prepaid plan: what the payment covers and the agreement.
  'sample-5': { ...base, kind: 'prepay', first_name: 'Chris', date: '2027-01-02', cadence: 'weekly', visits_covered: 52, per_visit: 60,
    discount_pct: 5, amount: 2964, methods: ['zelle'], starts_on: '2027-01-05', ends_on: '2027-12-28', agreed_on: '2027-01-02', total_due: 0 },
};
