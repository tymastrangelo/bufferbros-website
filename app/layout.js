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
import { addonNote, sentence, sizeName } from '@/lib/format';
import { photo } from '@/lib/photos';
import { OG } from '@/lib/meta';
import { BB } from '@/lib/site';
import './globals.css';

// Ibarra Real Nova for headings (roman, and the italic for the second line of the two-line headline
// device), Hanken Grotesk for everything else (globals.css --serif / --sans).
const serif = Ibarra_Real_Nova({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], variable: '--font-ibarra', display: 'optional', preload: true, adjustFontFallback: true });
const sans = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-hanken', display: 'optional' });

/* Structured data on every page: the business (AutoWash) and the site (WebSite, for the site name in
   results). AutoWash is schema.org's car-wash type under AutomotiveBusiness > LocalBusiness: the
   closest one to car detailing (there is no detailing or mobile-service type), and it says more than
   a bare LocalBusiness. Kept.
   - Mobile business: no street address (region only) and `geo` is the Marco Island centroid, not a
     premises. areaServed is the service area: Marco Island, Goodland, Isles of Capri and south Naples
     to Fiddler's Creek (ZIP 34145, 34140, 34114). Not north Naples.
   - Live data only: opening hours from the Google listing (S.hours.spec, left out when unknown), The
     Detail's price per vehicle size and the standalone services' prices from getCatalog().
   - No aggregateRating: Google's review-snippet rules forbid marking up ratings collected on another
     site (the rating is Google's), and a business's own LocalBusiness rating never shows stars anyway.
   - serviceType lives on each Service (it is not a LocalBusiness property). No public email exists. */
const SITE = 'https://bufferbros.org';
const wiki = (page) => `https://en.wikipedia.org/wiki/${page}`;
const postal = (addressLocality, postalCode) => ({ '@type': 'PostalAddress', addressLocality, addressRegion: 'FL', postalCode, addressCountry: 'US' });
const DETAIL_ID = `${SITE}/#the-detail`;
const jsonLd = (S) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'AutoWash',
      '@id': `${SITE}/#business`,
      name: 'Buffer Bros Mobile Detailing',
      legalName: 'Buffer Bros Mobile Detailing LLC',
      url: SITE,
      logo: `${SITE}/images/black-logo.png`,
      image: `${SITE}/work/defender-exterior-01.jpg`,
      description: 'Mobile car, truck and boat detailing on Marco Island, Goodland, Isles of Capri and in south Naples up to Fiddler\u2019s Creek, FL. We come to your driveway, garage or dock. One complete detail, priced by vehicle size.',
      telephone: '+1-239-293-8511',
      priceRange: '$$',
      foundingDate: '2023',
      address: { '@type': 'PostalAddress', addressRegion: 'FL', addressCountry: 'US' },
      geo: { '@type': 'GeoCoordinates', latitude: 25.9412, longitude: -81.7184 },
      hasMap: BB.reviews,
      areaServed: [
        { '@type': 'City', name: 'Marco Island', sameAs: wiki('Marco_Island,_Florida'), address: postal('Marco Island', '34145') },
        { '@type': 'Place', name: 'Goodland', sameAs: wiki('Goodland,_Florida'), address: postal('Goodland', '34140') },
        { '@type': 'Place', name: 'Isles of Capri', sameAs: wiki('Isles_of_Capri,_Florida'), address: postal('Isles of Capri') },
        {
          '@type': 'Place',
          name: 'South Naples, to Fiddler\u2019s Creek',
          containedInPlace: { '@type': 'City', name: 'Naples', sameAs: wiki('Naples,_Florida') },
          address: postal('Naples', '34114'),
        },
      ],
      sameAs: [BB.instagram, BB.facebook, BB.reviews],
      makesOffer: S.sizes.filter((s) => S.detail.pricing[s.id]?.price).map((s) => ({
        '@type': 'Offer',
        name: `${S.detail.name} (${sizeName(s)})`,
        price: S.detail.pricing[s.id].price,
        priceCurrency: 'USD',
        itemOffered: { '@id': DETAIL_ID },
      })),
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Detailing services',
        itemListElement: [
          { '@type': 'Offer', itemOffered: { '@type': 'Service', '@id': DETAIL_ID, name: S.detail.name, serviceType: 'Mobile car detailing', description: 'Complete interior and exterior mobile detail, priced by vehicle size.' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Maintenance detailing plans', serviceType: 'Mobile car detailing', description: 'Weekly, bi-weekly or monthly recurring details at a lower per-visit rate.' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Ceramic coating', serviceType: 'Ceramic coating', description: 'Ceramic paint protection applied at your home.' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Boat detailing', serviceType: 'Mobile boat detailing', description: 'Mobile boat detailing at your dock, lift or trailer, quoted individually.' } },
          ...S.standalone.map((s) => ({ '@type': 'Offer', price: s.price, priceCurrency: 'USD', itemOffered: { '@type': 'Service', name: sentence(s.name), serviceType: sentence(s.name), description: addonNote(s.note) } })),
        ],
      },
      potentialAction: {
        '@type': 'ReserveAction',
        target: { '@type': 'EntryPoint', urlTemplate: `${SITE}/booking`, actionPlatform: ['https://schema.org/DesktopWebPlatform', 'https://schema.org/MobileWebPlatform'] },
        result: { '@type': 'Reservation', name: 'Mobile detailing appointment' },
      },
      ...(S.hours ? { openingHoursSpecification: S.hours.spec } : {}),
    },
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: SITE, name: 'Buffer Bros', alternateName: 'Buffer Bros Mobile Detailing', publisher: { '@id': `${SITE}/#business` } },
  ],
});

