import { walletRefusal, DEVICE_VALUE } from '@/lib/wallet';
import { devicePasses } from '@/lib/wallet-db';

export const dynamic = 'force-dynamic';

// PassKit web service: which of this device's passes changed since ?passesUpdatedSince=<lastUpdated>.
// Apple sends no Authorization here; the device library id is the shared secret. 204 when none.
export async function GET(request, { params }) {
  const { deviceId, passTypeId } = await params;
  const refused = walletRefusal(passTypeId);
  if (refused) return refused;
  const since = new URL(request.url).searchParams.get('passesUpdatedSince');
  if (!DEVICE_VALUE.test(deviceId) || (since && !/^[0-9T:.Z+ -]{10,40}$/.test(since))) return new Response(null, { status: 400 });
  try {
    const rows = await devicePasses(deviceId, since);
    if (!rows.length) return new Response(null, { status: 204 });
    // The tag is the newest updated_at as Postgres wrote it (UTC), so the next "gt" compare is exact.
    const lastUpdated = rows.reduce((max, r) => (r.updated_at > max ? r.updated_at : max), '').replace(/\+00:00$/, 'Z');
    return Response.json({ serialNumbers: rows.map((r) => r.serial), lastUpdated });
  } catch (err) {
    console.error('wallet: serials lookup failed', err.status ?? 'network');
    return new Response(null, { status: 500 });
  }
}
