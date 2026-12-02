'use client';

/* Work gallery: a masonry of real job photos at their own shape, the car named under each. Tiles
   rise in once with a short stagger the first time the grid scrolls into view (only if they start
   off screen, never under reduced motion), images ease up a touch on hover, and a tap opens the
   full-screen viewer (yet-another-react-lightbox: swipe, arrows, Esc and focus trap built in).
   Only the first tiles carry an image in the HTML; the rest get theirs 200px before they scroll into
   view (the browser's own lazy margin is over 1000px, which on a short page loads everything at
   once). The frame keeps its shape meanwhile, and a <noscript> copy covers scripts off. */
import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';

// Tiles are 376px wide at 1440; 23rem (368px) lets a 2x screen take the 1000px copies (portrait
// copies are 750px wide, ~2x for the tile) instead of the 2000px originals.
const SIZES = '(min-width: 1280px) 23rem, (min-width: 900px) 30vw, calc(50vw - 1.5rem)';
const EASE = [0.22, 1, 0.36, 1];
const EAGER = 3; // tiles that load with the page; the rest load as they approach the viewport

function Tile({ p, i, onOpen }) {
  const btn = useRef(null);
  const [near, setNear] = useState(i < EAGER);
  useEffect(() => {
    if (near || !btn.current) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '200px 0px' });
    io.observe(btn.current);
    return () => io.disconnect();
  }, [near]);
  const img = (
    <img src={p.sm} srcSet={p.srcSet} sizes={SIZES} width={p.width} height={p.height} alt=""
         loading="lazy" decoding="async" style={{ aspectRatio: `${p.width} / ${p.height}` }} />
  );
  return (
    <button ref={btn} type="button" className="gal-btn" onClick={onOpen} aria-label={`View larger: ${p.alt}`}>
      {near ? img : (
        <>
          <span style={{ display: 'block', aspectRatio: `${p.width} / ${p.height}` }} />
          <noscript>{img}</noscript>
        </>
      )}
    </button>
  );
}

export default function Gallery({ items }) {
  const [index, setIndex] = useState(-1);
  const grid = useRef(null);
  const reduce = useReducedMotion();
  const inView = useInView(grid, { once: true, amount: 0.15 });
  // Hide tiles only when the grid starts below the fold, so nothing is ever stuck invisible.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!reduce && grid.current && grid.current.getBoundingClientRect().top > window.innerHeight) setArmed(true);
  }, [reduce]);
  const hidden = armed && !inView;

  return (
    <>
      <div ref={grid} className="gal">
        {items.map((p, i) => (
          <motion.figure key={p.src} className="gal-item"
                         initial={false}
                         animate={hidden ? { opacity: 0, y: 24 } : { opacity: 1, y: 0 }}
                         transition={hidden ? { duration: 0 } : { duration: 0.7, delay: (i % 6) * 0.07, ease: EASE }}>
            <Tile p={p} i={i} onOpen={() => setIndex(i)} />
            <figcaption>{p.car}</figcaption>
          </motion.figure>
        ))}
      </div>
      <Lightbox
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        slides={items.map((p) => ({ src: p.src, alt: p.alt, width: p.width, height: p.height }))}
        styles={{ container: { backgroundColor: 'rgb(6 24 28 / 0.96)' } }}
        controller={{ closeOnBackdropClick: true }}
      />
    </>
  );
}
