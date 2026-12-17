'use client';

/* Site header. Transparent over the top of the page (on the homepage it sits on the hero photo's
   dark scrim), a solid black bar with a hairline once the page scrolls (and while the phone menu is
   open). The full-colour logo; same container edges as every section. "Book now" (the blue
   primary) is always in the desktop bar; phones have the menu plus the bottom ActionBar. */
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BB } from '@/lib/site';
import { IconMenu, IconPhone, IconX } from '@/components/Icons';

export const NAV_LINKS = [
  { href: '/packages', label: 'The Detail' },
  { href: '/boats', label: 'Boats' },
  { href: '/portfolio', label: 'Our Work' },
  { href: '/about', label: 'About' },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [sheetTop, setSheetTop] = useState(null); // the bar's bottom edge (the season strip may sit above it)
  const bar = useRef(null);
  const toggle = useRef(null);
  const sheet = useRef(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);
  // phone menu: focus moves into it when it opens; Esc closes it and returns focus to the menu button
  useEffect(() => {
    if (!open) return;
    sheet.current?.querySelector('a')?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); }
      if (e.key !== 'Tab') return;
      // keep Tab inside the open menu: the menu button, then the sheet's links, then back around
      const f = [toggle.current, ...sheet.current.querySelectorAll('a')];
      const [first, last] = [f[0], f[f.length - 1]];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  if (pathname === '/connect') return null; // link-in-bio page is chromeless

  return (
    <header className="site-nav">
      {/* scripts off: no scroll state, so keep the bar solid */}
      <noscript><style>{'.nav-bar{background:var(--page);border-bottom-color:var(--line)}'}</style></noscript>
      <nav ref={bar} className={`nav-bar${scrolled || open ? ' is-solid' : ''}`} aria-label="Main">
        <div className="container flex h-16 items-center justify-between gap-4">
          <Link href="/" className="shrink-0" aria-label="Buffer Bros home">
            <img src="/images/logo-head-600.webp" srcSet="/images/logo-head-600.webp 600w, /images/logo-head-1200.webp 1200w" sizes="181px"
                 width="600" height="159" alt="Buffer Bros" className="h-12 w-auto" />
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className={`nav-link${pathname.startsWith(l.href) ? ' active' : ''}`}
                    aria-current={pathname.startsWith(l.href) ? 'page' : undefined}>
                {l.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <a href={BB.phoneHref} className="nav-link hidden lg:inline-flex items-center gap-1.5 num">
              <IconPhone size={16} /> {BB.phone}
            </a>
            <Link href="/booking" className="btn btn-primary btn-sm">Book now</Link>
          </div>

          <button
            ref={toggle}
            className="md:hidden -mr-2.5 h-11 w-11 grid place-items-center text-fg"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => { setSheetTop(bar.current?.getBoundingClientRect().bottom ?? null); setOpen(!open); }}
          >
            {open ? <IconX size={24} /> : <IconMenu size={24} />}
          </button>
        </div>
      </nav>

      {/* phone menu: full-width sheet under the bar */}
      <div ref={sheet} inert={!open} style={sheetTop != null ? { top: sheetTop } : undefined}
           className={`md:hidden fixed inset-x-0 top-[calc(4rem+env(safe-area-inset-top))] bottom-0 z-40 overflow-y-auto overscroll-contain pb-[calc(6rem+env(safe-area-inset-bottom))] bg-page transition-[opacity,transform] duration-200 ${open ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'}`}>
        <div className="container py-4 flex flex-col">
          {[{ href: '/', label: 'Home' }, ...NAV_LINKS].map((l, i) => (
            <Link key={l.href} href={l.href} style={{ transitionDelay: open ? `${60 + i * 35}ms` : '0ms' }}
                  className={`py-4 font-serif text-[2rem] leading-tight text-fg border-b border-line transition-[opacity,transform] duration-300 ease-out ${open ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>{l.label}</Link>
          ))}
          <div className="mt-8 flex flex-col gap-3">
            <Link href="/booking" className="btn btn-primary btn-block">Book a detail</Link>
            <a href={BB.smsHref} className="btn btn-outline btn-block">Text us at {BB.phone}</a>
          </div>
        </div>
      </div>
    </header>
  );
}
