'use client';

/* Slim offer line above the nav (Tyler, Dec 2026: on purpose, only while an offer runs; the
   October "no promo banner" rule stands the rest of the year). Every word comes from the live
   offer (dashboard, Marketing → Offers). Scrolls away with the page, hides itself after the
   offer's last day, and stays off the booking flow and the link-in-bio page. Phones get one short
   line so the strip never pushes the hero down. */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { offerOn } from '@/lib/offer';
import { IconArrowRight, IconSnow } from '@/components/Icons';

export default function SeasonStrip({ offer }) {
  const pathname = usePathname();
  const [on, setOn] = useState(!!offer);
  useEffect(() => setOn(offerOn(offer)), [offer]);
  if (!on || pathname === '/connect' || pathname === '/booking') return null;
  return (
    <Link href={offer.href} className="season-strip">
      <span className="container flex items-center justify-center gap-2.5 py-2.5 text-[0.8125rem] sm:text-sm">
        {/* ponytail: the snowflake follows the offer's snow switch; add an icon field if another season wants its own */}
        {offer.snow && <IconSnow size={16} aria-hidden className="season-icon hidden sm:block shrink-0" />}
        <span className="truncate sm:whitespace-normal">
          <span className="hidden sm:inline"><span className="font-semibold">{offer.stripLead}</span>{offer.stripText && ` ${offer.stripText}`}</span>
          <span className="sm:hidden">{offer.stripShort}</span>
        </span>
        <IconArrowRight size={14} aria-hidden className="shrink-0 season-arrow" />
      </span>
    </Link>
  );
}
