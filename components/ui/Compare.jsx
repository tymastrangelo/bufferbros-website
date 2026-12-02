'use client';

/* Real before/after pairs from client interiors (manifest `pair` ids), one slider; the visitor
   switches pairs. react-compare-slider does drag, touch and arrow keys. The first time the slider
   comes into view it wipes once from dirty to clean and settles in the middle; touching it stops
   the wipe. Reduced motion: no wipe. Phones read heading → slider → pair list. The photos load 300px
   before the slider scrolls into view (not at page load); a <noscript> copy covers scripts off. */
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'motion/react';
import { ReactCompareSlider, ReactCompareSliderHandle, ReactCompareSliderImage, useReactCompareSliderContext } from 'react-compare-slider';

const EASE = [0.22, 1, 0.36, 1];
const SIZES = '(min-width: 960px) 32rem, calc(100vw - 2.5rem)';
const BUTTON = { backdropFilter: 'none', WebkitBackdropFilter: 'none', background: 'rgb(11 52 58 / 0.72)', border: '2px solid #f7fbfb', boxShadow: '0 4px 14px rgb(0 0 0 / 0.3)' };
const LINES = { width: 2, boxShadow: '0 0 6px rgb(0 0 0 / 0.35)' };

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
  return <ReactCompareSliderHandle buttonStyle={BUTTON} linesStyle={LINES} />;
}

export default function Compare({ pairs, children }) {
  const [i, setI] = useState(0);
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
  const p = pairs[i];
  const play = ready && seen && !reduce && !introDone && i === 0;

  return (
    <div className="cmp-grid">
      <div className="cmp-text">{children}</div>

      <ul className="cmp-pairs" aria-label="Before and after pairs">
        {pairs.map((x, n) => (
          <li key={x.id}>
            <button type="button" className="cmp-pair" aria-pressed={n === i} onClick={() => { setIntroDone(true); setI(n); }}>
              {x.label}
            </button>
          </li>
        ))}
      </ul>

      <div ref={stage} className="cmp-stage" onPointerDown={() => { stopRef.current(); setIntroDone(true); }}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div key={p.id} className="cmp" style={{ aspectRatio: '3 / 4' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <span className="cmp-tag" style={{ left: '0.875rem' }}>Before</span>
            <span className="cmp-tag" style={{ right: '0.875rem' }}>After</span>
            {ready && near ? (
              <ReactCompareSlider
                style={{ aspectRatio: '3 / 4', width: '100%', height: '100%' }}
                handle={<IntroHandle play={play} stopRef={stopRef} />}
                itemOne={<ReactCompareSliderImage src={p.before.src} srcSet={p.before.srcSet} sizes={SIZES} width={p.before.width} height={p.before.height} alt={`Before: ${p.before.alt}`} decoding="async" />}
                itemTwo={<ReactCompareSliderImage src={p.after.src} srcSet={p.after.srcSet} sizes={SIZES} width={p.after.width} height={p.after.height} alt={`After: ${p.after.alt}`} decoding="async" />}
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
