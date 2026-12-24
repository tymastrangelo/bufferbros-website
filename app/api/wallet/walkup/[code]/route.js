import { getWalkup, saveWalkupPass } from '@/lib/walkup-db';
import { walletConfigured, buildWalkupPass, signPass, serialForWalkup, pkpassResponse } from '@/lib/wallet';

export const dynamic = 'force-dynamic';

// GET /api/wallet/walkup/<code>: the walk-up card as an Apple Wallet pass. Same rules as the gift's route: the row lets the
// web service find it again, and a failure there still hands out the pass. Once it's used, their phone has the loyalty card instead.
export async function GET(_request, { params }) {
  if (!walletConfigured()) return Response.json({ error: 'Apple Wallet passes are not available yet.' }, { status: 503 });
  const w = await getWalkup((await params).code);
  if (!w || w.state === 'used' || w.state === 'off') return Response.json({ error: 'Card not found.' }, { status: 404 });
  const serial = serialForWalkup(w.code);
  await saveWalkupPass(serial, w.code).catch((err) => { if (err.status) console.error('wallet: save walkup failed', err.status); });
  try {
    return pkpassResponse(signPass(buildWalkupPass(w)), { 'content-disposition': 'attachment; filename=bufferbros-offer.pkpass' });
  } catch (err) {
    console.error('wallet: signing failed', err.message);
    return Response.json({ error: 'The pass could not be made. Try again later.' }, { status: 500 });
  }
}
