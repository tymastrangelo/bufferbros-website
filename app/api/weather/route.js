import { TOWNS, forecastFor, readHours } from '@/lib/weather';
import { bad, isValidDate } from '@/lib/server/util';

export const dynamic = 'force-dynamic';

// GET /api/weather?town=marco&date=2026-12-29[&start=540&duration=150]
// The forecast for a day, and for a job's own hours: { place, day, job }, each { bad, clear, short, text } or null when the
// forecast doesn't reach that far. The booking page and the dashboard (another origin, so CORS) both read it.
export async function GET(request) {
  const q = new URL(request.url).searchParams;
  const town = q.get('town'), date = q.get('date');
  if (!Object.hasOwn(TOWNS, town ?? '')) return bad('Unknown town');
  if (!isValidDate(date)) return bad('Invalid date');
  const int = (k) => (/^\d{1,4}$/.test(q.get(k) ?? '') ? Number(q.get(k)) : undefined);
  try {
    const found = forecastFor(await readHours(town), { date, start: int('start'), duration: int('duration') });
    return Response.json({ ok: true, place: TOWNS[town].place, ...found }, { headers: { 'cache-control': 'public, max-age=600', 'access-control-allow-origin': '*' } });
  } catch (err) {
    console.error('weather:', err.message);
    return Response.json({ ok: false, error: 'No forecast right now.' }, { status: 502, headers: { 'access-control-allow-origin': '*' } });
  }
}
