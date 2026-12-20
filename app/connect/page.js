import Link from 'next/link';
import { BB } from '@/lib/site';
import './connect.css';
import { IconCalendar, IconCar, IconInstagram, IconPhone, IconStar, IconText } from '@/components/Icons';

export const metadata = {
  title: 'Book, Call or Text',
  description: 'Book a mobile detail online, call or text (239) 293-8511, leave a Google review or follow Buffer Bros on Instagram.',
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

/* Link-in-bio page: no nav, no footer, one column of big taps on the black page, under the
   full-colour logo (the same black-and-blue look as the Instagram it is linked from). */
export default function ConnectPage() {
  return (
    <section className="min-h-[100svh] flex items-center py-14">
      <div className="container">
        <div className="mx-auto w-full max-w-sm text-center">
          <Link href="/" aria-label="Buffer Bros home">
            <img src="/images/logo-600.webp" srcSet="/images/logo-600.webp 600w, /images/logo-1200.webp 1200w" sizes="18rem" alt="Buffer Bros" width="600" height="187" className="mx-auto h-auto w-72" />
          </Link>
          <h1 className="h3 mt-8 cn-title">Mobile detailing in Marco Island and Naples</h1>
          <span className="rule mx-auto" aria-hidden />
          <div className="mt-10 flex flex-col gap-3">
            {LINKS.map(({ href, label, icon: Icon, primary, external }) => {
              const cls = `btn btn-block cn-btn${primary ? ' btn-primary' : ''}`;
              const body = <><Icon size={20} aria-hidden="true" /> {label}</>;
              return href.startsWith('/') ? (
                <Link key={label} href={href} className={cls}>{body}</Link>
              ) : (
                <a key={label} href={href} className={cls} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{body}</a>
              );
            })}
          </div>
          <p className="small mt-10">&copy; {new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: 'America/New_York' }).format(new Date())} Buffer Bros Mobile Detailing LLC</p>
        </div>
      </div>
    </section>
  );
}
