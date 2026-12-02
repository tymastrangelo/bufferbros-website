'use client';

/* Homepage hero: big serif headline; under it the sub line, rating and the booking start (vehicle
   size, then open times) on the left, and a framed photo at its own 4:3 shape on the right that
   slowly crossfades between whole-car shots (6 s each, slow 1 → 1.05 drift) with the car list as
   its caption. The photo is sized to fit the first screen (globals.css). On phones: headline, sub
   line, photo, then the booking start. Pick a size (live price) → the next real open times
   (/api/openings, fetched one size at a time on hover, focus or tap) → each time deep-links into
   /booking with size, date and start prefilled.
   Load sequence: photo rises in behind a mask → headline word by word → text → strip settles.
   Rotation waits for first paint, preloads only the next slide, pauses while the tab is hidden,
   and never runs under reduced motion (first photo, still). */
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Snowfall from '@/components/Snowfall';
import { BB } from '@/lib/site';
import { sizeName } from '@/lib/format';
import { IconStar } from '@/components/Icons';
import TextEffect from '@/components/ui/TextEffect';

const EASE = [0.22, 1, 0.36, 1];
const SHOW_MS = 6000;
const FADE_S = 1.6;
const PHONE = '(max-width: 767px)';
const SIZES = '(min-width: 1024px) 50rem, calc(100vw - 2.5rem)';

function Slide({ s, active, first, reduce, onLoad }) {
  return (
    <picture>
      {/* phones get the 1000px copy (≈2.8x at 358px wide); larger screens choose from srcset */}
      <source media={PHONE} srcSet={s.sm} />
      <motion.img src={s.sm} srcSet={s.srcSet} sizes={SIZES} width={s.width} height={s.height} alt={s.alt}
                  className="hero-slide" style={{ transformOrigin: s.origin, filter: s.grade }} decoding="async" fetchPriority={first ? 'high' : 'low'} onLoad={onLoad}
                  initial={{ opacity: first ? 1 : 0, scale: 1 }}
                  animate={{ opacity: active ? 1 : 0, scale: active && !reduce ? 1.05 : 1 }}
                  transition={{
                    opacity: { duration: FADE_S, ease: 'easeInOut' },
                    scale: active ? { duration: SHOW_MS / 1000 + FADE_S, ease: 'linear' } : { delay: FADE_S, duration: 0 },
                  }} />
    </picture>
  );
}

function Slides({ slides, snow, i, setI }) {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(1); // how many slides are in the DOM (next one preloads)
  const [loaded, setLoaded] = useState([true]);
  const [painted, setPainted] = useState(false);

  useEffect(() => { const t = setTimeout(() => setPainted(true), 1500); return () => clearTimeout(t); }, []);
  // keep one slide ahead in the DOM so it is decoded before its turn
  useEffect(() => {
    if (reduce || !painted) return;
    setMounted((m) => Math.max(m, Math.min(slides.length, i + 2)));
  }, [i, painted, reduce, slides.length]);
  useEffect(() => {
    if (reduce || !painted) return;
    const next = (i + 1) % slides.length;
    let t;
    const schedule = () => {
      clearTimeout(t);
      if (!document.hidden && loaded[next]) t = setTimeout(() => setI(next), SHOW_MS);
    };
    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => { clearTimeout(t); document.removeEventListener('visibilitychange', schedule); };
  }, [i, painted, reduce, loaded, slides.length, setI]);

  const markLoaded = useCallback((n) => () => setLoaded((l) => { if (l[n]) return l; const c = [...l]; c[n] = true; return c; }), []);

  return (
    <div className="hero-stage">
    <motion.span className="hero-shadow" aria-hidden
                 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.5, ease: EASE }} />
    <motion.div className="hero-frame"
                initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
                animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                transition={{ duration: 1.1, ease: EASE }}>
      {slides.slice(0, mounted).map((s, n) => (
        <Slide key={s.src} s={s} active={n === i} first={n === 0} reduce={reduce} onLoad={markLoaded(n)} />
      ))}
      {snow && <div className="hero-snow" aria-hidden><Snowfall layer="photo" /></div>}
      <div className="hero-caption" aria-live="off">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={slides[i].car} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            {slides[i].car}
          </motion.span>
        </AnimatePresence>
      </div>
    </motion.div>
    </div>
  );
}

