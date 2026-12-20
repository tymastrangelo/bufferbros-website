/* "This pass changed" push to every device holding it: an empty JSON payload to APNs with the pass
   type id as the topic. The device then asks /api/wallet/v1 which passes changed and fetches them.
   Token-based APNs auth (an ES256 JWT from the .p8 key), signed with WebCrypto, which the Worker
   has natively. */
import { pushTokens, forgetPushToken } from '@/lib/wallet-db';

const REQUIRED = ['APNS_KEY_ID', 'APNS_TEAM_ID', 'APNS_AUTH_KEY_PEM', 'WALLET_PASS_TYPE_ID'];
export const apnsConfigured = () => REQUIRED.every((k) => process.env[k]);

const b64url = (data) => Buffer.from(data).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');

// Apple wants the token reused, refreshed no more often than every 20 minutes and before 60.
let jwt = { value: '', iat: 0 };
export async function apnsJwt(now = Math.floor(Date.now() / 1000)) {
  if (jwt.value && now - jwt.iat < 40 * 60) return jwt.value;
  const der = Buffer.from(process.env.APNS_AUTH_KEY_PEM.replace(/\\n/g, '\n').replace(/-----[^-]+-----|\s/g, ''), 'base64');
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const unsigned = `${b64url(JSON.stringify({ alg: 'ES256', kid: process.env.APNS_KEY_ID }))}.${b64url(JSON.stringify({ iss: process.env.APNS_TEAM_ID, iat: now }))}`;
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(unsigned));
  jwt = { value: `${unsigned}.${b64url(sig)}`, iat: now };
  return jwt.value;
}

/* Number of devices APNs accepted the push for. Failures log the APNs status only. */
export async function notifyPassUpdated(serial) {
  const tokens = await pushTokens(serial);
  if (!tokens.length) return 0;
  const authorization = `bearer ${await apnsJwt()}`;
  const statuses = await Promise.all(tokens.map((t) =>
    fetch(`https://api.push.apple.com/3/device/${t}`, {
      method: 'POST',
      headers: { authorization, 'apns-topic': process.env.WALLET_PASS_TYPE_ID },
      body: '{}',
    }).then(async (r) => {
      // 410: the device no longer has the pass, so drop its registration.
      if (r.status === 410) await forgetPushToken(t).catch(() => {});
      return r.status;
    }, () => 0)));
  const failed = statuses.filter((s) => s !== 200);
  if (failed.length) console.error('wallet: apns push failed', failed.join(','));
  return statuses.length - failed.length;
}
