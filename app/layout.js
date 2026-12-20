import { Hanken_Grotesk, Ibarra_Real_Nova } from 'next/font/google';
import Script from 'next/script';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Attribution from '@/components/Attribution';
import ActionBar from '@/components/ActionBar';
import OfferPopup from '@/components/OfferPopup';
import SeasonStrip from '@/components/SeasonStrip';
import MotionRoot from '@/components/ui/MotionRoot';
import { getCatalog } from '@/lib/catalog';
import { addonNote, sentence } from '@/lib/format';
import { photo } from '@/lib/photos';
import { OG } from '@/lib/meta';
import './globals.css';

// Ibarra Real Nova for headings (roman, and the italic for the second line of the two-line headline
// device), Hanken Grotesk for everything else (globals.css --serif / --sans).
const serif = Ibarra_Real_Nova({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], variable: '--font-ibarra', display: 'swap' });
const sans = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-hanken', display: 'swap' });

/* LocalBusiness structured data — feeds Google's local results and knowledge panel.
   Opening hours come from the Google listing (S.hours.spec) and are left out when unknown;
   standalone services (S.standalone) carry their live price. */
const jsonLd = (hours, standalone) => ({
  '@context': 'https://schema.org',
  '@type': 'AutoWash',
  '@id': 'https://bufferbros.org/#business',
  name: 'Buffer Bros Mobile Detailing',
  legalName: 'Buffer Bros Mobile Detailing LLC',
  url: 'https://bufferbros.org',
  logo: 'https://bufferbros.org/images/black-logo.png',
  image: 'https://bufferbros.org/work/defender-exterior-01.jpg',
  description: 'Mobile car, truck and boat detailing in Marco Island and Naples, FL. We come to your driveway, garage or dock. One complete detail, priced by vehicle size.',
  telephone: '+1-239-293-8511',
  priceRange: '$$',
  areaServed: [
    { '@type': 'City', name: 'Marco Island', sameAs: 'https://en.wikipedia.org/wiki/Marco_Island,_Florida' },
    { '@type': 'City', name: 'Naples', sameAs: 'https://en.wikipedia.org/wiki/Naples,_Florida' },
  ],
  address: { '@type': 'PostalAddress', addressRegion: 'FL', addressCountry: 'US' },
  sameAs: [
    'https://www.instagram.com/bufferbros.fl',
    'https://www.facebook.com/profile.php?id=61560055724078',
    'https://maps.app.goo.gl/y6Ws2vG7vtHUXxGX7',
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Detailing services',
    itemListElement: [
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'The Detail', description: 'Complete interior and exterior mobile detail, priced by vehicle size.' } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Maintenance detailing plans', description: 'Weekly, bi-weekly or monthly recurring details at a lower per-visit rate.' } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Ceramic coating', description: 'Ceramic paint protection applied at your home.' } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Boat detailing', description: 'Mobile boat detailing at your dock, lift or trailer, quoted individually.' } },
      ...standalone.map((s) => ({ '@type': 'Offer', price: s.price, priceCurrency: 'USD', itemOffered: { '@type': 'Service', name: sentence(s.name), description: addonNote(s.note) } })),
    ],
  },
  potentialAction: {
    '@type': 'ReserveAction',
    target: { '@type': 'EntryPoint', urlTemplate: 'https://bufferbros.org/booking', actionPlatform: 'https://schema.org/DesktopWebPlatform' },
    result: { '@type': 'Reservation', name: 'Mobile detailing appointment' },
  },
  ...(hours ? { openingHoursSpecification: hours.spec } : {}),
});

// Every page renders per request so the live offer (strip, popup) is current on all of them: there is
// no incremental cache on Cloudflare (open-next.config.ts), so a prerendered page would keep the offer
// it was built with until the next deploy.
export const dynamic = 'force-dynamic';

// The browser chrome matches the black page (keywords, so no colour value lives outside the tokens).
export const viewport = { themeColor: 'black', colorScheme: 'dark' };

export const metadata = {
  metadataBase: new URL('https://bufferbros.org'),
  title: {
    default: 'Buffer Bros | Mobile Car Detailing in Marco Island & Naples',
    template: '%s | Buffer Bros Mobile Detailing',
  },
  description: 'Mobile car detailing in Marco Island and Naples, FL. We come to your driveway, garage or condo lot. One complete detail, priced by vehicle size. Pay after the detail.',
  icons: { icon: '/images/favicon.png', apple: '/images/apple-touch-icon.png' },
  openGraph: OG, // the shared fields (og:type included) for pages without their own openGraph
  twitter: { card: 'summary_large_image' },
};

// The copyright year in New York time, computed on the server and passed down (a client-side Date would differ on New Year's Eve).
const newYorkYear = () => new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: 'America/New_York' }).format(new Date());

export default async function RootLayout({ children }) {
  // The live offer from the dashboard (Marketing → Offers), already filled with the plan discount the booking page charges.
  const { offer, hours, loyaltyOn, standalone } = await getCatalog();
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(hours, standalone)).replace(/</g, '\\u003c') /* dashboard text can't close the tag */ }}
        />
      </head>
      <body>
        {/* keyboard users: the first Tab stop jumps past the strip and the header */}
        <a href="#main" className="btn btn-outline skip-link">Skip to content</a>
        <SeasonStrip offer={offer} />
        <Nav />
        <main id="main"><MotionRoot>{children}</MotionRoot></main>
        <Footer hours={hours?.summary} year={newYorkYear()} />
        <ActionBar />
        <Attribution />
        <OfferPopup offer={offer} loyaltyOn={loyaltyOn} photo={photo('defender-exterior-03', '22rem')} />
        {/* Load the library off the Ads ID: the GA4 id's loader (gtag/js?id=G-WG9M9W3RL8) 404s, which
            broke the whole tag. The GA4 destination config still serves, so both are configured below. */}
        <Script src="https://www.googletagmanager.com/gtag/js?id=AW-17448688864" strategy="afterInteractive" />
        <Script id="gtag-init" strategy="afterInteractive">{`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          var page = { page_location: location.href.replace(/\\/card\\/[^/?#]+/, '/card/') };
          gtag('config', 'AW-17448688864', page);
          gtag('config', 'G-WG9M9W3RL8', page);
        `}</Script>
      </body>
    </html>
  );
}
