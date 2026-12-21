// node lib/policy.check.mjs: the free-change deadline the booking page, email and confirmation show.
import { freeUntil, moveTextHref, POLICY } from './policy.js';
const eq=(a,b)=>{ if(a!==b) { console.error('FAIL',a,'!=',b); process.exit(1);} };
eq(freeUntil('2026-12-28',600),'Saturday, December 26 at 10:00 AM');
eq(freeUntil('2027-01-01',780),'Wednesday, December 30 at 1:00 PM');
eq(freeUntil('2027-03-01',540),'Saturday, February 27 at 9:00 AM');
eq(freeUntil('bad',540),null);
eq(freeUntil('2026-12-28',600,24),'Sunday, December 27 at 10:00 AM');
console.log(moveTextHref('sms:2392938511','Monday, December 28, 2026 at 10:00 AM'));
console.log('ok', POLICY.version);
