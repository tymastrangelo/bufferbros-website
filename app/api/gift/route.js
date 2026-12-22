import { getVoucher, giftRpc } from '@/lib/gift-db';
import { goesThere } from '@/lib/gift';
import { getCatalogFresh } from '@/lib/catalog';
import { ok, bad } from '@/lib/server/util';

export const dynamic = 'force-dynamic';

// GET /api/gift?code=: what a voucher covers, for the booking page. The same facts /gift/<code> shows.
export async function GET(request) {
  const g = await getVoucher(new URL(request.url).searchParams.get('code'));
  return g ? ok({ gift: { code: g.code, from: g.from, size_id: g.size_id, worth: g.worth, state: g.state } }) : bad('Unknown gift', 404);
}

const text = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

// POST /api/gift: start an order. Nothing is charged here and no voucher exists until it is paid.
export async function POST(request) {
  const b = await request.json().catch(() => null);
  if (!b) return bad('Invalid request body');
  if (b.bb_hp) return ok({ id: null }); // bot trap, as on the booking form
  const [from, to, email, phone, note] = [text(b.from, 60), text(b.to, 60), text(b.email, 200), text(b.phone, 30), text(b.note, 200)];
  if (!from || !to || !email || !phone) return bad('Add both names, your email and your number.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return bad('Check your email address.');
  if (phone.replace(/\D/g, '').length < 10) return bad('Check your number.');
  if (!goesThere(b.zip)) return bad('We don’t go to that ZIP yet.');
  const S = await getCatalogFresh();
  const size = S.sizes.find((s) => s.id === b.sizeId);
  if (!size) return bad('Pick a size.');
  try {
    const id = await giftRpc('gift_start', { p_size_id: size.id, p_size_label: size.label, p_from: from, p_email: email, p_phone: phone, p_to: to, p_note: note || null });
    return id ? ok({ id }) : bad('Gifts aren’t on sale right now.', 409);
  } catch (err) {
    console.error('gift: order failed', err.status ?? 'network');
    return bad('That didn’t go through. Try again, or text us.', 500);
  }
}
