import { bad, fmtTime, sbRpc } from '@/lib/server/util';

export const dynamic = 'force-dynamic';

const TZ = 'America/New_York';
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// YYYY-MM-DD for `offset` days after today in New York (en-CA formats as ISO).
function dateAhead(offset) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
  const [y, m, d] = today.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + offset, 12)).toISOString().slice(0, 10);
}

function dayLabel(date, offset) {
  if (offset === 0) return 'Today';
  if (offset === 1) return 'Tomorrow';
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12));
  return `${DOW[dt.getUTCDay()]}, ${MON[m - 1]} ${d}`;
}

// GET /api/openings?duration=150&days=10&limit=6
// Earliest open start times across the next few days: per day, the first morning
// slot and the first slot at/after 12:00 PM.
export async function GET(request) {
  const q = new URL(request.url).searchParams;
  const int = (k, def) => (q.get(k) === null ? def : Number(q.get(k)));
  const duration = int('duration', NaN);
  const days = int('days', 10);
  const limit = int('limit', 6);

  if (!Number.isInteger(duration) || duration < 1 || duration > 1440) return bad('duration is required (1-1440 minutes)');
  if (!Number.isInteger(days) || days < 1 || days > 21) return bad('days must be 1-21');
  if (!Number.isInteger(limit) || limit < 1 || limit > 12) return bad('limit must be 1-12');

  const key = `${duration}|${days}|${limit}|${dateAhead(0)}`;
  const hit = cache.get(key);
  if (hit && hit.exp > Date.now()) return reply(await hit.p);

  // Share one in-flight/fresh computation per key; drop it on failure so errors never stick.
  const p = load(duration, days, limit);
  cache.set(key, { p, exp: Date.now() + TTL_MS });
  if (cache.size > 50) for (const [k, v] of cache) if (v.exp < Date.now()) cache.delete(k);
  try {
    return reply(await p);
  } catch (err) {
    cache.delete(key);
    console.error('openings:', err.message);
    return bad('Could not load open times', 500);
  }
}

// ponytail: per-isolate best-effort cache; on Workers it only helps within a warm isolate.
const cache = new Map();
const TTL_MS = 60_000;
const BATCH = 4; // Workers allow ~6 simultaneous outbound connections
const reply = (data) => Response.json({ ok: true, ...data }, { headers: { 'Cache-Control': 'no-store' } });

async function day(date, i, duration) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await sbRpc('get_available_slots', { p_date: date, p_duration_min: duration });
      if (!res.ok) throw new Error(`get_available_slots ${res.status}`);
      const mins = (await res.json()).map((r) => r.slot_min).sort((a, b) => a - b);
      const picks = [mins[0], mins.find((m) => m >= 720)].filter((m, j, a) => m !== undefined && a.indexOf(m) === j);
      return picks.map((min) => ({ date, min, dayLabel: dayLabel(date, i), timeLabel: fmtTime(min) }));
    } catch (err) {
      if (attempt) throw err;
    }
  }
}

// Fetch days in order, BATCH at a time, stop once `limit` openings exist. Failed days are
// skipped; only throws when every day tried failed.
async function load(duration, days, limit) {
  const out = [];
  let failed = 0, tried = 0, lastErr;
  for (let i = 0; i < days && out.length < limit; i += BATCH) {
    const idx = Array.from({ length: Math.min(BATCH, days - i) }, (_, k) => i + k);
    const rs = await Promise.allSettled(idx.map((n) => day(dateAhead(n), n, duration)));
    for (const r of rs) {
      tried++;
      if (r.status === 'fulfilled') out.push(...r.value);
      else { failed++; lastErr = r.reason; }
    }
  }
  if (tried && failed === tried) throw lastErr;
  return { durationMin: duration, openings: out.slice(0, limit) };
}