// Every page renders per request so the live offer (strip, popup) is current on all of them: there is
// no incremental cache on Cloudflare (open-next.config.ts), so a prerendered page would keep the offer
// it was built with until the next deploy.
export const dynamic = 'force-dynamic';

// The browser chrome matches the black page (keywords, so no colour value lives outside the tokens).
export const viewport = { themeColor: 'black', colorScheme: 'dark' };

// Defaults for every page. Each indexable page sets its own title, description, canonical and
// openGraph (with OG spread in: Next replaces a parent's openGraph whole). No canonical here: a page
// that forgot its own would inherit the home page's. The template does not apply to app/page.js (same
// segment), so the home title is the default below.
export const metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: 'Mobile Car Detailing in Marco Island & Naples | Buffer Bros',
    template: '%s | Buffer Bros Mobile Detailing',
  },
  description: 'Mobile car detailing on Marco Island, Goodland, Isles of Capri and south Naples, FL. We come to you. One complete detail, priced by vehicle size, paid after.',
  applicationName: 'Buffer Bros',
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  icons: { icon: '/images/favicon.png', apple: '/images/apple-touch-icon.png' },
  openGraph: OG, // the shared fields (og:type, locale, image) for pages without their own openGraph
  twitter: { card: 'summary_large_image' },
};

// The copyright year in New York time, computed on the server and passed down (a client-side Date would differ on New Year's Eve).
const newYorkYear = () => new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: 'America/New_York' }).format(new Date());

export default async function RootLayout({ children }) {
  // The live offer from the dashboard (Marketing → Offers), already filled with the plan discount the booking page charges.
  const S = await getCatalog();
  const { offer, hours, loyaltyOn } = S;
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(S)).replace(/</g, '\\u003c') /* dashboard text can't close the tag */ }}
        />
      </head>
      <body>
        {/* keyboard users: the first Tab stop jumps past the strip and the header */}
        <a href="#main" className="btn btn-outline skip-link">Skip to content</a>
        <SeasonStrip offer={offer} />
        <Nav />
        <main id="main"><MotionRoot>{children}</MotionRoot></main>
        <Footer hours={hours?.summary} year={newYorkYear()} gift={!!S.gift?.on} />
        <ActionBar />
        <Attribution />
        <OfferPopup offer={offer} loyaltyOn={loyaltyOn} photo={photo('defender-exterior-03', '22rem')} />
        {/* Load the library off the Ads ID: the GA4 id's loader (gtag/js?id=G-WG9M9W3RL8) 404s, which
            broke the whole tag. The GA4 destination config still serves, so both are configured below. */}
        <Script src="https://www.googletagmanager.com/gtag/js?id=AW-17448688864" strategy="lazyOnload" />
        <Script id="gtag-init" strategy="afterInteractive">{`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          var page = { page_location: location.href.replace(/\\/(card|agree|receipt|offer|gift(?:\\/order)?)\\/[^/?#]+/, '/$1/').replace(/([?&](?:gift|offer)=)[^&#]+/, '$1') };
          gtag('config', 'AW-17448688864', page);
          gtag('config', 'G-WG9M9W3RL8', page);
        `}</Script>
      </body>
    </html>
  );
}
