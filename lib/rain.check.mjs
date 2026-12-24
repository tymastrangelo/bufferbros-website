// node lib/rain.check.mjs
import assert from 'node:assert/strict';
import { dryThrough, rainedAndStopped, readRain } from './rain.js';

const now = new Date('2027-01-08T15:05:00Z'); // Friday, 10:05 AM on Marco
const at = (hoursAgo, textDescription, weather) => ({ timestamp: new Date(+now - hoursAgo * 3600e3).toISOString(), textDescription, presentWeather: weather ? [{ weather }] : [] });
const clear = [at(0.3, 'Clear'), at(1.2, 'Mostly Cloudy')];
assert.equal(rainedAndStopped([[...clear, at(9, 'Light Rain'), at(10, 'Thunderstorms and Rain')], []], now), true);
assert.equal(rainedAndStopped([[...clear, at(9, 'Cloudy', 'rain'), at(10, '', 'rain')]], now), true);
assert.equal(rainedAndStopped([[...clear, at(9, 'Light Rain')]], now), false, 'one stray report');
assert.equal(rainedAndStopped([[at(0.3, 'Light Rain'), at(9, 'Rain'), at(10, 'Rain')]], now), false, 'still raining');
assert.equal(rainedAndStopped([[...clear, at(9, 'Rain'), at(10, 'Rain')], [at(0.5, 'Rain')]], now), false, 'still raining in Naples');
assert.equal(rainedAndStopped([[...clear, at(30, 'Rain'), at(31, 'Rain')]], now), false, 'older than a day');
assert.equal(rainedAndStopped([[at(9, 'Rain'), at(10, 'Rain')]], now), false, 'no fresh report');
assert.equal(rainedAndStopped([[...clear, at(9, 'Showers in Vicinity'), at(10, 'Showers in Vicinity')]], now), false);
assert.equal(rainedAndStopped([[], []], now), false);

const day = (n, isDaytime, value, shortForecast = 'Sunny') => {
  const s = new Date(Date.UTC(2027, 0, 8 + n, isDaytime ? 11 : 23));
  return { startTime: s.toISOString(), endTime: new Date(+s + 12 * 3600e3).toISOString(), isDaytime, probabilityOfPrecipitation: { value }, shortForecast };
};
const run = (...chances) => chances.flatMap(([d, n], i) => [day(i, true, d), day(i, false, n)]);
assert.equal(dryThrough(run([0, null], [10, 0], [20, 10], [60, 60]), now), '2027-01-10');
assert.equal(dryThrough(run([0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]), now), '2027-01-12', '4 days at most');
assert.equal(dryThrough(run([0, 0], [50, 0], [0, 0]), now), null, 'rain tomorrow');
assert.equal(dryThrough(run([40, 0], [0, 0]), now), null, 'rain later today');
assert.equal(dryThrough(run([0, 0], [0, 40], [0, 0]), now), '2027-01-09');
assert.equal(dryThrough([day(0, true, 0), day(0, false, 0), day(1, true, null, 'Chance Rain Showers')], now), null, 'words beat a missing number');
assert.equal(dryThrough([], now), null);

// the whole read, against answers shaped like the service's
const answers = (obs, periods) => async (url) => {
  const u = String(url);
  const body = u.includes('/observations') ? { features: obs.map((properties) => ({ properties })) }
    : u.includes('/points/') ? { properties: { forecast: 'https://api.weather.gov/gridpoints/MFL/1,2/forecast' } } : { properties: { periods } };
  return new Response(JSON.stringify(body));
};
globalThis.fetch = answers([...clear, at(9, 'Rain'), at(10, 'Rain')], run([0, 0], [0, 0], [70, 70]));
assert.equal((await readRain(now)).dry, '2027-01-09');
globalThis.fetch = answers(clear, run([0, 0], [0, 0]));
const calm = await readRain(now);
assert.deepEqual([calm.dry, calm.saw.rained, calm.saw.through], [null, false, '2027-01-09'], 'it never rained');
globalThis.fetch = async () => new Response('no', { status: 503 });
await assert.rejects(readRain(now));
console.log('rain.check: all passed');
