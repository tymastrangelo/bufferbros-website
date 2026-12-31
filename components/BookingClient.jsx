'use client';

/* Booking in three steps: 1 · your car (size, how often, extras) → 2 · a real open
   time → 3 · your details. When the catalog has standalone services (S.standalone, e.g. headlight
   restoration), step 1 opens with a service choice; a standalone one is a flat price for any car,
   so it hides how often and extras and the size becomes optional. Arriving from the homepage quote (?size&freq&date&start)
   skips straight to the details. A sticky summary (desktop) / fixed price bar (phone)
   keeps the total and the Confirm button in reach the whole time.
   Look: app/booking/booking.css (bk-* classes on the design system tokens). */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { BB } from '@/lib/site';
import { POLICY, POLICY_LINES, PLAN_POLICY_LINES, freeUntil, moveTextHref, policyHours } from '@/lib/policy';
import { addonName, addonNote, sentence, sizeName } from '@/lib/format';
import { getAttribution, trackBooking } from '@/lib/track';
import { clearClaim, getClaim, referralCode, referralOff, welcomeFor } from '@/lib/offer';
import { giftOff } from '@/lib/gift';
import { WALKUP_KEY } from '@/components/WalkupActions';
import { townOf } from '@/lib/weather';
import { quote, toggleAddon, oneOfGroup, addonFor, planPct, standaloneFor, firstVisitPrice as firstVisit } from '@/lib/quote';
import Wheel from '@/components/Wheel';
import BookingHead from '@/components/booking/Head';
import { IconCalendarBlank, IconCheck, IconCheckCircle, IconPlus, IconStar, IconWarning } from '@/components/Icons';

