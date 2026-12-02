'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BB } from '@/lib/site';
import { IconFacebook, IconInstagram, IconStar } from '@/components/Icons';

const LINK = 'inline-block py-1 hover:text-ink transition-colors';

export default function Footer({ hours }) {
  const pathname = usePathname();
  if (pathname === '/connect') return null;

  return (
    <footer className="border-t border-line pt-16 pb-10 text-ink-2">
      <div className="container">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <img src="/images/black-logo.png" alt="Buffer Bros" className="h-9 w-auto mb-5" />
            <p className="text-[0.9375rem] leading-relaxed max-w-xs">
              Mobile detailing in {BB.area}. We come to your driveway, dock or garage.
            </p>
            <p className="text-ink font-semibold mt-5 num">
              <a href={BB.phoneHref} className="link">{BB.phone}</a>
            </p>
            <p className="text-[0.9375rem]">{hours ? `Call or text. ${hours}` : `Call or text, ${BB.hours.toLowerCase()}`}</p>
          </div>
          <div>
            <h2 className="label mb-3">Services</h2>
            <ul className="space-y-1.5 text-[0.9375rem]">
              <li><Link href="/packages" className={LINK}>The Detail and pricing</Link></li>
              <li><Link href="/packages#plans" className={LINK}>Maintenance plans</Link></li>
              <li><Link href="/boats" className={LINK}>Boat detailing</Link></li>
              <li><Link href="/booking" className={LINK}>Book online</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="label mb-3">Company</h2>
            <ul className="space-y-1.5 text-[0.9375rem]">
              <li><Link href="/about" className={LINK}>About us</Link></li>
              <li><Link href="/portfolio" className={LINK}>Our work</Link></li>
              <li><a href={BB.reviews} target="_blank" rel="noopener noreferrer" className={`${LINK} inline-flex items-center gap-1.5`}><IconStar size={14} weight="fill" className="text-star" /> Google reviews</a></li>
              <li><Link href="/terms" className={LINK}>Terms</Link> and <Link href="/privacy" className={LINK}>privacy</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-line mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <p>&copy; {new Date().getFullYear()} Buffer Bros Mobile Detailing LLC.</p>
          <div className="flex gap-2">
            <a href={BB.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="h-11 w-11 grid place-items-center border border-line hover:bg-mist text-ink transition-colors"><IconInstagram size={20} /></a>
            <a href={BB.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="h-11 w-11 grid place-items-center border border-line hover:bg-mist text-ink transition-colors"><IconFacebook size={20} /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
