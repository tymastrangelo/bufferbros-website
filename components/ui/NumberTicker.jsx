'use client';

/* Adapted from Magic UI "Number Ticker" (MIT, https://magicui.design/docs/components/number-ticker):
   springs up to the value once it scrolls into view. Changed: the real value is rendered at
   rest (server HTML, no JS, reduced motion), and the count starts close to the value (`from`) so it
   never shows a number that looks bad, settling in about a second. */
import { useEffect, useRef } from 'react';
import { useInView, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

export default function NumberTicker({ value, from, decimalPlaces = 0, className }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const spring = useSpring(mv, { damping: 30, stiffness: 120 });
  const inView = useInView(ref, { once: true });
  const fmt = (n) => Intl.NumberFormat('en-US', { minimumFractionDigits: decimalPlaces, maximumFractionDigits: decimalPlaces }).format(Number(n.toFixed(decimalPlaces)));

  useEffect(() => spring.on('change', (v) => { if (ref.current) ref.current.textContent = fmt(v); }), [spring]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!inView || reduce) return;
    const start = from ?? value * 0.66;
    spring.jump(start);
    mv.jump(start);
    const t = setTimeout(() => mv.set(value), 150);
    return () => clearTimeout(t);
  }, [inView, reduce, value, from, mv, spring]);

  return <span ref={ref} className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>{fmt(value)}</span>;
}
