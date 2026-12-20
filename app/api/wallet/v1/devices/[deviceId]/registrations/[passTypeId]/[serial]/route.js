import { walletRefusal, DEVICE_VALUE } from '@/lib/wallet';
import { registerDevice, unregisterDevice } from '@/lib/wallet-db';

export const dynamic = 'force-dynamic';

// PassKit web service (Apple calls these, Authorization: ApplePass <authenticationToken>).
// POST: a device added the pass and wants pushes. 201 new, 200 already registered.
export async function POST(request, { params }) {
  const { deviceId, passTypeId, serial } = await params;
  const refused = walletRefusal(passTypeId, serial, request);
  if (refused) return refused;
  const pushToken = (await request.json().catch(() => null))?.pushToken;
  if (!DEVICE_VALUE.test(deviceId) || typeof pushToken !== 'string' || !DEVICE_VALUE.test(pushToken)) return new Response(null, { status: 400 });
  try {
    return new Response(null, { status: (await registerDevice(deviceId, serial, pushToken)) ? 201 : 200 });
  } catch (err) {
    console.error('wallet: register failed', err.status ?? 'network');
    return new Response(null, { status: 500 });
  }
}

// DELETE: the pass was removed from that device.
export async function DELETE(request, { params }) {
  const { deviceId, passTypeId, serial } = await params;
  const refused = walletRefusal(passTypeId, serial, request);
  if (refused) return refused;
  if (!DEVICE_VALUE.test(deviceId)) return new Response(null, { status: 400 });
  try {
    await unregisterDevice(deviceId, serial);
    return new Response(null, { status: 200 });
  } catch (err) {
    console.error('wallet: unregister failed', err.status ?? 'network');
    return new Response(null, { status: 500 });
  }
}
