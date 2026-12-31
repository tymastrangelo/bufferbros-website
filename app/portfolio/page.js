import Link from 'next/link';
import { BB } from '@/lib/site';
import { carName, photo } from '@/lib/photos';
import Photo from '@/components/ui/Photo';
import Gallery from '@/components/ui/Gallery';
import Compare from '@/components/ui/Compare';
import TextEffect from '@/components/ui/TextEffect';
import './portfolio.css';
import { OG } from '@/lib/meta';

export const metadata = {
  title: { absolute: 'Our Work | Car and Boat Detailing Photos | Buffer Bros' },
  description: 'Photos of client cars and boats Buffer Bros has detailed on Marco Island and in Naples, FL: exteriors, interiors, foam washes and before and after interiors.',
  alternates: { canonical: '/portfolio' },
  openGraph: { ...OG, title: 'Our Work | Buffer Bros Mobile Detailing', description: 'Client cars and boats we have detailed on Marco Island and in Naples: exteriors, interiors, foam washes and before and after photos.', url: '/portfolio' },
};

// Client cars only (the GMC photos are a crew member's truck). Every tile is shown whole (the
// viewer opens the original), so only frames with no crew truck, pumps, hoses, boxes, dumpster or
// towels are here. Left out: traverse-exterior-01 (silver pickup behind), mercedes-exterior-01
// (crew truck at the right edge), bmw-interior-01 (dumpster), audi-foam-01 and the other foam shots
// with hoses, boat-side-01 (truck sliver) and boat-cockpit-01 (ladder), plus the older exclusions
// (bmw/bentley exteriors, aston-exterior-01/02, defender-exterior-02/04, towel and plastic-wrap
// interiors). defender-exterior-01 opens the page. The order balances the three columns at 1440 and
// 1024 and the two on phones (checked in the browser), with no car twice in a row in a column.
const GALLERY = [
  'mini-exterior-01', 'boat-outboard-02', 'genesis-interior-after-01', 'lexus-gx-exterior-01',
  'audi-exterior-01', 'mercedes-exterior-03', 'bentley-interior-01', 'ram-interior-after-03',
  'lexus-interior-after-02', 'mercedes-interior-01', 'boat-bow-02', 'lexus-gx-exterior-02',
  'rangerover-interior-01', 'bentley-interior-02', 'aston-exterior-03', 'genesis-interior-after-02',
  'defender-foam-01',
];

// True before/after pairs. Only pairs whose two photos line up under the slider go here.
const PAIRS = [
  { id: 'genesis-interior-02', label: 'Genesis, middle rear seat' },
  { id: 'lexus-interior-05', label: 'Lexus RX, cargo area' },
  { id: 'boat-bow-03', label: 'NauticStar deck boat, bow' },
];

const tile = (name) => {
  const { srcSet, width, height, alt } = photo(name);
  return { src: `/work/${name}.jpg`, sm: `/work/sm/${name}.jpg`, srcSet, width, height, alt, car: carName(name) };
};

export default function PortfolioPage() {
  const pairs = PAIRS.map((p) => ({
    ...p,
    before: photo(p.id.replace(/-(\d+)$/, '-before-$1-aligned')),
    after: photo(p.id.replace(/-(\d+)$/, '-after-$1-aligned')),
  }));

  return (
    <>
      {/* Scripts off: the title entrance shows in its finished state. */}
      <noscript>
        <style>{`.pf-head h1>span,.pf-head .lede>span,.pf-open,.pf-open img{opacity:1!important;transform:none!important;filter:none!important}`}</style>
      </noscript>

      <section className="section pf-head" aria-labelledby="pf-title">
        <div className="container split split-wide">
          <div>
            <TextEffect as="h1" id="pf-title" className="display" delay={0.1}>Our work</TextEffect>
            <span className="rule" aria-hidden />
            <TextEffect as="p" className="lede mt-6" delay={0.5} stagger={0.03}>
              Client cars and boats we&rsquo;ve done in Marco Island and Naples. We took these on the job.
            </TextEffect>
            <p className="mt-6"><a href={BB.instagram} target="_blank" rel="noopener noreferrer" className="link">More on Instagram</a></p>
          </div>
          <figure className="pf-open">
            <Photo name="defender-exterior-01" priority sizes="(min-width: 960px) 42rem, 330px" />
            <figcaption>Land Rover Defender, finished</figcaption>
          </figure>
        </div>
      </section>

      <section className="section section-flush" aria-labelledby="pf-ba">
        <div className="container">
          <Compare pairs={pairs}>
            <h2 id="pf-ba" className="h2 turn">Same car, <em>a few hours apart.</em></h2>
          </Compare>
        </div>
      </section>

      <section className="section pf-gallery" aria-label="Photos of our work">
        <div className="container">
          <Gallery items={GALLERY.map(tile)} />
        </div>
      </section>

      <section className="section section-raised" aria-labelledby="pf-close">
        <div className="container rv-head">
          <h2 id="pf-close" className="h2">Pick a time.</h2>
          <div className="close-actions" style={{ marginTop: 0 }}>
            <Link href="/booking" className="btn btn-primary">See open times</Link>
            <a href={BB.phoneHref} className="link num">Call {BB.phone}</a>
          </div>
        </div>
      </section>
    </>
  );
}
