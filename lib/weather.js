/* The forecast for a detail: Marco Island or Naples, for one day and (for the dashboard) for the job's own hours.
   Reads the National Weather Service's free hourly forecast (api.weather.gov, about 6 days ahead). The booking page and the
   dashboard's booking sheet both ask /api/weather, so what counts as bad weather is decided here only. Pure apart from
   readHours; checked by lib/weather.check.mjs. A day or hour the forecast doesn't reach is null: nothing beats a guess. */
const API = 'https://api.weather.gov';
export const TOWNS = {
  marco: { at: '25.9412,-81.7184', place: 'on Marco Island' },
  naples: { at: '26.0200,-81.6600', place: 'in Naples' }, // the south end, where we work
};

/* What makes a bad hour for a detail. */
const RAIN = 30;  // percent chance
const LIKELY = 60;
const WIND = 20;  // mph: blows dust and sand onto wet paint, and towels away
const COLD = 45;  // degrees: products and drying slow right down
const HOT = 95;
const DAY = [8, 18]; // the hours details happen in

const STORM = /thunder|t-?storm|tornado|tropical|hurricane/i;
const NAMED = /tornado|tropical|hurricane/i; // bad whatever the percentage says
const CLEAR = /^(sunny|clear|mostly sunny|mostly clear)$/i;

/* 'marco' | 'naples' from an address, '' when it doesn't say, null when it's somewhere else. (Twin: admin src/lib/weather.ts.) */
export function townOf(address) {
  const a = String(address ?? '').toLowerCase().trim();
  const zip = a.match(/\D(\d{5})(-\d{4})?[\s,.]*(usa?|united states)?\.?$/)?.[1]; // at the end only: "10400 Collier Blvd" is a house number
  if (/^341(45|40|46)$/.test(zip)) return 'marco';
  if (/^341/.test(zip)) return 'naples';
  const named = [...a.matchAll(/marco|goodland|isles of capri|naples|fiddler/g)].pop()?.[0];
  if (named) return named === 'naples' || named === 'fiddler' ? 'naples' : 'marco';
  return zip || /\belon\b|\bnc\b|north carolina/.test(a) ? null : '';
}

const clock = (h) => `${h % 12 || 12} ${h % 24 < 12 ? 'AM' : 'PM'}`;
const max = (list, k) => Math.max(...list.map((h) => h[k]));

/* The service's hours as { date, hour, temp, rain, wind, sky }, in the coast's own time. */
export function toHours(periods) {
  return periods.map((p) => ({
    date: p.startTime.slice(0, 10),
    hour: Number(p.startTime.slice(11, 13)),
    temp: p.temperature,
    rain: p.probabilityOfPrecipitation?.value ?? 0,
    wind: Math.max(0, ...(String(p.windSpeed ?? '').match(/\d+/g) ?? []).map(Number)),
    sky: String(p.shortForecast ?? '').trim(),
  }));
}

/* A stretch of hours in words: { bad, clear, short, text }. */
export function describe(hours) {
  const wet = hours.filter((h) => h.rain >= RAIN || NAMED.test(h.sky));
  const parts = [];
  if (wet.length) {
    const peak = max(wet, 'rain');
    const named = wet.map((h) => h.sky.match(NAMED)?.[0]).find(Boolean);
    const what = named ? { tornado: 'Tornadoes', tropical: 'Tropical storm', hurricane: 'Hurricane' }[named.toLowerCase()]
      : wet.some((h) => STORM.test(h.sky)) ? (peak >= LIKELY ? 'Thunderstorms likely' : 'Chance of thunderstorms')
      : peak >= LIKELY ? 'Rain likely' : 'Chance of rain';
    const span = wet.length === hours.length ? '' : ` between ${clock(wet[0].hour)} and ${clock(wet.at(-1).hour + 1)}`;
    parts.push([`${what}, ${peak}%`, span]);
  }
  if (max(hours, 'wind') >= WIND) parts.push([`Wind up to ${max(hours, 'wind')} mph`, '']);
  const low = Math.min(...hours.map((h) => h.temp)), high = max(hours, 'temp');
  if (low <= COLD) parts.push([`As cold as ${low}°`, '']);
  if (high >= HOT) parts.push([`Up to ${high}°`, '']);

  const count = {};
  for (const h of hours) count[h.sky] = (count[h.sky] ?? 0) + 1;
  const sky = Object.keys(count).sort((a, b) => count[b] - count[a])[0] || 'No forecast';
  const temps = low === high ? `${high}°` : `${low}° to ${high}°`;
  const calm = sky[0] + sky.slice(1).toLowerCase();
  return {
    bad: parts.length > 0,
    clear: !parts.length && CLEAR.test(sky),
    short: parts.length ? parts[0][0] : `${calm}, ${high}°`,
    text: parts.length ? `${parts.map((p) => p.join('')).join('. ')}.` : `${calm}, ${temps}.`,
  };
}

/* That day's working hours (what's left of them today), and the job's own hours when a start and length are given. */
export function forecastFor(hours, { date, start, duration }) {
  const day = hours.filter((h) => h.date === date);
  const work = day.filter((h) => h.hour >= DAY[0] && h.hour < DAY[1]);
  let job = null;
  if (Number.isInteger(start) && duration > 0) {
    const from = Math.floor(start / 60), to = Math.ceil((start + duration) / 60);
    const own = day.filter((h) => h.hour >= from && h.hour < to);
    if (own.length === to - from) job = describe(own);
  }
  return { day: work.at(-1)?.hour === DAY[1] - 1 ? describe(work) : null, job };
}

async function get(url) {
  for (let i = 0; ; i++) { // its hourly forecast sometimes fails once and answers the second time
    const res = await fetch(url, { cache: 'no-store', headers: { 'user-agent': 'detail-weather/1.0', accept: 'application/geo+json' }, signal: AbortSignal.timeout(6000) }).catch(() => null);
    if (res?.ok) return res.json();
    if (i) throw new Error(`weather ${res?.status ?? 'network'}`);
  }
}

const KEEP = 20 * 60e3;
const kept = {}; // town -> { at, hours }: plain data only, a Worker can't share a running request
export async function readHours(town) {
  if (kept[town] && Date.now() - kept[town].at < KEEP) return kept[town].hours;
  const point = await get(`${API}/points/${TOWNS[town].at}`);
  const url = new URL(point.properties.forecastHourly);
  if (url.origin !== API) throw new Error('weather: odd forecast address');
  const hours = toHours((await get(url.href)).properties.periods);
  kept[town] = { at: Date.now(), hours };
  return hours;
}
