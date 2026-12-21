/* Plan agreement (admin migration 0067): a plan client opens bufferbros.org/agree/<card_token>, sees
   their active plan(s) and the plan cancellation policy, and ticks "I agree". The token is the same
   one as their loyalty card (customers.card_token); it is never logged. Service role, server only. */
import 'server-only';
import { sb } from '@/lib/catalog';

export const validToken = (t) => /^[A-Za-z0-9_-]{20,40}$/.test(String(t ?? ''));

const CADENCE = { weekly: 'Weekly', biweekly: 'Every two weeks', monthly: 'Monthly', custom: 'Custom' };

/* { customerId, first, plans: [{ id, label, price, agreedAt, version }] } or null (unknown token,
   no active plan, or the call failed). Before 0067 the policy columns are missing: retried without them. */
export async function getAgreement(token) {
  if (!validToken(token)) return null;
  const base = `customers?card_token=eq.${encodeURIComponent(token)}&select=id,name,plans(id,cadence,per_visit_price,status`;
  const extra = ',policy_version,policy_agreed_at,prepaid_until'; // 0067 + 0068
  let rows;
  try {
    rows = await sb(`${base}${extra})`, { fresh: true });
  } catch (err) {
    if (err.status !== 400) { console.error('agree: lookup failed', err.status ?? 'network'); return null; }
    try { rows = await sb(`${base})`, { fresh: true }); } catch (e) { console.error('agree: lookup failed', e.status ?? 'network'); return null; }
  }
  const c = rows?.[0];
  if (!c) return null;
  const plans = (c.plans ?? []).filter((p) => p.status === 'active').map((p) => ({
    id: p.id,
    label: `${CADENCE[p.cadence] ?? 'Maintenance'} detail`,
    price: Number(p.per_visit_price),
    agreedAt: p.policy_agreed_at ?? null,
    version: p.policy_version ?? null,
    prepaidUntil: p.prepaid_until ?? null,
  }));
  if (!plans.length) return null;
  return { customerId: c.id, first: String(c.name ?? '').trim().split(/\s+/)[0] || null, plans };
}