const fmtDur = (min) => {
  const h = Math.floor(min / 60), m = min % 60;
  if (h && m) return `${h} hr ${m} min`;
  if (h) return `${h} hr${h > 1 ? 's' : ''}`;
  return `${m} min`;
};
const fmtTime = (min) => {
  let h = Math.floor(min / 60);
  const m = min % 60;
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
};
// The business's day, not the visitor's: the 14-day grid and /api/availability both count from New York.
const todayNY = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date()); // YYYY-MM-DD
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const prettyDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${WD[new Date(y, m - 1, d, 12).getDay()]}, ${MON[m - 1]} ${d}`;
};
const MIN_FORM_MS = 3000;
const FRIEND = 'A friend or neighbor';
const HEARD = ['Google', 'Instagram', 'Facebook', 'Nextdoor', 'A friend or neighbor', 'Saw the truck', 'Other'];

// Display names as people say them (same as the homepage picker). The payload still sends size.label.
const SKELETON = Array.from({ length: 10 }, (_, i) => i);

// Error copy. `kind` says what each error is about, so it clears once that is fixed (see the effect below).
const MSG = {
  size: 'Choose your vehicle size.',
  time: 'Pick a day and an open time.',
  details: 'Add your name, mobile number, email and address.',
  taken: 'That time was just taken. Pick another.',
  failed: `The booking didn’t go through. Call or text ${BB.phone}.`,
  offline: `The booking didn’t go through. Try again, or text ${BB.phone}.`, // no answer, or not JSON
  policy: 'Tick the box to agree to the cancellation policy.',
};
// The API's own validation errors (the page checks the same things first, so these are rare), in the page's words.
const SERVER = {
  'Missing contact details': ['details', MSG.details],
  'Missing package or vehicle size': ['size', MSG.size],
  'Invalid date': ['time', MSG.time],
  'Invalid time': ['time', MSG.time],
  'Invalid email address': ['email', 'Check your email address. It should look like name@example.com.'],
  'You must agree to the cancellation policy': ['policy', MSG.policy],
  'This gift was already booked or used': ['gift', 'This gift was already booked or used.'],
};
const STEP_OF = { gift: 'step-car', size: 'step-car', time: 'step-time', details: 'step-you', email: 'step-you', policy: 'bk-policy' };

// Desktop browsers open the calendar only from their own small icon; open it from anywhere on the
// control. Phones keep their native picker (a tap on the field opens it).
const openPicker = (el, always = false) => {
  if (!always && !window.matchMedia('(pointer: fine)').matches) return;
  try { el.showPicker?.(); } catch { /* not allowed here (e.g. a cross-origin frame): the field still works */ }
};
function Step({ n, title, done, active, meta, children, id, error }) {
  return (
    <section id={id} className="bk-step" data-active={active} aria-labelledby={`${id}-title`} tabIndex={-1}>
      <div className="bk-step-head">
        <span className="bk-num" data-done={done} aria-hidden>
          {done ? <IconCheck size={15} weight="bold" /> : n}
        </span>
        <h2 id={`${id}-title`} className="h3"><span className="sr-only">Step {n}: </span>{title}</h2>
        {meta && <p className="bk-meta num">{meta}</p>}
      </div>
      {children}
      <ErrorLine error={error} className="form-error bk-step-error" />
    </section>
  );
}

function Check({ id, checked, onChange, name, note, price }) {
  return (
    <label className="bk-check">
      <input id={id} type="checkbox" checked={checked} onChange={onChange} />
      <span className="bk-box" aria-hidden><IconCheck size={14} weight="bold" /></span>
      <span className="bk-check-name">{name}</span>
      {price && <span className="bk-check-price">{price}</span>}
      {note && <span className="bk-check-note">{note}</span>}
    </label>
  );
}

function ErrorLine({ error, className = 'bk-error', quiet = false }) {
  if (!error) return null;
  return (
    <p role={quiet ? undefined : 'alert'} className={`${className} bk-in`}>
      <IconWarning size={18} weight="bold" aria-hidden />
      <span>{error}</span>
    </p>
  );
}

export default function BookingClient({ catalog: S, photo, review }) {
  const params = useSearchParams();
  // arrived from a Google ad click: the title block restates the ad (place, pay after)
  const fromAd = ['gclid', 'gbraid', 'wbraid'].some((k) => params.has(k)) || params.get('utm_source') === 'google';
  const cur = S.currency;
  const firstVisitPrice = (p) => firstVisit(S, p);

  const FREQS = useMemo(
    () => [{ id: 'onetime', name: 'One-time', desc: 'Just this once' }].concat(S.maintenance.map((m) => ({ id: m.id, name: m.name, desc: m.cadence, note: m.note }))),
    [S]
  );

  const [service, setService] = useState(S.detail.id); // the detail, or a standalone service's id
  const [sizeId, setSizeId] = useState(() => (S.sizes.some((s) => s.id === params.get('size')) ? params.get('size') : null));
  const [freq, setFreq] = useState(() => (FREQS.some((f) => f.id === params.get('freq')) ? params.get('freq') : 'onetime'));
  const [addonsRaw, setAddons] = useState([]);
  const addons = useMemo(() => oneOfGroup(addonsRaw), [addonsRaw]);
  const [showAddons, setShowAddons] = useState(false);
  const [date, setDate] = useState(() => (/^\d{4}-\d{2}-\d{2}$/.test(params.get('date') || '') ? params.get('date') : null));
  const prefillStart = useRef(params.get('start') != null ? Number(params.get('start')) : null);
  const [startMin, setStartMin] = useState(null);
  const [slotState, setSlotState] = useState({ key: null, value: null }); // open times + the day/duration they were loaded for
  const [slotsReload, setSlotsReload] = useState(0); // bumped to reload the same day (a time was just taken)
  const [contact, setContact] = useState({ name: '', phone: '', email: '', address: '', notes: '' });
  const [away, setAway] = useState(false); // not home: access and payment get planned ahead
  const [agreedPolicy, setAgreedPolicy] = useState(false); // the cancellation policy box, required to book
  const [heard, setHeard] = useState(null);
  const [friend, setFriend] = useState(''); // who sent them, so the referral reaches the dashboard
  const [error, setError] = useState(null); // { kind, msg, date, startMin, email }
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null);
  const [offer, setOffer] = useState(null); // welcome offer claimed via the email popup
  const [trap, setTrap] = useState(''); // honeypot: a hidden field only a script fills (see /api/book)
  const openedAt = useRef(null); // performance.now() when the form mounted: a submit under 3s after waits out the rest (bot trap)
  useEffect(() => { openedAt.current = performance.now(); }, []);
  useEffect(() => {
    // no 5% while a live offer pauses the welcome code, or for a referred friend (they get the $20 referral credit instead)
    const sync = () => setOffer(welcomeFor(S, getAttribution()) ? getClaim() : null);
    sync();
    window.addEventListener('bb:offer-claimed', sync);
    return () => window.removeEventListener('bb:offer-claimed', sync);
  }, [S]);
  // a friend's referral link (/r/CODE, or ?ref= when the browser keeps no storage): the credit shows in the total.
  // A walk-up card (/booking?offer=CODE from their card or Wallet pass, or the one this browser saved) takes its place while it's good.
  const [referral, setReferral] = useState(null); // { code, first_name, credit, min_price, walkup: the card's code or undefined }
  const [oldCard, setOldCard] = useState(null); // why the card in the link gives nothing: expired | booked | used | off | unknown
  useEffect(() => {
    let stale = false;
    const friend = () => {
      const code = S.loyaltyOn ? referralCode(getAttribution()) || referralCode({ last: { ref: params.get('ref') } }) : null;
      if (!code) return setReferral(null);
      fetch(`/api/referral?code=${encodeURIComponent(code)}`)
        .then((r) => r.json())
        .then((d) => { if (!stale) setReferral(d.ok ? { code, ...d.referral } : null); })
        .catch(() => {}); // no answer: the page shows full prices, /api/book still checks the code
    };
    const linked = params.get('offer');
    let saved = null;
    try { saved = localStorage.getItem(WALKUP_KEY); } catch { /* storage blocked */ }
    if (!linked && !saved) { friend(); return () => { stale = true; }; }
    fetch(`/api/walkup?code=${encodeURIComponent(linked || saved)}`)
      .then((r) => r.json())
      .then((d) => {
        if (stale) return;
        const state = d.ok ? d.card.state : 'unknown';
        setOldCard(linked && state !== 'ready' ? state : null);
        if (state === 'ready') setReferral(d.card);
        else friend();
      })
      .catch(() => { if (!stale) friend(); });
    return () => { stale = true; };
  }, [S, params]);
  // a gifted detail (/booking?gift=CODE, from the voucher page or the Wallet pass): one-time detail only, nothing else on top
  const [gift, setGift] = useState(null); // { code, from, size_id, worth, state }
  const giftParam = params.get('gift');
  useEffect(() => {
    if (!giftParam) return setGift(null);
    let stale = false;
    fetch(`/api/gift?code=${encodeURIComponent(giftParam)}`)
      .then((r) => r.json())
      .then((d) => {
        if (stale) return;
        const g = d.ok ? d.gift : { state: 'unknown' };
        setGift(g);
        if (g.state !== 'ready') return;
        setService(S.detail.id);
        setFreq('onetime');
        setSizeId((v) => v || (S.sizes.some((s) => s.id === g.size_id) ? g.size_id : null));
      })
      .catch(() => { if (!stale) setGift({ state: 'unknown' }); });
    return () => { stale = true; };
  }, [giftParam, S]);
  const hasGift = gift?.state === 'ready';
  const hasCard = !!referral?.walkup && !hasGift;
  const slotLoad = useRef(0);

  const addonQuote = useCallback((a) => addonFor(a, sizeId), [sizeId]);
  const solo = standaloneFor(S, service); // a standalone service: flat price and time, no plan, no extras
  const ready = !!(solo || sizeId); // enough to price it and look up open times
  const isPlan = !solo && freq !== 'onetime';
  const size = S.sizes.find((s) => s.id === sizeId);
  const planName = (FREQS.find((f) => f.id === freq) || {}).name;

  // one calculation, shared with /api/book (lib/quote.js): the server recomputes the same total
  const totals = useMemo(
    () => quote(S, { packageId: service, sizeId, addonIds: addons, isPlan, welcomePct: offer && !hasGift && !hasCard ? offer.pct : 0 }),
    [S, service, sizeId, isPlan, addons, offer, hasGift, hasCard],
  );

  const gOff = giftOff(gift, { price: totals.price, isPlan, solo: !!solo });
  const refOff = hasGift ? 0 : referralOff(referral, { price: totals.price, isPlan, solo: !!solo });
  const refFrom = referral?.first_name || 'your friend';
  const refLabel = referral?.walkup ? 'Your first detail offer' : `Referral from ${refFrom}`;

  /* open times for the chosen day. Times loaded for another day or duration never show: until the
     new ones arrive the list reads as loading (no one-frame flash of the old day). */
  const slotKey = ready && date ? `${solo ? service : sizeId}|${date}|${totals.minutes}|${slotsReload}` : null; // a standalone's size changes nothing
  const slots = slotState.key === slotKey ? slotState.value : slotKey ? 'loading' : null;
  useEffect(() => {
    setStartMin(null);
    if (!slotKey) return setSlotState({ key: null, value: null });
    const my = ++slotLoad.current;
    setSlotState({ key: slotKey, value: 'loading' });
    fetch(`/api/availability?date=${date}&duration=${totals.minutes}`)
      .then((r) => r.json())
      .then((d) => {
        if (my !== slotLoad.current) return;
        if (!d.ok) throw new Error(d.error);
        setSlotState({ key: slotKey, value: d.slots, closed: d.closed });
        // honor the time picked on the homepage, if it's still open
        if (prefillStart.current != null && d.slots.some((s) => s.min === prefillStart.current)) setStartMin(prefillStart.current);
        prefillStart.current = null;
      })
      .catch(() => my === slotLoad.current && setSlotState({ key: slotKey, value: 'error' }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slotKey]);

  // The day's forecast where the car is, said only when it isn't sunny and clear. Marco Island until the address says Naples.
  // No answer, or a day past the forecast: nothing shows, and booking never waits for it.
  const town = townOf(contact.address);
  const wxKey = date && town !== null ? `town=${town || 'marco'}&date=${date}` : null;
  const [wxState, setWx] = useState({ key: null, value: null });
  const wx = wxState.key === wxKey ? wxState.value : null;
  useEffect(() => {
    if (!wxKey) return;
    let stale = false;
    fetch(`/api/weather?${wxKey}`)
      .then((r) => r.json())
      .then((d) => { if (!stale) setWx({ key: wxKey, value: d.ok && d.day && !d.day.clear ? { place: d.place, ...d.day } : null }); })
      .catch(() => {});
    return () => { stale = true; };
  }, [wxKey]);

  const dateChips = useMemo(() => {
    const [y, m, d] = todayNY().split('-').map(Number);
    return Array.from({ length: 14 }, (_, i) => {
      const t = new Date(Date.UTC(y, m - 1, d + i, 12)); // calendar maths in UTC: no DST or local-clock drift
      return { iso: t.toISOString().slice(0, 10), top: i === 0 ? 'Today' : WD[t.getUTCDay()], wd: WD[t.getUTCDay()], day: t.getUTCDate(), mon: MON[t.getUTCMonth()] };
    });
  }, []);

  // no `behavior`: html's scroll-behavior (smooth, instant under reduced motion) decides
  const scrollTo = (id) => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
  const detailsFilled = ['name', 'phone', 'email', 'address'].every((k) => contact[k].trim());
  const fromPrice = Math.min(...S.sizes.map((s) => (S.detail.pricing[s.id] || {}).price || 0)); // display only, before a size is picked
  const priceText = ready ? (totals.price > 0 ? `${cur}${totals.price - refOff - gOff}` : 'Quoted on site') : `From ${cur}${isPlan ? firstVisitPrice(fromPrice) : fromPrice}`;

  // An error clears as soon as what it is about is fixed; a server error once the day or time changes.
  useEffect(() => {
    setError((er) => {
      if (!er) return er;
      const fixed = er.kind === 'size' ? ready
        : er.kind === 'time' ? !!date && startMin != null
        : er.kind === 'details' ? detailsFilled
        : er.kind === 'email' ? contact.email.trim() !== er.email
        : er.kind === 'gift' ? false
        : date !== er.date || startMin !== er.startMin;
      return fixed ? null : er;
    });
  }, [ready, date, startMin, detailsFilled, contact.email]);

  function fail(kind, msg, at, start = startMin) {
    setError({ kind, msg, at, date, startMin: start, email: contact.email.trim() });
    if (at) {
      scrollTo(at);
      requestAnimationFrame(() => document.getElementById(at)?.focus({ preventScroll: true }));
    }
  }

  async function submit(e) {
    e?.preventDefault();
    setError(null);
    if (!ready) return fail('size', MSG.size, 'step-car');
    if (!date || startMin == null) return fail('time', MSG.time, 'step-time');
    if (!detailsFilled) return fail('details', MSG.details, 'step-you');
    if (!agreedPolicy) return fail('policy', MSG.policy, 'bk-policy');

    const packageName = solo ? sentence(solo.name) : S.detail.name + (isPlan ? ` (${planName} plan)` : '');
    const attr = getAttribution() || {};
    if (referral && !referralCode(attr)) attr.last = { ...attr.last, ref: referral.code };
    const payload = {
      name: contact.name.trim(),
      email: contact.email.trim(),
      phone: contact.phone.trim(),
      address: contact.address.trim(),
      notes: [away && 'Customer will not be home: plan access and payment ahead.', contact.notes.trim()].filter(Boolean).join('\n'),
      packageId: service,
      freq: isPlan ? freq : 'onetime',
      packageName,
      sizeId: size ? size.id : null,
      sizeLabel: size ? size.label : null,
      addons: (solo ? [] : addons).map((id) => {
        const a = S.addons.find((x) => x.id === id);
        return { id: a.id, name: a.name, price: addonQuote(a).price || 0 };
      }),
      date,
      startMin,
      durationMin: totals.minutes,
      price: totals.price || 0,
      agreedTerms: true, // booking is the agreement (the line under Confirm); /api/book still requires it
      agreedPolicy: POLICY.version, // the ticked cancellation policy box; /api/book records it on the appointment
      attribution: { ...attr, heard: heard === FRIEND && friend.trim() ? `${heard}: ${friend.trim().slice(0, 80)}` : heard },
      giftCode: hasGift ? gift.code : undefined, // checked again and claimed by the server
      walkupCode: hasCard ? referral.walkup : undefined, // same
      offerCode: offer && totals.discount > 0 ? offer.code : null, // the server claims it for the booking email only
      bb_hp: trap,
    };

    setSubmitting(true);
    try {
      // Bot trap: no person finishes the form in under 3 seconds. A fast returning customer just waits out the rest.
      const wait = MIN_FORM_MS - (performance.now() - (openedAt.current ?? 0));
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      const res = await fetch('/api/book', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) }).catch(() => null);
      const data = res && (await res.json().catch(() => null));
      if (data && data.ok) {
        const gave = data.giftOff || 0; // paid for by whoever gave the gift
        const off = data.referralOff || 0; // the server's word on the referral (new customers only)
        const paid = (Number.isFinite(data.price) ? data.price : totals.price || 0) - off; // what they pay
        if (data.id) trackBooking({ value: paid, id: data.id }); // no id = the honeypot's pretend success
        if (data.welcomeApplied || data.offerInvalid) clearClaim(); // used up or gone: stop showing it
        // the page showed a welcome discount the server did not give: show the real total on the confirmation
        setConfirmed({ when: data.when, packageName, freeUntil: freeUntil(date, startMin, policyHours(isPlan)), plan: isPlan, off, offLabel: data.walkupOff ? 'Your first detail offer' : `Referral from ${refFrom}`, gave, giftFrom: gift?.from, refused: refOff > 0 && !off && !!data.referralRefused, ...((off > 0 || gave > 0 || refOff > 0 || (totals.discount > 0 && !data.welcomeApplied)) && Number.isFinite(data.price) ? { total: paid - gave } : {}) });
        window.scrollTo({ top: 0 });
      } else if (data && SERVER[data.error]?.[0] === 'gift') {
        setGift({ ...gift, state: 'used' });
        fail('gift', SERVER[data.error][1], 'step-car');
      } else if (res && res.status === 409) {
        setSlotsReload((n) => n + 1); // the slot effect clears the taken time and reloads the day
        fail('server', MSG.taken, 'step-time', null);
      } else if (data && SERVER[data.error]) {
        const [kind, msg] = SERVER[data.error];
        fail(kind, msg, STEP_OF[kind]);
      } else {
        fail('server', data ? MSG.failed : MSG.offline);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmed) {
    return (
      <section className="section bk-done" aria-labelledby="bk-done-title">
        <div className="container split items-start">
          <div className="bk-in">
            <IconCheckCircle size={44} weight="fill" className="bk-done-icon" aria-hidden />
            <h1 id="bk-done-title" className="display mt-5">You&rsquo;re booked</h1>
            <p className="lede mt-4 num">{confirmed.when}</p>
            <dl className="bk-dl">
              {[
                [solo ? 'Service' : 'Detail', confirmed.packageName],
                ...(size ? [['Vehicle', sizeName(size)]] : []),
                ['Where', contact.address.trim()],
                ['Confirmation to', contact.email.trim()],
                ...(confirmed.gave > 0 ? [[`Gift from ${confirmed.giftFrom}`, `-${cur}${confirmed.gave}`]] : []),
                ...(confirmed.off > 0 ? [[confirmed.offLabel, `-${cur}${confirmed.off}`]] : []),
                ...(confirmed.total != null ? [[confirmed.gave > 0 ? 'You pay' : 'Estimated total', `${cur}${confirmed.total}`]] : []),
              ].map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            {confirmed.refused && <p className="mt-6 measure">{hasCard ? 'The offer' : 'The referral credit'} is for new customers, so it isn&rsquo;t on this booking.</p>}
            <p className="mt-6 measure">The time is an arrival window. {confirmed.gave > 0 && !confirmed.total ? `It’s paid for, thanks to ${confirmed.giftFrom}.` : 'You pay after the detail: card, Zelle, Venmo or cash.'}</p>
            {confirmed.freeUntil && (
              <p className="mt-2 measure num">
                Free to move or cancel until {confirmed.freeUntil}.{' '}
                {confirmed.plan ? `After that, your first late cancel in any 3 months is free and the next ones cost ${POLICY.feePct}% of the visit.` : `After that, a cancel costs ${POLICY.feePct}% of the job.`}
              </p>
            )}
            <p className="mt-2 measure num">To change anything, text {BB.phone}.</p>
            <div className="bk-done-actions">
              <a href={moveTextHref(BB.smsHref, confirmed.when)} className="btn btn-outline">Text us to move it</a>
              <Link href="/" className="link">Back to home</Link>
            </div>
          </div>
          {photo}
        </div>
      </section>
    );
  }

  const when = date && startMin != null ? `${prettyDate(date)} at ${fmtTime(startMin)}` : null;
  const laterDate = date && !dateChips.some((c) => c.iso === date);
  const timesStatus = !ready ? MSG.size : !date ? MSG.time : null; // what the open times wait for
  const timesLoading = slots === 'loading';
  const confirmLabel = submitting ? <><Wheel size={18} /> Booking…</> : 'Confirm booking';

  return (
    <div className="bk-app">
      <section className="section bk">
        <div className="container">
          {fromAd ? (
            <>
              <h1 className="display">Book a detail</h1>
              <span className="rule" aria-hidden />
              <p className="lede">Mobile detailing in Marco Island and south Naples, seven days a week. Pay after the detail.</p>
            </>
          ) : <BookingHead />}
          <p className="flex flex-wrap items-center gap-x-5 mt-3 text-[0.9375rem] leading-snug text-fg">
            <span className="inline-flex items-center gap-2.5">
              <span className="stars" aria-hidden>{[0, 1, 2, 3, 4].map((n) => <IconStar key={n} size={15} weight="fill" />)}</span>
              <span className="num">{S.google.rating} on Google</span>
            </span>
            <span className="num">
              {/* phones: one line with the rating (the number shows from 640px) */}
              <a href={BB.phoneHref} className="link px-2.5 -mx-2.5" aria-label={`Call ${BB.phone}`}>Call</a> or{' '}
              <a href={BB.smsHref} className="link px-2.5 -mx-2.5" aria-label={`Text ${BB.phone}`}>text<span className="hidden sm:inline"> {BB.phone}</span></a>
            </span>
          </p>

          <form onSubmit={submit} className="bk-grid">
            {/* honeypot: off-screen, not display:none, so a bot that reads the markup fills it */}
            <input type="text" name="bb_hp" className="bk-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" data-1p-ignore data-lpignore="true"
                   value={trap} onChange={(e) => setTrap(e.target.value)} />
            <div className="bk-steps min-w-0">
              {/* 1 · CAR */}
              <Step n="1" id="step-car" title="Your car" error={error?.at === 'step-car' ? error.msg : null} done={ready} active={!ready}>
                {gift && (
                  <p className="bk-plan bk-ref bk-in num" role="status">
                    {hasGift ? <><strong>{gift.from} got you this one.</strong> It covers {cur}{gift.worth}. A bigger car or extras, you just pay the difference.</>
                      : <>{gift.state === 'unknown' ? 'We couldn’t open that gift.' : 'That gift was already booked or used.'} <a href={BB.smsHref} className="link">Text us</a> if that&rsquo;s not right. Booking here now is at the normal price.</>}
                  </p>
                )}
                {oldCard && !gift && (
                  <p className="bk-plan bk-ref bk-in num" role="status">
                    {{ expired: 'That offer ran out.', unknown: 'We couldn’t open that offer.', off: 'That offer isn’t active any more.' }[oldCard] || 'That offer was already booked or used.'}{' '}
                    <a href={BB.smsHref} className="link">Text us</a> if that&rsquo;s not right.
                  </p>
                )}
                {hasCard && (
                  <p className="bk-plan bk-ref bk-in num">
                    <strong>{cur}{referral.credit} off your first detail.</strong>{' '}
                    {solo ? 'It’s for a full detail, so it isn’t on this one.'
                      : isPlan ? `With a plan, the first visit is already ${planPct(S)}% off instead.`
                      : 'It’s in your total.'}
                  </p>
                )}
                {referral && !hasGift && !hasCard && (
                  <p className="bk-plan bk-ref bk-in num">
                    <strong>{referral.first_name || 'A friend'} sent you.</strong>{' '}
                    {solo ? `The ${cur}${referral.credit} off is for a full detail.`
                      : isPlan ? `Your ${cur}${referral.credit} comes off a later plan visit, since the first is already ${planPct(S)}% off.`
                      : `${cur}${referral.credit} comes off your first detail.`}
                  </p>
                )}
                {S.standalone.length > 0 && !hasGift && (
                  <div>
                    <p className="label" id="svc-label">Service</p>
                    {/* one column per service: .bk-seg's own columns are sized for the four "How often" options */}
                    <div className="bk-seg" role="radiogroup" aria-labelledby="svc-label" style={{ gridTemplateColumns: `repeat(${S.standalone.length + 1}, minmax(0, 1fr))` }}>
                      {[S.detail, ...S.standalone].map((o) => (
                        <label key={o.id} className="bk-opt">
                          <input type="radio" name="service" checked={o.id === service} onChange={() => setService(o.id)} />
                          <span className="bk-mark" aria-hidden><IconCheck size={14} weight="bold" /></span>
                          {o === S.detail ? o.name : sentence(o.name)}
                        </label>
                      ))}
                    </div>
                    {solo && <p className="bk-plan bk-in"><strong className="num">{cur}{solo.price}</strong>. {addonNote(solo.note)}</p>}
                  </div>
                )}

                <div className={S.standalone.length > 0 && !hasGift ? 'bk-group' : undefined}>
                  {solo && <p className="label">Vehicle size <span className="bk-hint">Optional</span></p>}
                  <div className="bk-sizes" role="radiogroup" aria-label="Vehicle size">
                    {S.sizes.map((s) => {
                      const p = (S.detail.pricing[s.id] || {}).price;
                      return (
                        <label key={s.id} className="bk-size">
                          {/* Picking a car never moves the page: "How often" and the add-ons sit right below it. */}
                          <input type="radio" name="size" checked={s.id === sizeId} onChange={() => setSizeId(s.id)} />
                          <span className="bk-mark" aria-hidden><IconCheck size={14} weight="bold" /></span>
                          <span className="bk-size-name">{sizeName(s)}</span>
                          <span className="bk-size-note">{s.note}</span>
                          {!solo && <span className="bk-size-price">{cur}{isPlan ? firstVisitPrice(p) : p}</span>}
                        </label>
                      );
                    })}
                  </div>
                </div>

                {!solo && <>
                {!hasGift && <div className="bk-group">
                  <p className="label" id="freq-label">How often</p>
                  <div className="bk-seg" role="radiogroup" aria-labelledby="freq-label">
                    {FREQS.map((f) => (
                      <label key={f.id} className="bk-opt">
                        <input type="radio" name="freq" checked={f.id === freq} onChange={() => setFreq(f.id)} />
                        <span className="bk-mark" aria-hidden><IconCheck size={14} weight="bold" /></span>
                        {sentence(f.name)}
                      </label>
                    ))}
                  </div>
                  {isPlan && (
                    <p className="bk-plan bk-in">
                      Your first visit is a full detail at {planPct(S)}% off. Each visit after costs less than a one-time detail, and we set the rate with you that day.
                    </p>
                  )}
                </div>}

                <div className="bk-group">
                  {!showAddons && addons.length === 0 ? (
                    <button type="button" className="link bk-more" onClick={() => setShowAddons(true)}>
                      <IconPlus size={16} weight="bold" aria-hidden /> Add extras
                    </button>
                  ) : (
                    <div className="bk-in">
                      <p className="label" id="extras-label">Extras</p>
                      <div className="bk-list" role="group" aria-labelledby="extras-label">
                        {S.addons.map((a) => {
                          const on = addons.includes(a.id);
                          const p = addonQuote(a).price;
                          return (
                            <Check key={a.id} checked={on} onChange={() => setAddons(toggleAddon(addons, a.id))}
                                   name={addonName(a.name)} note={addonNote(a.note)} price={p > 0 ? `+${cur}${p}` : ''} />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
                </>}
              </Step>

              {/* 2 · TIME */}
              <Step n="2" id="step-time" title="Day and time" error={error?.at === 'step-time' ? error.msg : null} done={startMin != null} active={ready && startMin == null}
                    meta={ready && totals.minutes ? `About ${fmtDur(totals.minutes)}` : null}>
                <div className="bk-days" role="group" aria-label="Day">
                  {dateChips.map((c) => (
                    <button key={c.iso} type="button" className="bk-day" aria-disabled={!ready || undefined} aria-pressed={date === c.iso}
                            aria-label={`${c.top} ${c.day} ${c.mon}${c.top === 'Today' ? `, ${c.wd}` : ''}`} onClick={() => ready && setDate(c.iso)}>
                      <span className="bk-day-top">{c.top}</span>
                      <span className="bk-day-num">{c.day}</span>
                      <span className="bk-day-mon">{c.mon}</span>
                    </button>
                  ))}
                </div>
                <label className="bk-later" data-on={laterDate || undefined} aria-disabled={!ready || undefined}>
                  <IconCalendarBlank size={18} aria-hidden />
                  {laterDate ? prettyDate(date) : 'Pick a later date'}
                  <input type="date" min={dateChips[0].iso} aria-label="Pick a later date" disabled={!ready}
                         onClick={(e) => openPicker(e.currentTarget)}
                         onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPicker(e.currentTarget, true); } }}
                         onChange={(e) => e.target.value && setDate(e.target.value)} />
                </label>

                {wx && (
                  <p className="bk-note bk-wx bk-in num" role="status">
                    <strong>{prettyDate(date)} {wx.place}:</strong> {wx.text}
                    {wx.bad && ' If the weather gets in the way, we’ll move you to another day for free.'}
                  </p>
                )}

                <div className="bk-times-head">
                  <p className="label" id="times-label">Open times</p>
                  {slots === 'loading' && <Wheel size={20} />}
                </div>
                <div className="bk-times-body" aria-live="polite">
                  {timesStatus && <p className="bk-status bk-in">{timesStatus}</p>}
                  {!timesStatus && timesLoading && (
                    <div className="bk-times" aria-hidden>
                      {SKELETON.map((i) => <span key={i} className="bk-ph" data-loading />)}
                    </div>
                  )}
                  {slots === 'error' && (
                    <p className="bk-note bk-in">
                      Open times didn&rsquo;t load. <a href={BB.smsHref} className="link num">Text {BB.phone}</a> and we&rsquo;ll book you.
                    </p>
                  )}
                  {Array.isArray(slots) && slots.length === 0 && (
                    <p className="bk-note bk-in">
                      {slotState.closed ? `We’re closed on ${slotState.closed}.` : 'That day is full.'} <a href={BB.smsHref} className="link num">Text {BB.phone}</a>
                    </p>
                  )}
                  {Array.isArray(slots) && slots.length > 0 && (
                    <div className="bk-times bk-in" role="group" aria-labelledby="times-label">
                      {slots.map((s) => (
                        <button key={s.min} type="button" className="bk-time" aria-pressed={startMin === s.min}
                                onClick={() => {
                                  setStartMin(s.min);
                                  scrollTo('step-you');
                                  if (!contact.name) document.getElementById('f-name')?.focus({ preventScroll: true }); // same tap: a phone opens its keyboard on the next field
                                }}>
                          {startMin === s.min && <IconCheck size={14} weight="bold" aria-hidden />}
                          {s.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </Step>

              {/* 3 · YOU */}
              <Step n="3" id="step-you" title="Your details" error={error?.at === 'step-you' ? error.msg : null} done={detailsFilled} active={ready && startMin != null && !detailsFilled}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5">
                  <div>
                    <label className="label" htmlFor="f-name">Name</label>
                    <input id="f-name" name="name" className="field" autoComplete="name" enterKeyHint="next" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="label" htmlFor="f-phone">Mobile number</label>
                    <input id="f-phone" name="phone" type="tel" inputMode="tel" className="field" autoComplete="tel" enterKeyHint="next" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="f-email">Email <span className="bk-hint">for the confirmation</span></label>
                    <input id="f-email" name="email" type="email" inputMode="email" className="field" autoComplete="email" autoCapitalize="off" spellCheck={false} enterKeyHint="next" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="f-address">Where is the car?</label>
                    <input id="f-address" name="address" className="field" autoComplete="street-address" placeholder="Street address, city" aria-describedby="f-address-water" value={contact.address} onChange={(e) => setContact({ ...contact, address: e.target.value })} />
                    {/* Owner, Dec 2026: water is required and never brought; power can be */}
                    <p id="f-address-water" className="bk-fact">
                      We need a spigot outside at the address. If there&rsquo;s no outlet, we bring our own power.
                      <span className="block mt-1">No spigot? <a href={BB.smsHref} className="link num">Text {BB.phone}</a> before booking.</span>
                    </p>
                  </div>
                  <div className="sm:col-span-2 bk-list">
                    <Check id="f-away" checked={away} onChange={(e) => setAway(e.target.checked)}
                           name="I won’t be home" note="We’ll plan access and payment with you ahead of time." />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="f-notes">Anything we should know? <span className="bk-hint">Optional</span></label>
                    <textarea id="f-notes" className="field" rows={2} placeholder="Make and model, gate code, where to park" value={contact.notes} onChange={(e) => setContact({ ...contact, notes: e.target.value })} />
                  </div>
                </div>

                <div className="bk-group">
                  <p className="label" id="heard-label">How did you hear about us? <span className="bk-hint">Optional</span></p>
                  <div className="bk-chips" role="group" aria-labelledby="heard-label">
                    {HEARD.map((h) => (
                      <button key={h} type="button" className="bk-chip" onClick={() => setHeard(heard === h ? null : h)} aria-pressed={heard === h}>
                        {heard === h && <IconCheck size={14} weight="bold" aria-hidden />}
                        {h}
                      </button>
                    ))}
                  </div>
                  {heard === FRIEND && (
                    <div className="bk-in mt-4 max-w-sm">
                      <label className="label" htmlFor="f-friend">Who sent you? <span className="bk-hint">So we can thank them</span></label>
                      <input id="f-friend" className="field" autoComplete="off" placeholder="Their name" value={friend} onChange={(e) => setFriend(e.target.value)} />
                    </div>
                  )}
                </div>
              </Step>
            </div>

            {/* SUMMARY: sticky beside the form on desktop; under it on phones, where the bar holds the button */}
            <aside className="bk-summary" aria-labelledby="bk-sum-title">
              <h2 id="bk-sum-title" className="h3">Your appointment</h2>
              <dl className="bk-dl">
                {[
                  ...(solo ? [['Service', sentence(solo.name)]] : [['Detail', S.detail.name]]),
                  ...(!solo || size ? [['Vehicle', size ? sizeName(size) : null]] : []),
                  ...(solo || hasGift ? [] : [['How often', sentence(planName)]]),
                  ...(!solo && addons.length ? [['Extras', addons.map((id) => addonName((S.addons.find((a) => a.id === id) || {}).name)).join(', ')]] : []),
                  ...(totals.minutes ? [['Takes about', fmtDur(totals.minutes)]] : []),
                  ...(totals.discount ? [[`Welcome offer (${offer.pct}% off)`, `-${cur}${totals.discount}`]] : []),
                  ...(gOff > 0 ? [[`Gift from ${gift.from}`, `-${cur}${gOff}`]] : []),
                  ...(refOff > 0 ? [[refLabel, `-${cur}${refOff}`]] : []),
                  ['When', when || (date ? prettyDate(date) : null)],
                  ...(wx ? [['Forecast', wx.short]] : []),
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd data-empty={!v || undefined}>{v || 'Not chosen'}</dd>
                  </div>
                ))}
              </dl>
              <div className="bk-total-row">
                <span>{isPlan ? 'First visit' : 'Total'}</span>
                <span className="bk-total">{priceText}</span>
              </div>
              <p className="bk-pay">{gOff > 0 && gOff >= totals.price ? `${gift.from} already paid for it.` : 'Nothing is charged now. Pay after the detail by card, Zelle, Venmo or cash.'}</p>
              <div id="bk-policy" className="bk-policy" tabIndex={-1} aria-labelledby="bk-policy-title">
                <p id="bk-policy-title" className="bk-policy-title">Cancellation policy</p>
                <ul className="bk-policy-list">
                  {(isPlan ? PLAN_POLICY_LINES : POLICY_LINES).map((l) => <li key={l}>{l}</li>)}
                </ul>
                <div className="bk-list mt-3">
                  <Check id="f-policy" checked={agreedPolicy} onChange={(e) => { setAgreedPolicy(e.target.checked); if (e.target.checked && error?.kind === 'policy') setError(null); }}
                         name="I agree to the cancellation policy" />
                </div>
              </div>
              <ErrorLine error={error?.msg} />
              <button type="submit" disabled={submitting} className="btn btn-primary btn-block bk-confirm">
                {confirmLabel}
              </button>
              <p className="bk-pay">By booking you agree to our <Link href="/terms" target="_blank" className="link">terms</Link>.</p>
              <p className="bk-terms-note">{"We inspect the car before and after. We aren't liable for damage that was already there, and the price can change if the car needs more than the detail covers."}</p>
              {review && (
                <figure className="m-0 mt-6 pt-5 border-t border-line">
                  <span className="stars" aria-hidden>{[0, 1, 2, 3, 4].map((n) => <IconStar key={n} size={13} weight="fill" />)}</span>
                  <blockquote className="m-0 mt-2 text-[0.9375rem] leading-normal text-fg">{review.body}</blockquote>
                  <figcaption className="mt-1.5">{review.author}, on Google</figcaption>
                </figure>
              )}
            </aside>
          </form>
        </div>
      </section>

      {/* PRICE BAR (phone) */}
      <div className="lg:hidden action-bar bk-bar">
        {/* the three steps as thirds of the bar's top edge: blue once done */}
        <div className="absolute inset-x-0 -top-px flex gap-0.5" aria-hidden>
          {[ready, startMin != null, detailsFilled].map((d, i) => (
            <span key={i} className={`h-0.5 flex-1 transition-colors duration-300 ${d ? 'bg-accent' : 'bg-line-strong'}`} />
          ))}
        </div>
        <ErrorLine error={error?.msg} quiet={!!error?.at} />
        <div className="bk-bar-row">
          <div className="leading-tight min-w-0">
            <p className="bk-bar-when truncate">{when || (isPlan ? 'First visit' : 'Total')}</p>
            <p className="bk-total truncate">{priceText}</p>
          </div>
          <button type="button" disabled={submitting} onClick={submit} className="btn btn-primary shrink-0">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
