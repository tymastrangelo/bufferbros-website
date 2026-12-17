'use client';

/* Adapted from Magic UI "Text Reveal" (MIT, https://magicui.design/docs/components/text-reveal):
   words go from pale to ink as the passage scrolls through the viewport. Changed: no 200vh sticky
   stage (the words track the block's own pass through the viewport, so the page doesn't stall);
   each word exists once, and the effect is the opacity of that same span (55% at rest = 5.9:1 on
   black, full off-white when revealed), so copying gives the sentence once and screen readers read it
   normally. Reduced motion: full ink (globals.css). */
import { Fragment, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

const REST = 0.55;

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [REST, 1]);
  return <motion.span className="reveal-word" style={{ opacity }}>{children}</motion.span>;
}

export default function TextReveal({ children, className }) {
  const ref = useRef(null);
  // the last word is fully in by 90% of the way, i.e. just before the passage's middle reaches
  // the middle of the screen
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'center 0.5'] });
  const words = children.split(' ');
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <Word progress={scrollYProgress} range={[(0.9 * i) / words.length, (0.9 * (i + 1)) / words.length]}>{w}</Word>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </p>
  );
}
