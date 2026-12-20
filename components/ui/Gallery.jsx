'use client';

/* Work gallery: real job photos at their own shape in staggered columns (the middle column, on
   phones the second, starts lower; that offset is the rhythm), the car named under each. Each
   photo goes to the column that is shortest so far, so the columns end close together. Tiles rise
   in once with a short stagger the first time the grid scrolls into view (only if they start off
   screen, never under reduced motion), images ease up a touch on hover, and a tap opens the
   full-screen viewer (yet-another-react-lightbox: swipe, arrows, Esc and focus trap built in).
   Every tile gets its image 200px before it scrolls into view (the browser's own lazy margin is over
   1000px, which on a short page loads everything at once). The frame keeps its shape meanwhile, and a
   <noscript> copy covers scripts off. Columns: 2, or 3 from 900px, both laid out in the HTML and
   switched by CSS, so there is no reflow after load. */
import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import dynamic from 'next/dynamic';
import { AvifSource } from './Pic';
import 'yet-another-react-lightbox/styles.css';

// the viewer is only needed on the first tap, so its code loads then (perf)
const Lightbox = dynamic(() => import('yet-another-react-lightbox'), { ssr: false });

// Tiles are ~390px wide at 1440; 25rem lets a 2x screen take the 1000px copies where they suffice.
const SIZES = '(min-width: 1280px) 25rem, (min-width: 900px) 31vw, calc(50vw - 1.5rem)';
const EASE = [0.22, 1, 0.36, 1];

function Tile({ p, onOpen }) {
  const btn = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !btn.current) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '200px 0px' });
    io.observe(btn.current);
    return () => io.disconnect();
  }, [near]);
  const img = (loading) => (
    <picture>
      <AvifSource srcSet={p.srcSet} sizes={SIZES} />
      <img src={p.sm} srcSet={p.srcSet} sizes={SIZES} width={p.width} height={p.height} alt=""
           loading={loading} decoding="async" style={{ aspectRatio: `${p.width} / ${p.height}` }} />
    </picture>
  );
  return (
    <button ref={btn} type="button" className="gal-btn" onClick={onOpen} aria-label={`View larger: ${p.alt}`}>
      {near ? img('eager') : (
        <>
          <span style={{ display: 'block', aspectRatio: `${p.width} / ${p.height}` }} />
          <noscript>{img('lazy')}</noscript>
        </>
      )}
    </button>
  );
}

// Shortest column first, by height relative to width; the offset column starts that much taller.
function columns(items, n) {
  const cols = Array.from({ length: n }, () => []);
  const h = Array.from({ length: n }, (_, c) => (c === 1 ? (n === 3 ? 0.4 : 0.25) : 0));
  items.forEach((p, i) => {
    const c = h.indexOf(Math.min(...h));
    cols[c].push(i);
    h[c] += p.height / p.width + 0.12; // + the caption and the gap
  });
  return cols;
}

export default function Gallery({ items }) {
  const [index, setIndex] = useState(-1);
  const [opened, setOpened] = useState(false); // mount the viewer from the first tap on
  const grid = useRef(null);
  const reduce = useReducedMotion();
  const inView = useInView(grid, { once: true, amount: 0.15 });
  // Hide tiles only when the grid starts below the fold, so nothing is ever stuck invisible.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!reduce && grid.current && grid.current.getBoundingClientRect().top > window.innerHeight) setArmed(true);
  }, [reduce]);
  const hidden = armed && !inView;

  // Both column layouts are in the HTML and CSS shows one (.gal-2 below 900px, .gal-3 from it), so
  // the first paint is already right. The hidden one is display:none: its tiles never come near.
  return (
    <>
      {/* scripts off: the placeholder box above each noscript image goes away */}
      <noscript><style>{'.gal-btn>span{display:none!important}'}</style></noscript>
      <div ref={grid}>
        {[2, 3].map((n) => (
          <div key={n} className={`gal gal-${n}`} style={{ '--gal-cols': n }}>
            {columns(items, n).map((col, c) => (
              <div key={c} className="gal-col">
                {col.map((i, row) => {
                  const p = items[i];
                  return (
                    <motion.figure key={p.src} className="gal-item"
                                   initial={false}
                                   animate={hidden ? { opacity: 0, y: 24 } : { opacity: 1, y: 0 }}
                                   transition={hidden ? { duration: 0 } : { duration: 0.7, delay: (row * n + c) % 6 * 0.07, ease: EASE }}>
                      <Tile p={p} onOpen={() => { setOpened(true); setIndex(i); }} />
                      <figcaption>{p.car}</figcaption>
                    </motion.figure>
                  );
                })}
              </div>
            ))}
          </div>
        ))}
      </div>
      {opened && <Lightbox
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        slides={items.map((p) => ({ src: p.src, alt: p.alt, width: p.width, height: p.height }))}
        styles={{ container: { backgroundColor: 'var(--page)' } }}
        controller={{ closeOnBackdropClick: true }}
      />}
    </>
  );
}
