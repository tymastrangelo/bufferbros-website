'use client';

/* A section photo in a fixed frame that eases from 1.06 to 1 as it rises into view, then holds.
   The frame matches the photo's own shape, so at rest the whole photo shows. Reduced motion: still
   (globals.css drops the transform). Usually rendered through <Photo name scroll> (Photo.jsx);
   use it directly from a client component with `img={photo(name, sizes)}` from lib/photos. */
import { useRef } from 'react';
import { motion, useScroll, useTransform, useInView } from 'motion/react';
import { AvifSource } from './Pic';

export default function ScrollPhoto({ img, className = '', style }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  // the <img> is only rendered near the viewport: native lazy loading fetches ~2500px ahead on slow links, which competes with the hero
  const near = useInView(ref, { once: true, margin: '0px 0px 400px 0px' });
  const scale = useTransform(scrollYProgress, [0, 1], [1.06, 1]);
  return (
    <div ref={ref} className={`photo ${className}`} style={{ aspectRatio: `${img.width} / ${img.height}`, ...style }}>
      {near && (
        <picture>
          <AvifSource srcSet={img.srcSet} sizes={img.sizes} />
          <motion.img {...img} loading="lazy" decoding="async" style={{ scale }} />
        </picture>
      )}
    </div>
  );
}
