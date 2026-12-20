'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BB } from '@/lib/site';
import { IconText } from '@/components/Icons';

/* Phones: Book and Text stay one tap away on every page (the booking page has
   its own price bar, the link-in-bio page has no chrome). On the homepage the bar
   stays tucked while the hero's own vehicle picker (#hero-picker) is on screen or
   still below, and slides up once the picker has scrolled past. */
export default function ActionBar() {
  const pathname = usePathname();
  const [tucked, setTucked] = useState(false);

  useEffect(() => {
    const picker = document.getElementById('hero-picker');
    if (!picker) { setTucked(false); return; }
    const io = new IntersectionObserver(([e]) => setTucked(e.isIntersecting || e.boundingClientRect.top > 0));
    io.observe(picker);
    return () => io.disconnect();
  }, [pathname]);

  if (pathname === '/booking' || pathname === '/connect' || pathname.startsWith('/card/') || pathname.startsWith('/r/')) return null;
  return (
    <>
      <div className="h-[calc(4.5rem+env(safe-area-inset-bottom))] md:hidden" aria-hidden />
      {/* tucked off screen: out of the tab order too */}
      <div className={`action-bar md:hidden flex gap-2.5${tucked ? ' is-tucked' : ''}`} inert={tucked}>
        <a href={BB.smsHref} className="btn btn-outline shrink-0 px-4" aria-label="Text us">
          <IconText size={20} /> Text
        </a>
        <Link href="/booking" className="btn btn-primary grow">Book a detail</Link>
      </div>
    </>
  );
}
