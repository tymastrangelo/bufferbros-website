import { getVoucher, giftRpc } from '@/lib/gift-db';
import { walletConfigured, buildGiftPass, signPass, serialForGift, pkpassResponse } from '@/lib/wallet';

export const dynamic = 'force-dynamic';

// GET /api/wallet/gift/<code>: the voucher as an Apple Wallet pass (the voucher page's button). Same rules as the
// loyalty card's route: the row lets the web service find it again, and a failure there still hands out the pass.
export async function GET(_request, { params }) {
  if (!walletConfigured()) return Response.json({ error: 'Apple Wallet passes are not available yet.' }, { status: 503 });
  const gift = await getVoucher((await params).code);
  if (!gift) return Response.json({ error: 'Gift not found.' }, { status: 404 });
  const serial = serialForGift(gift.code);
  await giftRpc('gift_wallet_save', { p_serial: serial, p_code: gift.code }).catch((err) => { if (err.status) console.error('wallet: save gift failed', err.status); });
  try {
    return pkpassResponse(signPass(buildGiftPass(gift)), { 'content-disposition': 'attachment; filename=bufferbros-gift.pkpass' });
  } catch (err) {
    console.error('wallet: signing failed', err.message);
    return Response.json({ error: 'The pass could not be made. Try again later.' }, { status: 500 });
  }
}
