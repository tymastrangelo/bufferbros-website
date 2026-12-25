/* Walk-up cards (admin migration 0081): someone meets us on a job, scans a worker's QR (/o/CODE), or a friend opens a client's referral link (0083), and keeps money off
   their first detail, with a last day, on a page (/offer/<code>) and in Apple Wallet. The rules live in SQL; Tyler sets the
   amount and length in the dashboard, Marketing → Walk-ups. Service role; the code is a key, so it goes in POST bodies.
   Dev only: WALKUP_OVERRIDE is JSON mapping "o:CODE" or a card's code to the RPC's answer (like GIFT_OVERRIDE). */
import 'server-only';
import { cache } from 'react';
import { giftRpc as rpc } from '@/lib/gift-db';
import { cleanCode } from '@/lib/gift';

const read = async (fn, params, key) => {
  if (process.env.NODE_ENV !== 'production' && process.env.WALKUP_OVERRIDE) return JSON.parse(process.env.WALKUP_OVERRIDE)[key] ?? null;
  return rpc(fn, params).catch((err) => {
    console.error('walkup: lookup failed', err.status ?? 'network');
    return null;
  });
};

const teamCode = (c) => (/^[A-Za-z0-9]{4,12}$/.test(String(c ?? '')) ? c.toUpperCase() : null);

/** { from, owner, amount, ends_on }: what a code hands out today, or null (switched off, or no such code). owner = a team card. */
export const getWalkupOffer = cache((code) => (teamCode(code) ? read('walkup_landing', { p_code: teamCode(code) }, `o:${teamCode(code)}`) : null));
/** { code, name, from, amount, ends_on, min_price, state: ready|booked|used|expired|off, note, date, start_min }, or null. */
export const getWalkup = cache((code) => (cleanCode(code) ? read('walkup_card', { p_code: cleanCode(code) }, cleanCode(code)) : null));
/** Good for a booking? Same shape as checkReferral (lib/loyalty.js): credit, min_price, ok, reason, first_name, plus `ref`, the sender's code. */
export const checkWalkup = (code, { email = '', phone = '', address = '' } = {}) =>
  (cleanCode(code) ? read('walkup_check', { p_code: cleanCode(code), p_email: email, p_phone: phone, p_address: address }, `check:${cleanCode(code)}`) : null);

/** A new card's code, or null when the offer is off. Throws when the database does. */
export const startWalkup = (code, name) => (teamCode(code) ? rpc('walkup_start', { p_code: teamCode(code), p_name: name }) : null);
/** Ties the card to a booking and the booking to a client. False = it was no longer good. */
export const bookWalkup = (code, appointmentId) => rpc('walkup_book', { p_code: cleanCode(code), p_appointment_id: appointmentId });

/** Tells the people it should that the rain is over (admin migration 0082). How many heard. */
export const remindAfterRain = (dry) => rpc('walkup_rain_remind', { p_dry: dry });

export const saveWalkupPass = (serial, code) => rpc('walkup_wallet_save', { p_serial: serial, p_code: code });
/** The pass a client's phone already has from their walk-up card, so their loyalty card updates it. Null for everyone else. */
export const walkupSerial = (token) => rpc('walkup_wallet_serial', { p_token: token }).catch(() => null);
