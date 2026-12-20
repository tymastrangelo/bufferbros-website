import { getCatalog } from '@/lib/catalog';
import { carName, photo } from '@/lib/photos';
import PackagesClient from '@/components/PackagesClient';
import './packages.css';
import { OG } from '@/lib/meta';

/* The Detail (Dec 2026 rebuild on the homepage's design system, docs/design-system.md). Live data:
   prices, times, extras, the plan discount and the live offer's plans line (getCatalog). Photos are resolved here and passed to
   the client component as plain <img> attributes. */

// Rendered per request so prices are live (see app/page.js).
export const dynamic = 'force-dynamic';

export const metadata = {
  title: { absolute: 'Car Detailing Prices, Marco Island & Naples | Buffer Bros' },
  description: 'One complete detail, inside and out, priced by vehicle size, for cars, SUVs and trucks on Marco Island and in south Naples, FL. Extras and maintenance plans.',
  alternates: { canonical: '/packages' },
  openGraph: {
    ...OG,
    title: 'The Detail & Pricing | Buffer Bros Mobile Detailing',
    description: 'One complete detail, inside and out, priced by vehicle size, for cars, SUVs and trucks in Marco Island and Naples. Extras and maintenance plans.',
    url: '/packages',
  },
};

// Whole-car photos with nothing else in frame (the Traverse is the homepage hero, and a pickup sits behind it): the Mini opens, the S-Class closes.
const HERO_PHOTO = 'mini-exterior-01';
const CLOSE_PHOTO = 'mercedes-exterior-03';
const PHOTO_SIZES = '(min-width: 960px) 42rem, 330px';
const CLOSE_SIZES = '(min-width: 960px) 36rem, 330px';

export default async function PackagesPage() {
  const catalog = await getCatalog();
  return (
    <>
      {/* Scripts off: every entrance in its finished state. */}
      <noscript>
        <style>{`.hero-frame,.hero-title span,.hero-title em,.hero-aside>*,.picker-wrap,.pk-book,.rule,.photo,.photo img,[data-parallax]{opacity:1!important;transform:none!important;clip-path:none!important}.hero-title span{filter:none!important}`}</style>
      </noscript>
      <PackagesClient catalog={catalog}
                      hero={{ img: photo(HERO_PHOTO, '100vw'), car: carName(HERO_PHOTO) }}
                      inside={photo('mercedes-interior-01', PHOTO_SIZES)}
                      close={photo(CLOSE_PHOTO, CLOSE_SIZES)} />
    </>
  );
}
