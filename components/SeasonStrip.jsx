'use client';

/* Slim seasonal line above the nav (Tyler, Dec 2026: on purpose, for the season only; the
   October "no promo banner" rule stands the rest of the year). Scrolls away with the page,
   hides itself after SEASON.ends, and stays off the booking flow and the link-in-bio page. */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SEASON, seasonOn } from '@/lib/season';
import { IconArrowRight, IconSnow } from '@/components/Icons';

export default function SeasonStrip({ disc, on: serverOn }) {
  const pathname = usePathname();
  const [on, setOn] = useState(serverOn);
  useEffect(() => setOn(seasonOn()), []);
  if (!on || pathname === '/connect' || pathname === '/booking') return null;
  return (
    <Link href="/packages#plans" className="season-strip">
      <span className="container flex items-center justify-center gap-2.5 py-2.5 text-sm">
        <IconSnow size={16} aria-hidden className="shrink-0 opacity-80" />
        <span>
          <span className="font-semibold">{SEASON.headline}.</span>{' '}
          <span className="hidden sm:inline">Start a plan by {SEASON.endsLabel} and your first detail is {disc}% off.</span>
          <span className="sm:hidden">{disc}% off your first detail with a plan.</span>
        </span>
        <IconArrowRight size={14} aria-hidden className="shrink-0 season-arrow" />
      </span>
    </Link>
  );
}
