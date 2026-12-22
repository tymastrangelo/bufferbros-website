import { getCard } from '@/lib/loyalty';
import { getVoucher } from '@/lib/gift-db';
import { walletRefusal, buildPass, buildGiftPass, signPass, pkpassResponse } from '@/lib/wallet';
import { passBySerial } from '@/lib/wallet-db';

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
  if (!row?.token && !row?.gift) return new Response(null, { status: 404 });

  const modified = Math.floor(Date.parse(row.updatedAt) / 1000) * 1000; // HTTP dates are whole seconds
  if (Date.parse(request.headers.get('if-modified-since') || '') >= modified) return new Response(null, { status: 304 });
  const card = row.gift ? await getVoucher(row.gift) : await getCard(row.token);
  if (row.gift ? !card : !card?.status) return new Response(null, { status: 404 }); // loyalty off or the customer archived
  try {
    return pkpassResponse(signPass(row.gift ? buildGiftPass(card) : buildPass(card, row.token)), { 'last-modified': new Date(modified).toUTCString() });
  } catch (err) {
    console.error('wallet: signing failed', err.message);
    return new Response(null, { status: 500 });
  }
}
