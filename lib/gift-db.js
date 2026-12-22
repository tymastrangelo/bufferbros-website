/* Gift reads and writes (service role, admin migration 0075). The code and the order id are keys, so they
   go in POST bodies, never a logged URL, and errors log a status only.
   Dev only: GIFT_OVERRIDE is JSON mapping an order id or a code to the RPC's answer (like LOYALTY_OVERRIDE). */
import 'server-only';
import { cache } from 'react';
import { sbRpc } from '@/lib/server/util';
import { cleanCode } from '@/lib/gift';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
export const isOrderId = (id) => UUID.test(String(id ?? ''));

export async function giftRpc(fn, params) {
  const res = await sbRpc(fn, params);
  if (!res.ok) throw Object.assign(new Error(fn), { status: res.status });
  return res.json();
}
const read = async (fn, params, key) => {
  if (process.env.NODE_ENV !== 'production' && process.env.GIFT_OVERRIDE) return JSON.parse(process.env.GIFT_OVERRIDE)[key] ?? null;
  return giftRpc(fn, params).catch((err) => {
    console.error('gift: lookup failed', err.status ?? 'network');
    return null;
  });
};

/** { code, from, to, note, size_id, worth, state: ready|booked|used|off, date, start_min }, or null (unknown, or not paid yet). */
export const getVoucher = cache((code) => {
  const c = cleanCode(code);
  return c ? read('gift_voucher', { p_code: c }, c) : null;
});
/** The buyer's order: { status, from, to, size_id, value, price, sent, method, code (once paid), pay_zelle, pay_venmo }, or null. */
export const getOrder = cache((id) => (isOrderId(id) ? read('gift_order', { p_id: id }, id) : null));
