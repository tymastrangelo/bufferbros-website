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
  title: 'The Detail & Pricing | Mobile Car Detailing',
  description: 'One complete detail, inside and out, priced by vehicle size, for cars, SUVs and trucks in Marco Island and Naples, FL. Extras and maintenance plans.',
  alternates: { canonical: '/packages' },
  openGraph: {
    ...OG,
    title: 'The Detail & Pricing | Buffer Bros Mobile Detailing',
    description: 'One complete detail, inside and out, priced by vehicle size, for cars, SUVs and trucks in Marco Island and Naples. Extras and maintenance plans.',
    url: '/packages',
  },
};

// One whole-car photo per size, everyday and luxury mixed: a Mini for cars, the 2-row Audi Q8 for
// midsize, the 3-row Defender 130 for large. All three are 4:3, so they stack in one 4:3 frame
// with nothing cropped.
const SIZE_PHOTO = { sedan: 'mini-exterior-01', midsize: 'audi-exterior-01', large: 'defender-exterior-01' };
const OPEN_SIZES = '(min-width: 1024px) 40rem, 330px';
const PHOTO_SIZES = '(min-width: 960px) 36rem, 330px';

export default async function PackagesPage() {
  const catalog = await getCatalog();
  const slides = Object.fromEntries(
    Object.entries(SIZE_PHOTO).map(([id, n]) => [id, { img: photo(n, OPEN_SIZES), car: carName(n) }]));
  return (
    <>
      {/* Scripts off: every entrance in its finished state. */}
      <noscript>
        <style>{`.pk-title>span,.pk-lede,.pk-pick,.pk-figure,.photo,.photo img,[data-parallax]{opacity:1!important;transform:none!important;clip-path:none!important}.pk-stage img:not(.is-on){opacity:0!important}.pk-title>span{filter:none!important}`}</style>
      </noscript>
      <PackagesClient catalog={catalog} slides={slides}
                      inside={photo('mercedes-interior-01', PHOTO_SIZES)}
                      close={photo('traverse-exterior-01', PHOTO_SIZES)} />
    </>
  );
}
