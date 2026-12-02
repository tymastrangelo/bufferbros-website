// Runnable check for the opening-hours helpers: `node lib/hours.check.mjs`
import assert from 'node:assert/strict';
import { buildHours } from './hours.js';

const d = (day, open, close, extra = {}) => ({ day, open, close, ...extra });
const mk = (days) => JSON.stringify({ days, text: [], syncedAt: 'x' });
const sum = (days) => buildHours(mk(days)).summary;

const all = [0, 1, 2, 3, 4, 5, 6].map((n) => d(n, '08:00', '18:00'));
assert.equal(sum(all), 'Open every day, 8 AM to 6 PM');
const h = buildHours(mk(all));
assert.equal(h.spec.length, 7);
assert.deepEqual(h.spec[1], { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Monday', opens: '08:00', closes: '18:00' });

// weekday/weekend split and a closed day
assert.equal(sum([1, 2, 3, 4, 5].map((n) => d(n, '08:00', '18:00')).concat(d(6, '09:00', '14:00'))),
  'Monday to Friday, 8 AM to 6 PM. Saturday, 9 AM to 2 PM. Closed Sunday.');
assert.equal(sum([2, 3, 4, 5].map((n) => d(n, '08:30', '17:00'))), 'Tuesday to Friday, 8:30 AM to 5 PM. Closed Monday, Saturday and Sunday.');
assert.equal(sum([6, 0].map((n) => d(n, '09:00', '14:00'))), 'Saturday and Sunday, 9 AM to 2 PM. Closed Monday, Tuesday, Wednesday, Thursday and Friday.');

// two periods in a day
assert.equal(sum([d(1, '08:00', '12:00'), d(1, '14:00', '18:00')]), 'Monday, 8 AM to 12 PM and 2 PM to 6 PM. Closed Tuesday, Wednesday, Thursday, Friday, Saturday and Sunday.');
assert.equal(buildHours(mk([d(1, '08:00', '12:00'), d(1, '14:00', '18:00')])).spec.length, 2);

// crossing midnight: spec is split so closes is after opens
const night = buildHours(mk([d(5, '20:00', '02:00', { closeDay: 6 })]));
assert.equal(night.summary.startsWith('Friday, 8 PM to 2 AM.'), true);
assert.deepEqual(night.spec.map((s) => [s.dayOfWeek, s.opens, s.closes]), [['Friday', '20:00', '23:59'], ['Saturday', '00:00', '02:00']]);

// 24 hours
const full = buildHours(mk([0, 1, 2, 3, 4, 5, 6].map((n) => ({ day: n, allDay: true }))));
assert.equal(full.summary, 'Open 24 hours');
assert.deepEqual(full.spec[0], { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: '00:00', closes: '23:59' });

// missing or invalid: null, so callers fall back
for (const bad of [undefined, null, '', 'nope', '{}', '{"days":[]}', mk([d(9, '08:00', '18:00')]), mk([d(1, '8am', '6pm')]), 7]) assert.equal(buildHours(bad), null);
console.log('hours.check: ok');
