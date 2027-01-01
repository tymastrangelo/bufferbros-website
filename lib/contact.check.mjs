// Self-check for the boat form's rules. Run: node lib/contact.check.mjs  (everyone in here is made up)
import assert from 'node:assert/strict';
import { checkPhone, phoneChars, checkEmail, checkLength } from './contact.js';
import { readPitch } from './server/pitch.js';

for (const p of ['2394047182', '(239) 404-7182', '+1 239.404.7182', '1-239-404-7182', '0012394047182', 'tel:+12394047182', 'cell 239-404-7182', '239-404-7182 ext 12', '\u202a+1 (239) 404\u20117182\u202c']) {
  assert.equal(checkPhone(p).value, '+12394047182', p);
  assert.equal(checkPhone(phoneChars(p)).value, '+12394047182', p);
}
assert.equal(checkPhone('416-829-4076').value, '+14168294076'); // Canada
assert.equal(checkPhone('+239-404-7182').value, '+12394047182');
assert.equal(checkPhone('+44 (0)7384 261 905').value, '+447384261905');
for (const p of [undefined, '', 'call me', 'asdf', '239', '404-7182', '123-456-7890', '1111111111', '911-404-7182', '239-104-7182', '239-555-0142', '800-404-7182', '239-4O4-71B2', '23940471821234', '+12', {}, ['2394047182']]) assert.ok(checkPhone(p).error, String(p));
assert.equal(phoneChars('239abc404 7182'), '239404 7182');

for (const e of ['pat@gmail.com', ' Pat.Lee+boat@Mail.lakeshore-homes.com ', "sean.o'dwyer@dwyerboats.ie", 'info@blueheron.yachts']) assert.equal(checkEmail(e).value, e.trim().toLowerCase());
for (const e of [undefined, '', 'none', 'pat@gmail', 'pat@@gmail.com', 'pat@gmail..com', 'pat lee@gmail.com', 'pat@gmail.com\nBcc: x@y.com', {}]) assert.ok(checkEmail(e).error, String(e));
assert.equal(checkEmail('pat@gmail.com\u200b').value, 'pat@gmail.com');
assert.equal(checkEmail('pat@gmial.com').error, 'Did you mean pat@gmail.com?');
assert.equal(checkEmail('pat@lakeshore.con').error, 'Did you mean pat@lakeshore.com?');

assert.equal(checkLength('27.5').value, 27.5);
for (const n of ['', '0', '7', '121', 'abc', undefined, {}]) assert.ok(checkLength(n).error, String(n));

const reads = (makeModel, notes, more) => readPitch({ name: 'Pat Lee', boats: [{ makeModel }], phone: '+12394047182', notes, ...more }).pitch;
const owners = [
  ['Sea Ray 270', ''],
  ['Pathfinder 2700 center console', 'Slight oxidation on the roof, wax, rust stain removal'],
  ['Grady-White 232', 'Found your website on Google. What are your services and prices? I would like a free estimate.'],
  ['Cobalt 25', 'I own a web design agency in Denver but this is for my own boat. Two coats of wax please'],
  ['Monterey 275', 'This exact boat www.boatfinderflorida.com/used/monterey-275, we just bought it'],
  ['Nautique G23', 'Last detailer charged $1,200 and left swirls. Are you insured? How long has your company been in business?'],
  ['Regal LS4', 'Can you do $20 per foot?'],
  ['Viking 48, Cabo 40', 'We are a yacht brokerage and need a detailer to prep boats before showings. Good time for a quick call?'],
  ['Pontoon', 'We run a charter business, 6 boats a month if your price works. Call me or stop by the dock'],
];
for (const [m, n] of owners) assert.equal(reads(m, n), false, n);
const pitches = [
  ['', 'Dear team, I build websites and automations. I took a close look at your website and found an error. The preview is free. Reply with Fix or Preview, or Stop and you won’t hear from me again. https://example-studio.com', { phone: '+41794382617' }],
  ['n/a', 'hey do you want more detailing jobs? we get our clients 20 booked jobs a month'],
  ['Sea Ray', 'Your Google listing is not verified. Our SEO team can help you rank higher.'],
  ['none', 'Business line of credit up to $75k for local businesses, 2 minute application'],
];
for (const [m, n, more] of pitches) assert.equal(reads(m, n, more), true, n);
console.log('contact ok');
