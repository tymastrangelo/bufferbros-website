/* Public loyalty reads (service role, RPCs from the admin repo's migration): the card page and the
   referral landing. Both return null when the program is off, the token/code is unknown or the call
   fails, and callers treat null as "not found".
   Dev only: LOYALTY_OVERRIDE is JSON mapping a token (or "r:CODE") to the RPC's answer, so every
   card state can be looked at before the database functions exist (same idea as OFFER_OVERRIDE in
   lib/catalog.js). NODE_ENV is inlined at build, so the branch is dead code in production. */
import 'server-only';
import { cache } from 'react';
import { sb } from '@/lib/catalog';

const override = (key) => {
  if (process.env.NODE_ENV === 'production' || !process.env.LOYALTY_OVERRIDE) return undefined;
  return JSON.parse(process.env.LOYALTY_OVERRIDE)[key] ?? null;
};

const rpc = async (path, key) => {
  const fake = override(key);
  if (fake !== undefined) return fake;
  return sb(path, { fresh: true }).catch((err) => {
    console.error('loyalty: lookup failed', err.status ?? 'network'); // status only: the path holds the card token
    return null;
  });
};

export const getCard = cache((token) =>
  /^[A-Za-z0-9_-]{20,40}$/.test(token) ? rpc(`rpc/loyalty_card?p_token=${encodeURIComponent(token)}`, token) : null);

export const getReferral = cache((code) =>
  /^[A-Za-z0-9]{4,12}$/.test(code) ? rpc(`rpc/referral_landing?p_code=${encodeURIComponent(code.toUpperCase())}`, `r:${code.toUpperCase()}`) : null);
