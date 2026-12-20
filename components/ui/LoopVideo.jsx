'use client';

/* A short muted loop in a fixed-ratio frame, graded like every photo (--grade via .photo).
   The poster shows until the frame is within 300px of the viewport, then the MP4 is attached and
   autoplays. Under prefers-reduced-motion the MP4 is never attached: the poster stays.
   <LoopVideo src="/work/video/x.mp4" poster="/work/video/x-poster.jpg" width={1280} height={720} label="…" /> */
import { useEffect, useRef, useState } from 'react';

export default function LoopVideo({ src, poster, width, height, label, className = '' }) {
  const box = useRef(null);
  const [live, setLive] = useState(false);
  const [near, setNear] = useState(false); // the poster is only requested near the viewport, so it never competes with the hero image
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); if (!still) setLive(true); io.disconnect(); } }, { rootMargin: '300px' });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} className={`photo ${className}`} style={{ aspectRatio: `${width} / ${height}` }}>
      <video src={live ? src : undefined} poster={near ? poster : undefined} width={width} height={height} aria-label={label}
        autoPlay muted loop playsInline preload="none" />
    </div>
  );
}
