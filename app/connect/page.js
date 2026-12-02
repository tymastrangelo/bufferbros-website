import Link from 'next/link';
import { BB } from '@/lib/site';
import { IconCalendar, IconCar, IconInstagram, IconPhone, IconStar, IconText } from '@/components/Icons';

export const metadata = {
  title: 'Connect with Buffer Bros',
  description: 'Book, call, text, or follow Buffer Bros Mobile Detailing in Marco Island and Naples, FL.',
  alternates: { canonical: '/connect' },
  robots: { index: false },
};

const LINKS = [
  { href: '/booking', label: 'Book a detail', icon: IconCalendar, primary: true },
  { href: BB.smsHref, label: 'Text us', icon: IconText },
  { href: BB.phoneHref, label: 'Call us', icon: IconPhone },
  { href: '/packages', label: 'The Detail and pricing', icon: IconCar },
  { href: BB.reviewLink, label: 'Leave a Google review', icon: IconStar, external: true },
  { href: BB.instagram, label: 'Instagram', icon: IconInstagram, external: true },
];

/* Link-in-bio page: no nav, no footer, one column of big taps. The logo is the black asset
   inverted to white (the transparent-logo.png has a blue subline and no plain variant exists). */
export default function ConnectPage() {
  return (
    <section className="section-gulf min-h-[100svh] flex items-center py-14">
      <div className="container">
        <div className="mx-auto w-full max-w-sm text-center">
          <Link href="/" aria-label="Buffer Bros home">
            <img src="/images/black-logo.png" alt="Buffer Bros" width="1350" height="400" className="mx-auto h-auto w-48" style={{ filter: 'brightness(0) invert(1)' }} />
          </Link>
          <h1 className="h3 mt-6">Mobile detailing in Marco Island and Naples</h1>
          <div className="mt-8 flex flex-col gap-3">
            {LINKS.map(({ href, label, icon: Icon, primary, external }) => {
              const cls = `btn btn-block ${primary ? 'btn-primary' : 'btn-glass'}`;
              const body = <><Icon size={20} aria-hidden="true" /> {label}</>;
              return href.startsWith('/') ? (
                <Link key={label} href={href} className={cls}>{body}</Link>
              ) : (
                <a key={label} href={href} className={cls} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{body}</a>
              );
            })}
          </div>
          <p className="small mt-10">&copy; {new Date().getFullYear()} Buffer Bros Mobile Detailing LLC</p>
        </div>
      </div>
    </section>
  );
}
