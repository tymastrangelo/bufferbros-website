/* "The rain's gone" for walk-up cards (admin migration 0082): did it rain on Marco or in Naples in the last day, and is it
   dry from here? Reads the National Weather Service's free API (api.weather.gov). Pure apart from readRain; checked by
   lib/rain.check.mjs. Anything odd in an answer means null: no reminder beats a wrong one. */
const API = 'https://api.weather.gov';
const MARCO = '25.9412,-81.7184';
const STATIONS = ['KMKY', 'KAPF']; // Marco Island and Naples airports
const DRY = 20; // percent chance of rain that still counts as dry
const HOUR = 3600e3;

const ymd = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(d);
const wet = (o) => /rain|shower|thunder|drizzle|storm/i.test(`${o?.textDescription ?? ''} ${(o?.presentWeather ?? []).map((w) => w?.weather ?? '').join(' ')}`)
  && !/in vicinity$/i.test((o?.textDescription ?? '').trim());

/* Rain in at least two reports of the last 24 hours, and none in the last two. `reports` is one list of observations a station. */
export function rainedAndStopped(reports, now = new Date()) {
  const age = (o) => now - new Date(o.timestamp);
  const recent = reports.map((list) => list.filter((o) => age(o) >= 0 && age(o) <= 24 * HOUR));
  if (!recent.some((list) => list.some((o) => age(o) < 3 * HOUR))) return false; // no fresh report: can't say it stopped
  return recent.some((list) => list.filter(wet).length >= 2) && !recent.flat().some((o) => age(o) < 2 * HOUR && wet(o));
}

/* The last day it stays dry without a break from now, 4 days out at most, or null when tomorrow isn't dry too. */
export function dryThrough(periods, now = new Date()) {
  let last = null;
  const end = ymd(new Date(+now + 4 * 24 * HOUR));
  for (const p of periods.filter((x) => new Date(x.endTime) > now).sort((a, b) => new Date(a.startTime) - new Date(b.startTime))) {
    const chance = p.probabilityOfPrecipitation?.value ?? 0;
    if (typeof p.isDaytime !== 'boolean' || chance > DRY || /rain|shower|storm/i.test(p.shortForecast ?? '')) break;
    const day = ymd(new Date(p.startTime));
    if (p.isDaytime && day <= end) last = day;
  }
  return last && last > ymd(now) ? last : null;
}

async function get(url) {
  const res = await fetch(url, { cache: 'no-store', headers: { 'user-agent': 'walkup-weather/1.0', accept: 'application/geo+json' }, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`weather ${res.status}`);
  return res.json();
}

/** The day it stays dry through, when it rained in the last day and has stopped. Otherwise null. Throws when the service does. */
export async function readRain(now = new Date()) {
  const start = new Date(+now - 24 * HOUR).toISOString().slice(0, 19) + 'Z';
  const reports = (await Promise.allSettled(STATIONS.map((s) => get(`${API}/stations/${s}/observations?start=${start}`))))
    .map((r) => (r.status === 'fulfilled' ? r.value.features ?? [] : []).map((f) => f.properties));
  if (!reports.some((r) => r.length)) throw new Error('weather: no reports');
  if (!rainedAndStopped(reports, now)) return null;
  const forecast = new URL((await get(`${API}/points/${MARCO}`)).properties.forecast);
  if (forecast.origin !== API) throw new Error('weather: odd forecast address');
  return dryThrough((await get(forecast.href)).properties.periods, now);
}
