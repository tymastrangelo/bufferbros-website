import { POLICY } from '@/lib/policy';
import { getAgreement, validToken } from '@/lib/agree';
import { ok, bad, sbPatch } from '@/lib/server/util';

export const dynamic = 'force-dynamic';

// POST /api/agree { token, version }: stamp the plan cancellation policy on every active plan of the
// customer the agreement link belongs to. The version must be the one the page showed.
export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return bad('Invalid request body'); }
  const { token, version } = body || {};
  if (!validToken(token)) return bad('Unknown link', 404);
  if (version !== POLICY.version) return bad('The policy changed. Reload the page.', 409);
  const a = await getAgreement(token);
  if (!a) return bad('Unknown link', 404);
  const at = new Date().toISOString();
  const res = await sbPatch(`plans?customer_id=eq.${a.customerId}&status=eq.active`, { policy_version: POLICY.version, policy_agreed_at: at });
  if (!res.ok) {
    console.error('agree: save failed', res.status);
    return bad('We could not save that. Text us at (239) 293-8511.', 500);
  }
  return ok({ at });
}
