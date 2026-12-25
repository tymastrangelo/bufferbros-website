import { getCard } from '@/lib/loyalty';
import { getVoucher } from '@/lib/gift-db';
import { getWalkup } from '@/lib/walkup-db';
import { walletRefusal, buildPass, buildGiftPass, buildWalkupPass, signPass, pkpassResponse } from '@/lib/wallet';
import { cardStrip, passBySerial } from '@/lib/wallet-db';

export const dynamic = 'force-dynamic';

// PassKit web service: the latest pass for a serial. 304 when it has not changed since
// If-Modified-Since (wallet_passes.updated_at, bumped by every ledger change for the customer).
export async function GET(request, { params }) {
  const { passTypeId, serial } = await params;
  const refused = walletRefusal(passTypeId, serial, request);
  if (refused) return refused;
  let row;
  try {
    row = await passBySerial(serial);
  } catch (err) {
    console.error('wallet: pass lookup failed', err.status ?? 'network');
    return new Response(null, { status: 500 });
  }
  if (!row?.token && !row?.gift && !row?.walkup) return new Response(null, { status: 404 });

  const modified = Math.floor(Date.parse(row.updatedAt) / 1000) * 1000; // HTTP dates are whole seconds
  if (Date.parse(request.headers.get('if-modified-since') || '') >= modified) return new Response(null, { status: 304 });
  const [card, build] = row.token ? [await getCard(row.token), (c) => buildPass(c, row.token, serial)]
    : row.gift ? [await getVoucher(row.gift), buildGiftPass] : [await getWalkup(row.walkup), buildWalkupPass];
  if (row.token ? !card?.status : !card) return new Response(null, { status: 404 }); // loyalty off or the customer archived
  const strip = row.token ? await cardStrip(row.token) : null;
  try {
    return pkpassResponse(signPass(build(card), strip), { 'last-modified': new Date(modified).toUTCString() });
  } catch (err) {
    console.error('wallet: signing failed', err.message);
    return new Response(null, { status: 500 });
  }
}
