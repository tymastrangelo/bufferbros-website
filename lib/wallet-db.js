/* Wallet tables (admin migration 0058: wallet_passes, wallet_registrations), service role only.
   Errors carry the HTTP status only; callers log that, never a path or body (a card token can be
   in either). */
import 'server-only';

async function rest(path, { method = 'GET', body, prefer } = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, {
    method,
    cache: 'no-store',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(prefer ? { Prefer: prefer } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw Object.assign(new Error(`wallet db ${res.status}`), { status: res.status });
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// The token goes in a POST body, never a URL, so it stays out of request logs.
export const savePass = (serial, token) => rest('rpc/wallet_pass_save', { method: 'POST', body: { p_serial: serial, p_token: token } });

// { updatedAt, token } for a loyalty card's serial, { updatedAt, gift } or { updatedAt, walkup } (its code) for a voucher's or a
// walk-up card's, or null when unknown. A walk-up card that became a loyalty card has both: the token wins.
export async function passBySerial(serial) {
  const [row] = await rest(`wallet_passes?serial=eq.${serial}&select=updated_at,customers(card_token),gifts(code),walkups(code)`);
  return row ? { updatedAt: row.updated_at, token: row.customers?.card_token, gift: row.gifts?.code, walkup: row.walkups?.code } : null;
}

/* The client's own car for their loyalty pass (admin migration 0084): the strip images the dashboard made from one of
   their job photos, in the private job-photos bucket. Null when they have none or anything goes wrong, which
   leaves the Aston. The pictures go in the signed pass and nowhere else. */
export async function cardStrip(token) {
  try {
    const path = await rest('rpc/card_strip_path', { method: 'POST', body: { p_token: token } });
    if (!path) return null;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const names = ['strip.png', 'strip@2x.png', 'strip@3x.png'];
    const files = await Promise.all(names.map(async (name) => {
      const res = await fetch(`${process.env.SUPABASE_URL}/storage/v1/object/job-photos/${path}/${name}`, {
        cache: 'no-store', headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw Object.assign(new Error('strip'), { status: res.status });
      return Buffer.from(await res.arrayBuffer());
    }));
    return Object.fromEntries(names.map((name, i) => [name, files[i]]));
  } catch (err) {
    console.error('wallet: strip failed', err.status ?? 'network');
    return null;
  }
}

// true when the device is new for this pass (201), false when it was already registered (200).
export async function registerDevice(device, serial, pushToken) {
  const added = await rest('wallet_registrations', {
    method: 'POST',
    body: { device_id: device, serial, push_token: pushToken },
    prefer: 'resolution=ignore-duplicates,return=representation',
  });
  if (added?.length) return true;
  await rest(`wallet_registrations?device_id=eq.${device}&serial=eq.${serial}`, { method: 'PATCH', body: { push_token: pushToken } });
  return false;
}

export const unregisterDevice = (device, serial) =>
  rest(`wallet_registrations?device_id=eq.${device}&serial=eq.${serial}`, { method: 'DELETE' });

// [{ serial, updated_at }] for a device's passes, only those changed after `since` when given.
export async function devicePasses(device, since) {
  const rows = await rest(`wallet_registrations?device_id=eq.${device}&select=serial,wallet_passes!inner(updated_at)${
    since ? `&wallet_passes.updated_at=gt.${encodeURIComponent(since)}` : ''}`);
  return rows.map((r) => ({ serial: r.serial, updated_at: r.wallet_passes.updated_at }));
}

export const pushTokens = async (serial) =>
  (await rest(`wallet_registrations?serial=eq.${serial}&select=push_token`)).map((r) => r.push_token);

export const serialsForCustomers = async (ids) =>
  (await rest(`wallet_passes?customer_id=in.(${ids.join(',')})&select=serial`)).map((r) => r.serial);

// ponytail: fine under PostgREST's 1000-row default; page when there are that many passes.
export const allSerials = async () => (await rest('wallet_passes?select=serial')).map((r) => r.serial);

// Bumps every pass's updated_at (admin migration 0059), so devices re-fetch after a design change.
export const bumpAllPasses = () => rest('rpc/wallet_passes_bump_all', { method: 'POST', body: {} });

// Push tokens are DEVICE_VALUE-checked on registration, so they are URL-safe.
export const forgetPushToken = (token) => rest(`wallet_registrations?push_token=eq.${encodeURIComponent(token)}`, { method: 'DELETE' });
