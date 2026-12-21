import { checkReferral } from '@/lib/loyalty';
import { ok, bad } from '@/lib/server/util';

export const dynamic = 'force-dynamic';

// GET /api/referral?code=ABC1234 — who sent them and what comes off, for the booking page. The same
// facts /r/CODE shows; whether this person qualifies is only answered by /api/book.
export async function GET(request) {
  const r = await checkReferral(new URL(request.url).searchParams.get('code'));
  return r ? ok({ referral: { first_name: r.first_name, credit: r.credit, min_price: r.min_price, owner: !!r.owner } }) : bad('Unknown code', 404);
}
