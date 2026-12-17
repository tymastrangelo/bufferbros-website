'use client';

/* Adapted from Motion Primitives "Text Effect" (MIT, https://motion-primitives.com/docs/text-effect):
   splits text per word or per line ("\n") and staggers the fade-in-blur preset. Kept: the preset
   values and the default stagger times. Changed: the animated spans are the only copy of the text
   (no hidden duplicate), so selecting and copying it gives the sentence once and screen readers
   read it as normal text. Dropped: the other presets, exit animations, trigger and callbacks.
   The two-line headline device: with per="word", a "\n" starts the second line, set in the
   italic on its own line ("Detailed in\nyour driveway."). */
import { Fragment } from 'react';
import { motion } from 'motion/react';

const STAGGER = { word: 0.05, line: 0.1 };
const SEGMENT = {
  hidden: { opacity: 0, y: 20, filter: 'blur(12px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
};

export default function TextEffect({ children, as = 'p', per = 'word', delay = 0, stagger, duration = 0.7, className, ...rest }) {
  const Tag = motion[as];
  const transition = { duration, ease: [0.22, 1, 0.36, 1] };
  const words = (text, k) => text.split(/(\s+)/).map((p, i) => (/^\s+$/.test(p) ? p : (
    <motion.span key={`${k}-${i}`} className="inline-block whitespace-pre" variants={SEGMENT} transition={transition}>{p}</motion.span>
  )));
  const lines = children.split('\n');
  let body;
  if (per === 'line') {
    body = lines.map((p, i) => <motion.span key={i} className="block" variants={SEGMENT} transition={transition}>{p}</motion.span>);
  } else if (lines.length > 1) {
    // a space text node between the block lines, so the plain text reads "Detailed in your driveway."
    body = lines.map((l, n) => (n === 0
      ? <span key={n} className="block">{words(l, n)}</span>
      : <Fragment key={n}>{' '}<em className="block">{words(l, n)}</em></Fragment>));
  } else {
    body = words(children, 0);
  }
  return (
    <Tag className={className} initial="hidden" animate="visible"
         variants={{ visible: { transition: { delayChildren: delay, staggerChildren: stagger ?? STAGGER[per] } } }} {...rest}>
      {body}
    </Tag>
  );
}
