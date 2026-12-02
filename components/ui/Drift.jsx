'use client';

/* Moves its children `by` px faster than the page while they pass through the viewport, so a photo
   laid over another (or over a section edge) reads as nearer. Reduced motion: still (globals.css). */
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

export default function Drift({ by = 24, as = 'div', className, children }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [by, -by]);
  const Tag = motion[as];
  return <Tag ref={ref} className={className} data-parallax="" style={{ y }}>{children}</Tag>;
}
