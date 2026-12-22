import { giftRpc, isOrderId } from '@/lib/gift-db';
import { ok, bad } from '@/lib/server/util';

export const dynamic = 'force-dynamic';

// POST /api/gift/sent { id, method }: the buyer says their Venmo or Zelle is on its way. Tells Tyler to look; turns nothing on.
export async function POST(request) {
  const b = await request.json().catch(() => null);
  if (!isOrderId(b?.id) || !['venmo', 'zelle'].includes(b?.method)) return bad('Unknown order');
  try {
    await giftRpc('gift_sent', { p_id: b.id, p_method: b.method });
    return ok();
  } catch (err) {
    console.error('gift: sent failed', err.status ?? 'network');
    return bad('That didn’t go through. Try again.', 500);
  }
}
