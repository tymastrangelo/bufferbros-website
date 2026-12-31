'use client';

/* "Get 5% off your first detail" email capture. Opens once per visitor after ~12s,
   half a page of scroll, or (desktop) when the cursor heads for the tab bar; any
   "Get the code" link opens it on demand. Never interrupts booking, the
   link-in-bio page, or a landing from a paid ad click. Esc, the scrim, and "No thanks" all close it.
   While a live offer (dashboard, Marketing → Offers) has its popup on, the popup carries that
   offer instead, once per offer; an offer that pauses the welcome code turns the 5% one off. */
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { OFFER, getClaim, markSeen, offerOn, setClaim, shouldAutoOpen, welcomeFor } from '@/lib/offer';
import { getAttribution } from '@/lib/track';
import { IconCheck, IconWarning, IconX } from '@/components/Icons';
import Wheel from '@/components/Wheel';

export default function OfferPopup({ offer, loyaltyOn, photo }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle'); // idle | sending | done | error
  const [error, setError] = useState('');
  const input = useRef(null);
  const quiet = pathname === '/booking' || pathname === '/connect' || pathname.startsWith('/card') || pathname.startsWith('/r/') || pathname.startsWith('/gift') || pathname.startsWith('/o/') || pathname.startsWith('/offer/');
  // Which popup, checked against today's date each time: the live offer's, else the welcome one, else none.
  // No welcome one for a referred friend: they get the $20 referral credit instead of the 5%.
  const mode = useCallback(() => (offerOn(offer) && offer.popup ? 'offer' : welcomeFor({ offer, loyaltyOn }, getAttribution()) ? 'welcome' : null), [offer, loyaltyOn]);
  const season = mode() === 'offer';

  // on-demand opening (promo bar, links)
  useEffect(() => {
    const show = () => {
      const m = mode();
      if (!m) return;
      if (m === 'welcome' && getClaim()) setState('done');
      setOpen(true);
    };
    window.addEventListener('bb:offer-open', show);
    return () => window.removeEventListener('bb:offer-open', show);
  }, [mode]);

  // automatic opening, once. Never on a page opened from a paid ad click: that visitor came to see prices or book.
  useEffect(() => {
    const m = mode();
    const seenKey = m === 'offer' ? offer.id : null;
    const paid = /[?&](gclid|gbraid|wbraid)=|[?&]utm_medium=(cpc|ppc|paid)\b/i.test(window.location.search);
    if (quiet || paid || !m || !shouldAutoOpen(seenKey)) return;
    let fired = false;
    const fire = () => {
      if (fired) return;
      fired = true;
      markSeen(seenKey);
      setOpen(true);
      cleanup();
    };
    const timer = setTimeout(fire, 12000);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max > 0.5) fire();
    };
    const onLeave = (e) => e.clientY <= 0 && fire();
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseout', onLeave);
    function cleanup() {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseout', onLeave);
    }
    return cleanup;
  }, [quiet, mode, offer]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const back = document.activeElement; // focus goes back here when the dialog closes
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    setTimeout(() => input.current?.focus({ preventScroll: true }), 50);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      back?.focus?.({ preventScroll: true });
    };
  }, [open]);

  async function submit(e) {
    e.preventDefault();
    setError('');
    // the checks the browser did (required, email format), with a message that says how to fix it
    if (!email.trim()) return setError('Enter your email address, like name@example.com.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim()) || input.current?.validity.typeMismatch) return setError('Enter a full email address, like name@example.com.');
    setState('sending');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), attribution: getAttribution(), offer: season ? 'season' : 'welcome' }),
      }).then((r) => r.json());
      if (!res.ok) throw new Error(res.error);
      if (!season) setClaim(email.trim());
      if (typeof window.gtag === 'function') window.gtag('event', 'sign_up', { method: season ? 'season_offer' : 'welcome_offer' });
      setState('done');
    } catch (err) {
      setState('error');
      setError(err.message || 'That didn’t go through. Try again in a minute.');
    }
  }

  if (!open || !mode()) return null;
  return (
    <>
      <div className="modal-scrim" onClick={() => setOpen(false)} />
      <div role="dialog" aria-modal="true" aria-labelledby="offer-title" className="modal grid md:grid-cols-[22rem_1fr]">
        {/* a whole-car job photo in a frame of its own shape (the layout resolves it from public/work) */}
        {photo && (
          <div className="photo hidden md:block md:self-stretch md:w-full" style={{ aspectRatio: `${photo.width} / ${photo.height}` }}>
            <img {...photo} alt="" aria-hidden decoding="async" />
          </div>
        )}
        <div className="relative p-6 sm:p-9">
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="absolute right-3 top-3 h-11 w-11 grid place-items-center text-fg-2 hover:text-fg hover:bg-surface-2 transition-colors">
            <IconX size={20} />
          </button>

          {season ? (
            state === 'done' ? (
              <div className="rise pt-2">
                <span className="h-12 w-12 grid place-items-center rounded-full bg-accent text-on-accent"><IconCheck size={24} weight="bold" /></span>
                <h2 id="offer-title" className="text-3xl mt-5">Sent. Check your inbox.</h2>
                <p className="mt-3 text-fg-2">The {offer.pct}% comes off by itself when you pick a plan at booking. No code to enter. Book your first detail by {offer.ends}.</p>
                <Link href={offer.href} onClick={() => setOpen(false)} className="btn btn-primary btn-block mt-6">{offer.popup.button}</Link>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="pt-2">
                <h2 id="offer-title" className="text-3xl sm:text-4xl">{offer.headline}</h2>
                {offer.popup.body && <p className="mt-3 text-fg-2">{offer.popup.body}</p>}
                <Link href={offer.href} onClick={() => setOpen(false)} className="btn btn-primary btn-block mt-6">{offer.popup.button}</Link>
                <label htmlFor="offer-email" className="label mt-6">Not ready yet? We&rsquo;ll email you the details.</label>
                <div className="flex gap-2">
                  <input ref={input} id="offer-email" name="email" type="email" inputMode="email" autoComplete="email" className="field" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required aria-invalid={error ? true : undefined} aria-describedby={error ? 'offer-error' : undefined} />
                  <button type="submit" disabled={state === 'sending'} className="btn shrink-0">
                    {state === 'sending' ? <Wheel size={18} /> : 'Email me'}
                  </button>
                </div>
                {error && <p id="offer-error" role="alert" className="form-error mt-2 flex items-start gap-2"><IconWarning size={18} weight="bold" aria-hidden className="mt-0.5 shrink-0" />{error}</p>}
                <button type="button" onClick={() => setOpen(false)} className="mt-2 w-full min-h-11 text-center text-sm text-fg-2 hover:text-fg py-2">No thanks</button>
              </form>
            )
          ) : state === 'done' ? (
            <div className="rise pt-2">
              <span className="h-12 w-12 grid place-items-center rounded-full bg-accent text-on-accent"><IconCheck size={24} weight="bold" /></span>
              <h2 id="offer-title" className="text-3xl mt-5">You&rsquo;re in.</h2>
              <p className="mt-3 text-fg-2">Your {OFFER.pct}% off is saved and comes off when you book. We emailed you the code too.</p>
              <p className="mt-5 inline-flex items-center gap-3 border border-dashed border-line-strong px-4 py-2.5">
                <span className="text-sm text-fg-2">Code</span>
                <span className="text-xl font-bold wide text-fg tracking-wide">{OFFER.code}</span>
              </p>
              <Link href="/booking" onClick={() => setOpen(false)} className="btn btn-primary btn-block mt-6">Book with {OFFER.pct}% off</Link>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="pt-2">
              <h2 id="offer-title" className="text-3xl sm:text-4xl">Get {OFFER.pct}% off your first detail</h2>
              <p className="mt-3 text-fg-2">Join our email list and we&rsquo;ll send your code right now. We send a few emails a year, mostly about seasonal openings. Unsubscribe any time.</p>
              <label htmlFor="offer-email" className="label mt-6">Email</label>
              <input ref={input} id="offer-email" name="email" type="email" inputMode="email" autoComplete="email" className="field" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required aria-invalid={error ? true : undefined} aria-describedby={error ? 'offer-error' : undefined} />
              {error && <p id="offer-error" role="alert" className="form-error mt-2 flex items-start gap-2"><IconWarning size={18} weight="bold" aria-hidden className="mt-0.5 shrink-0" />{error}</p>}
              <button type="submit" disabled={state === 'sending'} className="btn btn-primary btn-block mt-4">
                {state === 'sending' ? <><Wheel size={18} /> Sending your code…</> : `Get my ${OFFER.pct}% off`}
              </button>
              <button type="button" onClick={() => setOpen(false)} className="mt-2 w-full min-h-11 text-center text-sm text-fg-2 hover:text-fg py-2">No thanks</button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