function Times({ size, state, retry }) {
  if (!state || state.status === 'loading') {
    return (
      <div className="chips" aria-busy="true">
        <span className="sr-only">Loading open times</span>
        <span className="skel" /><span className="skel" /><span className="skel" />
      </div>
    );
  }
  if (state.status === 'error') {
    return <p className="picker-note">Open times didn&rsquo;t load. <button type="button" className="link" onClick={retry}>Try again.</button></p>;
  }
  if (!state.openings.length) {
    return <p className="picker-note">Nothing open in the next ten days. <a href={BB.smsHref} className="link num">Text {BB.phone}.</a></p>;
  }
  return (
    <ul className="chips">
      {state.openings.map((o) => (
        <li key={`${o.date}-${o.min}`}>
          <Link href={`/booking?size=${size.id}&date=${o.date}&start=${o.min}`} className="chip num">
            {o.dayLabel} {o.timeLabel}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Strip({ sizes, currency }) {
  const [picked, setPicked] = useState(null);
  const [times, setTimes] = useState({}); // sizeId -> { status, openings }
  const asked = useRef(new Set());

  // One size at a time: the endpoint checks ten days of slots per call, and three at once
  // slowed it past its timeout.
  const load = useCallback((s, retry = false) => {
    if (!retry && asked.current.has(s.id)) return;
    asked.current.add(s.id);
    if (!s.minutes) { setTimes((t) => ({ ...t, [s.id]: { status: 'error' } })); return; }
    setTimes((t) => ({ ...t, [s.id]: { status: 'loading' } }));
    fetch(`/api/openings?duration=${s.minutes}&limit=6`)
      .then((r) => r.json())
      .then((j) => setTimes((t) => ({ ...t, [s.id]: j.ok ? { status: 'ok', openings: j.openings || [] } : { status: 'error' } })))
      .catch(() => setTimes((t) => ({ ...t, [s.id]: { status: 'error' } })));
  }, []);

  const size = sizes.find((s) => s.id === picked);
  return (
    <div id="hero-picker" className="picker">
      <div className="picker-row">
        <p id="picker-size-label" className="picker-label">Your vehicle</p>
        <div className="segs" role="group" aria-labelledby="picker-size-label">
          {sizes.map((s) => (
            <button key={s.id} type="button" className="seg" aria-pressed={picked === s.id}
                    onPointerEnter={() => load(s)} onFocus={() => load(s)}
                    onClick={() => { load(s); setPicked(s.id); }}>
              <span className="seg-name">{sizeName(s)}</span>
              <span className="seg-note">{s.note}</span>
              <span className="seg-price num">{currency}{s.price}</span>
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite">
        <AnimatePresence initial={false}>
          {size && (
            <motion.div key="times" className="picker-row picker-times"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        transition={{ duration: 0.3, ease: EASE }}>
              <p className="picker-label">Open times</p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={size.id} className="times-body"
                            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                            transition={{ duration: 0.25, ease: EASE }}>
                  <Times size={size} state={times[size.id]} retry={() => load(size, true)} />
                  <Link href={`/booking?size=${size.id}`} className="link all-times">All open times</Link>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const rise = (delay, y = 16) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: EASE },
});

export default function Hero({ sizes, currency, rating, slides, snow }) {
  const [i, setI] = useState(0); // which photo is showing; the car list under it follows
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <TextEffect as="h1" id="hero-title" className="h1 hero-title" per="word" delay={0.45} stagger={0.09} duration={0.8}>
          Detailed in your driveway.
        </TextEffect>
        <div className="hero-aside">
          <motion.p className="lede" {...rise(0.95, 10)}>
            One complete detail, inside and out. Marco Island and Naples, seven days a week.
          </motion.p>
          <motion.p className="hero-rating" {...rise(1.05, 10)}>
            <span className="stars" aria-hidden>
              {[0, 1, 2, 3, 4].map((i) => <IconStar key={i} size={15} weight="fill" />)}
            </span>
            <a href="#reviews" className="num">{rating} on Google</a>
          </motion.p>
        </div>
        <div className="hero-figure">
          <Slides slides={slides} snow={snow} i={i} setI={setI} />
        </div>
        {/* desktop caption under the photo: the cars in the rotation, the one on screen in ink.
            data-name reserves the bold width so the row never shifts when the car changes. */}
        <motion.ol className="hero-index" aria-hidden {...rise(1.25, 0)}>
          {slides.map((s, n) => <li key={s.src} data-on={n === i} data-name={s.car}>{s.car}</li>)}
        </motion.ol>
        <motion.div className="picker-wrap" {...rise(1.15, 16)}>
          <Strip sizes={sizes} currency={currency} />
        </motion.div>
      </div>
    </section>
  );
}
