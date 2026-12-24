import { walletConfigured, sameSecret } from '@/lib/wallet';
import { readRain } from '@/lib/rain';
import { remindAfterRain } from '@/lib/walkup-db';

export const dynamic = 'force-dynamic';

// POST /api/walkup/rain, Authorization: Bearer <WALLET_AUTH_SECRET>. The database calls it once a morning while the
// after-the-rain reminder is on (walkup_rain_ask, admin migration 0082). It only looks at the weather; who hears about it, and
// whether anyone does, is walkup_rain_remind()'s job.
export async function POST(request) {
  if (!walletConfigured()) return Response.json({ error: 'Not set up yet.' }, { status: 503 });
  if (!sameSecret(request.headers.get('authorization'), `Bearer ${process.env.WALLET_AUTH_SECRET}`)) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { dry, saw } = await readRain();
    return Response.json({ dry, sent: dry ? await remindAfterRain(dry) : 0, saw });
  } catch (err) {
    console.error('walkup: rain check failed', err.status ?? err.message);
    return Response.json({ error: 'No weather today.' }, { status: 502 });
  }
}
