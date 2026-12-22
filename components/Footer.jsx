'use client';

/* Footer: a hairline on top, the full-colour logo, area, phone, two link columns, socials. */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BB } from '@/lib/site';
import { IconFacebook, IconInstagram, IconStar } from '@/components/Icons';

const LINK = 'tap py-1 hover:text-fg transition-colors';
// keep a time range (8 AM to 6 PM) on one line: no break inside it
const noBreak = (t) => t.replace(/(\d) (AM|PM)/gi, '$1\u00a0$2').replace(/ to (\d)/g, '\u00a0to\u00a0$1');

export default function Footer({ hours, year, gift }) {
  const pathname = usePathname();
  if (pathname === '/connect') return null;

  return (
    <footer className="border-t border-line pt-16 pb-10 text-fg-2">
      <div className="container">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <img src="/images/logo-600.webp" srcSet="/images/logo-600.webp 600w, /images/logo-1200.webp 1200w" sizes="282px"
                 width="600" height="187" alt="Buffer Bros" loading="lazy" className="h-[5.5rem] w-auto mb-6" />
            <p className="text-[0.9375rem] leading-relaxed max-w-xs">
              Mobile detailing in <Link href="/marco-island" className="link">Marco Island</Link> and <Link href="/naples" className="link">south Naples</Link>, FL. We come to your driveway, dock or garage.
            </p>
            <p className="text-fg font-semibold mt-5 num">
              <a href={BB.phoneHref} className="link">{BB.phone}</a>
            </p>
            <p className="text-[0.9375rem]">{noBreak(hours ? `Call or text. ${hours}` : `Call or text, ${BB.hours.toLowerCase()}`)}</p>
          </div>
          <div>
            <h2 className="label mb-3">Services</h2>
            <ul className="text-[0.9375rem]">
              <li><Link href="/packages" className={LINK}>The Detail and pricing</Link></li>
              <li><Link href="/packages#plans" className={LINK}>Maintenance plans</Link></li>
              <li><Link href="/boats" className={LINK}>Boat detailing</Link></li>
              <li><Link href="/booking" className={LINK}>Book online</Link></li>
              {gift && <li><Link href="/gift" className={LINK}>Gift a detail</Link></li>}
            </ul>
          </div>
          <div>
            <h2 className="label mb-3">Company</h2>
            <ul className="text-[0.9375rem]">
              <li><Link href="/about" className={LINK}>About us</Link></li>
              <li><Link href="/portfolio" className={LINK}>Our work</Link></li>
              <li><a href={BB.reviews} target="_blank" rel="noopener noreferrer" className={`${LINK} gap-1.5`}><IconStar size={14} weight="fill" aria-hidden /> Google reviews</a></li>
              <li className="flex items-center"><Link href="/terms" className={`${LINK} min-w-11 -mr-0.5`}>Terms</Link><span className="px-1">and</span><Link href="/privacy" className={LINK}>privacy</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-line mt-12 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm">
          <p>&copy; {year} Buffer Bros Mobile Detailing LLC.</p>
          <div className="flex gap-2">
            <a href={BB.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="h-11 w-11 grid place-items-center border border-line hover:bg-surface-2 hover:border-line-strong text-fg transition-colors"><IconInstagram size={20} /></a>
            <a href={BB.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="h-11 w-11 grid place-items-center border border-line hover:bg-surface-2 hover:border-line-strong text-fg transition-colors"><IconFacebook size={20} /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
