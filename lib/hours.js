/* Opening hours from the Google Business listing.
   The admin's nightly sync (bufferbros-admin src/lib/google-reviews.ts) stores settings.google_hours:
     { days: [{ day: 0..6 (0 = Sunday), open: 'HH:MM', close: 'HH:MM', closeDay?: n }
              | { day, allDay: true }], text: [...], syncedAt }
   A closed day has no entry; two periods in a day are two entries; closeDay is only set when the
   period closes on a later day (past midnight). Pure helpers, no I/O (lib/hours.check.mjs). */

const NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ORDER = [1, 2, 3, 4, 5, 6, 0]; // the week reads Monday first
const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** '08:00' -> '8 AM', '14:30' -> '2:30 PM' */
function clock(t) {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'AM' : 'PM'}`;
}

/** Validated days from the stored value (JSON string or object), or null if missing or malformed. */
export function parseHours(raw) {
  try {
    const v = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!v || !Array.isArray(v.days) || !v.days.length) return null;
    for (const d of v.days) {
      if (!Number.isInteger(d.day) || d.day < 0 || d.day > 6) return null;
      if (d.allDay !== true && !(HHMM.test(d.open) && HHMM.test(d.close))) return null;
    }
    return v.days;
  } catch {
    return null;
  }
}

const label = (periods) => periods.map((p) => (p.allDay ? '24 hours' : `${clock(p.open)} to ${clock(p.close)}`)).join(' and ');
const list = (a) => (a.length < 3 ? a.join(' and ') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);

/** 'Open every day, 8 AM to 6 PM' / 'Monday to Friday, 8 AM to 6 PM. Saturday, 9 AM to 2 PM. Closed Sunday.' / 'Open 24 hours' */
export function summarizeHours(days) {
  const byDay = ORDER.map((n) => {
    const ps = days.filter((d) => d.day === n).sort((a, b) => (a.open || '') < (b.open || '') ? -1 : 1);
    return ps.length ? label(ps) : null;
  });
  if (byDay.every((l) => l === '24 hours')) return 'Open 24 hours';
  if (byDay.every((l) => l && l === byDay[0])) return `Open every day, ${byDay[0]}`;
  const out = [];
  for (let i = 0; i < 7; ) {
    let j = i;
    while (j + 1 < 7 && byDay[j + 1] === byDay[i]) j++;
    if (byDay[i]) {
      const names = ORDER.slice(i, j + 1).map((n) => NAMES[n]);
      const span = names.length > 2 ? `${names[0]} to ${names.at(-1)}` : names.join(' and ');
      out.push(`${span}, ${byDay[i]}.`);
    }
    i = j + 1;
  }
  const closed = ORDER.filter((n, i) => !byDay[i]).map((n) => NAMES[n]);
  if (closed.length) out.push(`Closed ${list(closed)}.`);
  return out.join(' ');
}

/** schema.org openingHoursSpecification entries. A period past midnight is split at 24:00 so each
    entry closes later than it opens; 24 hours is 00:00 to 23:59. */
export function hoursSpec(days) {
  const spec = (day, opens, closes) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: NAMES[day], opens, closes });
  return days.flatMap((d) => {
    if (d.allDay) return [spec(d.day, '00:00', '23:59')];
    const next = d.closeDay ?? d.day;
    if (next === d.day && d.close > d.open) return [spec(d.day, d.open, d.close)];
    return [spec(d.day, d.open, '23:59'), ...(d.close === '00:00' ? [] : [spec(next === d.day ? (d.day + 1) % 7 : next, '00:00', d.close)])];
  });
}

/** { summary, spec, days } for the site, or null so callers fall back to their fixed text. */
export function buildHours(raw) {
  const days = parseHours(raw);
  return days ? { summary: summarizeHours(days), spec: hoursSpec(days), days } : null;
}
