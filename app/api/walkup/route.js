import { checkWalkup, startWalkup } from '@/lib/walkup-db';
import { cleanCode } from '@/lib/gift';
import { ok, bad } from '@/lib/server/util';

export const dynamic = 'force-dynamic';

// GET /api/walkup?code=: what a walk-up card takes off, for the booking page. Whether this person qualifies is /api/book's answer.
export async function GET(request) {
  const code = new URL(request.url).searchParams.get('code');
  const w = await checkWalkup(code);
  return w ? ok({ card: { walkup: cleanCode(code), code: w.ref, first_name: w.first_name, credit: w.credit, min_price: w.min_price, state: w.reason ?? 'ready' } }) : bad('Unknown card', 404);
}

// POST /api/walkup { code: the worker's, name }: makes a card. The cookie brings the same phone back to the same card.
export async function POST(request) {
  const b = await request.json().catch(() => null);
  if (!b) return bad('Invalid request body');
  if (b.bb_hp) return ok({ code: null }); // bot trap, as on the booking form
  const name = String(b.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!name) return bad('Add your first name.');
  try {
    const code = await startWalkup(b.code, name);
    if (!code) return bad('This offer isn’t running right now.', 409);
    const res = ok({ code });
    res.headers.append('set-cookie', `bb_walkup=${code}; Path=/o; Max-Age=${180 * 86400}; HttpOnly; Secure; SameSite=Lax`);
    return res;
  } catch (err) {
    console.error('walkup: start failed', err.status ?? 'network');
    return bad('That didn’t go through. Try again, or text us.', 500);
  }
}
