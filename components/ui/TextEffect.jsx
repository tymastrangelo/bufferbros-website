'use client';

/* Adapted from Motion Primitives "Text Effect" (MIT, https://motion-primitives.com/docs/text-effect):
   splits text per word or per line ("\n") and staggers the fade-in-blur preset. Kept: the preset
   values and the default stagger times. Changed: the animated spans are the only copy of the text
   (no hidden duplicate), so selecting and copying it gives the sentence once and screen readers
   read it as normal text. Dropped: the other presets, exit animations, trigger and callbacks. */
import { motion } from 'motion/react';

const STAGGER = { word: 0.05, line: 0.1 };
const SEGMENT = {
  hidden: { opacity: 0, y: 20, filter: 'blur(12px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
};

export default function TextEffect({ children, as = 'p', per = 'word', delay = 0, stagger, duration = 0.7, className, ...rest }) {
  const Tag = motion[as];
  const parts = per === 'line' ? children.split('\n') : children.split(/(\s+)/);
  return (
    <Tag className={className} initial="hidden" animate="visible"
         variants={{ visible: { transition: { delayChildren: delay, staggerChildren: stagger ?? STAGGER[per] } } }} {...rest}>
      {parts.map((p, i) => (/^\s+$/.test(p) ? p : (
        <motion.span key={i} className={per === 'line' ? 'block' : 'inline-block whitespace-pre'}
                     variants={SEGMENT} transition={{ duration, ease: [0.22, 1, 0.36, 1] }}>
          {p}
        </motion.span>
      )))}
    </Tag>
  );
}
