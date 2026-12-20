import { walletConfigured, sameSecret, SERIAL } from '@/lib/wallet';
import { apnsConfigured, notifyPassUpdated } from '@/lib/wallet-push';
import { serialsForCustomers, allSerials, bumpAllPasses } from '@/lib/wallet-db';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// POST /api/wallet/notify, Authorization: Bearer <WALLET_AUTH_SECRET>. Pushes "pass changed" to every
// device holding the pass. Body shapes:
//   { serial } or { customer_id }: one pass. The DB is the normal caller (wallet_sync, admin migration
//     0059, via pg_net) with { serial }.
//   { all: true }: every pass.
//   { bump: true }: bump every pass's updated_at first (after a deploy that changed the design).
//   A Supabase ledger_entries webhook payload ({ record, old_record }) still works.
export async function POST(request) {
  if (!walletConfigured() || !apnsConfigured()) return Response.json({ error: 'Wallet push is not set up yet.' }, { status: 503 });
  if (!sameSecret(request.headers.get('authorization'), `Bearer ${process.env.WALLET_AUTH_SECRET}`)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const b = await request.json().catch(() => null);
  const ids = [...new Set([b?.customer_id, b?.record?.customer_id, b?.old_record?.customer_id])].filter((id) => UUID.test(id ?? ''));
  try {
    if (b?.bump) await bumpAllPasses();
    const serials = new Set([b?.serial].filter((s) => SERIAL.test(s ?? '')));
    if (b?.all) for (const s of await allSerials()) serials.add(s);
    if (ids.length) for (const s of await serialsForCustomers(ids)) serials.add(s);
    let sent = 0;
    for (const s of serials) sent += await notifyPassUpdated(s);
    return Response.json({ ok: true, passes: serials.size, sent });
  } catch (err) {
    console.error('wallet: notify failed', err.status ?? err.message);
    return Response.json({ error: 'Push failed.' }, { status: 500 });
  }
}
