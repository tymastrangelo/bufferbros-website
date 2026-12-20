'use client';

/* Real before/after pairs from client interiors (manifest `pair` ids), one slider; the visitor
   switches pairs. react-compare-slider does drag, touch and arrow keys. The first time the slider
   comes into view it wipes once from dirty to clean and settles in the middle; touching it stops
   the wipe. Reduced motion: no wipe. Phones read heading → slider → pair list. The picked pair is
   the blue; Before/After are wide-tracked caps tags on the photo. The photos load 300px
   before the slider scrolls into view (not at page load); a <noscript> copy covers scripts off. */
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'motion/react';
import { avifSet } from '@/lib/photos';
import { ReactCompareSlider, ReactCompareSliderHandle, ReactCompareSliderImage, useReactCompareSliderContext } from 'react-compare-slider';

const EASE = [0.22, 1, 0.36, 1];
const SIZES = '(min-width: 960px) 32rem, calc(100vw - 2.5rem)';
// the handle in the site tokens: a black disc with an off-white ring on an off-white line
const BUTTON = { backdropFilter: 'none', WebkitBackdropFilter: 'none', background: 'var(--shade)', border: '2px solid var(--fg)', color: 'var(--fg)', boxShadow: 'var(--shadow-handle)' };
const LINES = { width: 2, background: 'var(--fg)', boxShadow: 'var(--shadow-handle)' };

// Lives inside the slider's context so it can drive the position for the one-time intro.
function IntroHandle({ play, stopRef }) {
  const { setPosition } = useReactCompareSliderContext();
  useEffect(() => {
    if (!play) return;
    setPosition(100);
    let ctrl = animate(100, 4, {
      duration: 1.5, ease: EASE, delay: 0.3, onUpdate: setPosition,
      onComplete: () => { ctrl = animate(4, 50, { duration: 0.8, ease: EASE, onUpdate: setPosition }); },
    });
    stopRef.current = () => ctrl.stop();
    return () => ctrl.stop();
  }, [play]); // eslint-disable-line react-hooks/exhaustive-deps
  // the library handles arrows only: Home and End jump to the ends
  useEffect(() => {
    const on = (e) => {
      if (e.target.getAttribute?.('role') !== 'slider' || (e.key !== 'Home' && e.key !== 'End')) return;
      e.preventDefault();
      setPosition(e.key === 'Home' ? 0 : 100);
    };
    document.addEventListener('keydown', on);
    return () => document.removeEventListener('keydown', on);
  }, [setPosition]);
  return <ReactCompareSliderHandle buttonStyle={BUTTON} linesStyle={LINES} />;
}

export default function Compare({ pairs, children }) {
  const [i, setI] = useState(0); // the pair picked (the blue button)
  const [shown, setShown] = useState(0); // the pair on screen: follows `i` once its photos have loaded
  const reduce = useReducedMotion();
  // The slider's inline styles differ between server and client (hydration warning), so the
  // server sends an empty frame (plus the "after" photo in <noscript>) and the slider mounts once
  // the stage is near the viewport.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const stage = useRef(null);
  const seen = useInView(stage, { once: true, amount: 0.6 });
  const near = useInView(stage, { once: true, margin: '300px 0px' });
  const [introDone, setIntroDone] = useState(false);
  const stopRef = useRef(() => {});
  const p = pairs[shown];
  const play = ready && seen && !reduce && !introDone && shown === 0;

  // Fetch a pair's two photos (same srcset and sizes as the slider, so the browser reuses them).
  const done = useRef(new Map());
  const load = (x) => {
    if (!done.current.has(x.id)) {
      done.current.set(x.id, Promise.all([x.before, x.after].map((ph) => new Promise((res) => {
        // a <picture> so the preload picks the same AVIF the slider will show (a bare Image() would fetch the JPEG)
        const pic = document.createElement('picture');
        const so = document.createElement('source');
        so.type = 'image/avif'; so.sizes = SIZES; so.srcset = avifSet(ph.srcSet);
        const im = document.createElement('img');
        pic.append(so, im);
        im.sizes = SIZES; im.srcset = ph.srcSet || ''; im.src = ph.src;
        im.onload = im.onerror = res;
      }))));
    }
    return done.current.get(x.id);
  };
  // Perf: only the first pair loads when the stage nears the viewport; the others wait for a hover, focus or tap on
  // their button (6 photos at once was ~800 KB competing with the page's LCP photo on /portfolio).
  useEffect(() => { if (near) load(pairs[0]); }, [near]); // eslint-disable-line react-hooks/exhaustive-deps
  const want = useRef(0);
  const pick = (n) => {
    setIntroDone(true); setI(n); want.current = n;
    load(pairs[n]).then(() => { if (want.current === n) setShown(n); }); // the old pair stays until the new one is ready
  };

  // The library names its slider "Click and drag or focus and use arrow keys…" and has no prop for
  // it, so the plain name is set on the element once it mounts (and when the pair changes).
  useEffect(() => {
    // every slider in the stage: the outgoing pair is still mounted while it fades
    stage.current?.querySelectorAll('[role="slider"]').forEach((el) => el.setAttribute('aria-label', `Before and after, ${p.label}`));
  }, [ready, near, shown, p.label]);

  return (
    <div className="cmp-grid">
      <div className="cmp-text">{children}</div>

      <ul className="cmp-pairs" aria-label="Before and after pairs">
        {pairs.map((x, n) => (
          <li key={x.id}>
            <button type="button" className="cmp-pair" aria-pressed={n === i} onClick={() => pick(n)}
                    onPointerEnter={() => load(x)} onFocus={() => load(x)}>
              {x.label}
            </button>
          </li>
        ))}
      </ul>

      <div ref={stage} className="cmp-stage" onPointerDown={() => { stopRef.current(); setIntroDone(true); }}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div key={p.id} className="cmp" style={{ aspectRatio: '3 / 4' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <span className="photo-tag caps" style={{ left: '0.875rem' }}>Before</span>
            <span className="photo-tag caps" style={{ right: '0.875rem' }}>After</span>
            {ready && near ? (
              <ReactCompareSlider
                style={{ aspectRatio: '3 / 4', width: '100%', height: '100%' }}
                handle={<IntroHandle play={play} stopRef={stopRef} />}
                itemOne={<picture><source type="image/avif" srcSet={avifSet(p.before.srcSet)} sizes={SIZES} /><ReactCompareSliderImage src={p.before.src} srcSet={p.before.srcSet} sizes={SIZES} width={p.before.width} height={p.before.height} alt={`Before: ${p.before.alt}`} decoding="async" /></picture>}
                itemTwo={<picture><source type="image/avif" srcSet={avifSet(p.after.srcSet)} sizes={SIZES} /><ReactCompareSliderImage src={p.after.src} srcSet={p.after.srcSet} sizes={SIZES} width={p.after.width} height={p.after.height} alt={`After: ${p.after.alt}`} decoding="async" /></picture>}
              />
            ) : (
              <noscript>
                <img src={p.after.src} srcSet={p.after.srcSet} sizes={SIZES} width={p.after.width} height={p.after.height} alt={`After: ${p.after.alt}`} className="cmp-still" />
              </noscript>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
