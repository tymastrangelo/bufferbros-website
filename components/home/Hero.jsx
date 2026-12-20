'use client';

/* Homepage hero: the work first. A full-bleed photo of a whole clean car slides up under the
   transparent header and slowly crossfades between whole-car shots (6 s each, slow 1 → 1.05
   drift), graded and held by black gradients; the car on screen is named in the photo's corner.
   On the gradient: the two-line headline (roman, then italic) with the short blue rule, the sub
   line and rating, and the booking start: pick a size (live price) → the next real open times
   (/api/openings, fetched one size at a time on hover, focus or tap) → each time deep-links into
   /booking with size, date and start prefilled. Layout and sizes: globals.css (homepage hero).
   Load sequence: photo lights up from black → headline word by word → rule, text → picker.
   Rotation waits for first paint, preloads only the next slide, pauses while the tab is hidden,
   and never runs under reduced motion (first photo, still). */
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import dynamic from 'next/dynamic';
import { BB } from '@/lib/site';
import { sizeName } from '@/lib/format';
import { avifSet } from '@/lib/photos';
import { IconStar } from '@/components/Icons';
import TextEffect from '@/components/ui/TextEffect';

const Snowfall = dynamic(() => import('@/components/Snowfall'), { ssr: false }); // only while the offer's snow switch is on
const EASE = [0.22, 1, 0.36, 1];
const SHOW_MS = 6000;
const FADE_S = 1.6;
const PHONE = '(max-width: 767px)';
// full-bleed: the viewport's width, so 2x laptops take the 2000px originals and phones the 1000px copy
const SIZES = '100vw';

// phones: the 750px AVIF for screens up to 1.9x, the 1000px one beyond (scripts/work-avif.mjs makes xs/)
const xs = (s) => `${s.sm.replace('/sm/', '/xs/').replace(/\.jpg$/, '.avif')} 750w, ${avifSet(s.sm)} 1000w`;

function Slide({ s, active, first, reduce, onLoad }) {
  return (
    <picture>
      {/* React does not preload an <img> inside <picture>: the first slide gets one link per source */}
      {/* AVIF only: a browser that cannot decode it skips the preload and fetches the JPEG when the <img> is parsed */}
      {first && <link rel="preload" as="image" type="image/avif" fetchPriority="high" media={PHONE} imageSrcSet={xs(s)} imageSizes={SIZES} />}
      {first && <link rel="preload" as="image" type="image/avif" fetchPriority="high" media="(min-width: 768px)" imageSrcSet={avifSet(s.srcSet)} imageSizes={SIZES} />}
      {/* phones get the 1000px copy (≈2.6x at 390px wide); larger screens choose from srcset */}
      <source media={PHONE} type="image/avif" srcSet={xs(s)} sizes={SIZES} />
      <source media={PHONE} srcSet={s.sm} />
      <source type="image/avif" srcSet={avifSet(s.srcSet)} sizes={SIZES} />
      <motion.img src={s.sm} srcSet={s.srcSet} sizes={SIZES} width={s.width} height={s.height} alt={s.alt}
                  className="hero-slide" style={{ objectPosition: s.focus, transformOrigin: s.origin, filter: s.grade }}
                  decoding="async" fetchPriority={first ? 'high' : 'low'} onLoad={onLoad}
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

  useEffect(() => { const t = setTimeout(() => setPainted(true), 8000); return () => clearTimeout(t); }, []);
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
    <div className="hero-media">
      {/* the photo lights up out of black (opacity only; the slow drift is the slide's own) */}
      <div className="hero-frame">
        {slides.slice(0, mounted).map((s, n) => (
          <Slide key={s.src} s={s} active={n === i} first={n === 0} reduce={reduce} onLoad={markLoaded(n)} />
        ))}
      </div>
      {snow && <div className="hero-snow" aria-hidden><Snowfall layer="photo" /></div>}
      <div className="container hero-cap" aria-hidden>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={slides[i].car} className="caps" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            {slides[i].car}
          </motion.span>
        </AnimatePresence>
      </div>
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
            {/* narrow phones: the time drops under the day instead of spilling past the chip */}
            <span className="whitespace-nowrap">{o.dayLabel} </span><span className="whitespace-nowrap">{o.timeLabel}</span>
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
  const [i, setI] = useState(0); // which photo is showing; the caption follows
  return (
    <section className="hero" aria-labelledby="hero-title">
      <Slides slides={slides} snow={snow} i={i} setI={setI} />
      <div className="container hero-body">
        <div className="hero-title">
          <TextEffect as="h1" id="hero-title" className="h1" per="word" delay={0.45} stagger={0.09} duration={0.8}>
            {'Detailed in\nyour driveway.'}
          </TextEffect>
          <motion.span className="rule" aria-hidden initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, delay: 0.95, ease: EASE }} />
        </div>
        <div className="hero-aside">
          <motion.p className="lede" {...rise(0.95, 10)}>
            One complete detail, inside and out. Marco Island and south Naples, seven days a week.
          </motion.p>
          <motion.p className="hero-rating" {...rise(1.05, 10)}>
            <span className="stars" aria-hidden>
              {[0, 1, 2, 3, 4].map((n) => <IconStar key={n} size={15} weight="fill" />)}
            </span>
            <a href="#reviews" className="num">{rating} on Google</a>
          </motion.p>
        </div>
        <motion.div className="picker-wrap" {...rise(1.15, 16)}>
          <Strip sizes={sizes} currency={currency} />
        </motion.div>
      </div>
    </section>
  );
}
