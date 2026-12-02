'use client';

/* One MotionConfig around every page (app/layout.js): motion components honour the visitor's
   reduced-motion setting everywhere. */
import { MotionConfig } from 'motion/react';

export default function MotionRoot({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
