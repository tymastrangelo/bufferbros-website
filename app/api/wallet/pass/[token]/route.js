import { getCard } from '@/lib/loyalty';
import { walletConfigured, buildPass, signPass, serialFor, pkpassResponse } from '@/lib/wallet';
import { cardStrip, savePass } from '@/lib/wallet-db';
import { walkupSerial } from '@/lib/walkup-db';

export const dynamic = 'force-dynamic';

// GET /api/wallet/pass/<card token>: the customer's signed Apple Wallet pass (the card page's button).
// The token is never logged here: errors log a status or a library message only.
export async function GET(_request, { params }) {
  if (!walletConfigured()) return Response.json({ error: 'Apple Wallet passes are not available yet.' }, { status: 503 });
  const { token } = await params;
  const card = await getCard(token);
  if (!card?.status) return Response.json({ error: 'Card not found.' }, { status: 404 });

  const serial = (await walkupSerial(token)) || serialFor(token); // a walk-up client's phone already has this card
  // The row lets the web service find the card again by serial. A failure still hands out the pass;
  // it just won't update until the next download.
  await savePass(serial, token).catch((err) => console.error('wallet: save pass failed', err.status ?? 'network'));
  const strip = await cardStrip(token);
  try {
    return pkpassResponse(signPass(buildPass(card, token, serial), strip));
  } catch (err) {
    console.error('wallet: signing failed', err.message);
    return Response.json({ error: 'The pass could not be made. Try again later.' }, { status: 500 });
  }
}
