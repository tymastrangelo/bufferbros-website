// node lib/weather.check.mjs
import assert from 'node:assert/strict';
import { describe, forecastFor, readHours, toHours, townOf } from './weather.js';

for (const [a, t] of [
  ['1 Main St, Marco Island, FL 34145', 'marco'], ['10400 Collier Blvd, Marco Island', 'marco'], ['1 Main St, FL 34145 United States', 'marco'],
  ['5 Oak Ln, Naples FL', 'naples'], ['8000 Fiddlers Creek Pkwy', 'naples'], ['12345 Collier Blvd Naples, FL 34114', 'naples'], ['3 Naples Ct, Marco Island', 'marco'],
  ['10 Papaya St, Goodland', 'marco'], ['100 Main St', ''], ['12345 Main St', ''], ['', ''], [null, ''],
  ['500 Oak Ave, unit 32. Elon', null], ['1 Main St, Burlington, NC 27215', null], ['1 Main St, Miami, FL 33101', null],
]) assert.equal(townOf(a), t, a);

const at = (date, hour, rain = 0, sky = 'Sunny', wind = '5 mph', temperature = 72) => ({
  startTime: `${date}T${String(hour).padStart(2, '0')}:00:00-05:00`, temperature, windSpeed: wind, shortForecast: sky, probabilityOfPrecipitation: { value: rain },
});
const D = '2026-12-29';
const day = (f = () => []) => toHours(Array.from({ length: 24 }, (_, h) => at(D, h, ...f(h))));
const on = (hours, start, duration) => forecastFor(hours, { date: D, start, duration });

const sunny = on(day(), 540, 150);
assert.deepEqual([sunny.day.bad, sunny.day.clear, sunny.job.text], [false, true, 'Sunny, 72°.']);
const wetNoon = day((h) => (h >= 13 && h < 17 ? [h === 14 ? 70 : 40, 'Showers And Thunderstorms Likely'] : []));
assert.equal(on(wetNoon).day.text, 'Thunderstorms likely, 70% between 1 PM and 5 PM.');
assert.equal(on(wetNoon, 540, 150).job.bad, false, 'morning job, dry');
assert.equal(on(wetNoon, 690, 150).job.text, 'Chance of thunderstorms, 40% between 1 PM and 2 PM.', 'the job runs into them');
assert.equal(on(wetNoon, 780, 120).job.text, 'Thunderstorms likely, 70%.', 'wet the whole job: no times');
assert.equal(on(wetNoon, 660, 120).job.bad, false, 'done at 1 PM, when it starts');
assert.equal(on(day(() => [35, 'Chance Rain Showers'])).day.text, 'Chance of rain, 35%.');
assert.equal(on(day(() => [29, 'Slight Chance Rain Showers'])).day.bad, false);
assert.equal(on(day(() => [10, 'Tropical Storm Conditions Possible'])).day.bad, true);
assert.equal(on(day(() => [0, 'Sunny', '15 to 25 mph'])).day.text, 'Wind up to 25 mph.');
assert.equal(on(day((h) => [0, 'Sunny', '5 mph', h < 9 ? 41 : 60])).day.text, 'As cold as 41°.');
assert.equal(on(day(() => [0, 'Sunny', '5 mph', 96])).day.bad, true);
const grey = on(day(() => [5, 'Mostly Cloudy'])).day;
assert.deepEqual([grey.bad, grey.clear, grey.text, grey.short], [false, false, 'Mostly cloudy, 72°.', 'Mostly cloudy, 72°']);
assert.equal(on(day(() => [5, 'Partly Sunny'])).day.clear, false);

// past the forecast, or already gone: nothing
assert.deepEqual(forecastFor(day(), { date: '2027-01-09', start: 540, duration: 150 }), { day: null, job: null });
const half = day().filter((h) => h.hour < 11);
assert.deepEqual([on(half, 540, 120).day, on(half, 540, 120).job.bad, on(half, 540, 150).job], [null, false, null], 'the last day is cut short');
const later = day().filter((h) => h.hour >= 14);
assert.deepEqual([on(later, 540, 150).job, on(later).day.bad], [null, false], 'today, this afternoon');
assert.equal(describe(day()).bad, false);

// the read: one retry, then it gives up; a good answer is kept
let calls = 0;
const answer = (url) => new Response(JSON.stringify({ properties: String(url).includes('/points/') ? { forecastHourly: 'https://api.weather.gov/gridpoints/MFL/1,2/forecast/hourly' } : { periods: [at(D, 9)] } }));
globalThis.fetch = async (url) => (++calls === 1 ? new Response('no', { status: 500 }) : answer(url));
assert.equal((await readHours('marco')).length, 1);
await readHours('marco');
assert.equal(calls, 3);
globalThis.fetch = async () => { throw new Error('down'); };
await assert.rejects(readHours('naples'));
console.log('weather.check: all passed');
