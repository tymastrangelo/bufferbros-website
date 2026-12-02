import Link from 'next/link';
import { BB } from '@/lib/site';
import { carName, photo } from '@/lib/photos';
import Gallery from '@/components/ui/Gallery';
import Compare from '@/components/ui/Compare';
import TextEffect from '@/components/ui/TextEffect';
import './portfolio.css';
import { OG } from '@/lib/meta';

export const metadata = {
  title: 'Our Work | Mobile Detailing in Marco Island & Naples',
  description: 'Client cars Buffer Bros has detailed in Marco Island and Naples, FL: exteriors, interiors, foam washes and before and after interiors.',
  alternates: { canonical: '/portfolio' },
  openGraph: { ...OG, title: 'Our Work | Buffer Bros Mobile Detailing', description: 'Client cars we have detailed in Marco Island and Naples: exteriors, interiors, foam washes and before and after photos.', url: '/portfolio' },
};

// Client cars only (the GMC photos are a crew member's truck). Everyday cars and luxury ones
// alternate on purpose, exteriors, interiors and foam shots throughout, nothing ranked
// exotics-first. Left out for clutter in the frame (hoses, the crew pickup, garage boxes, towels,
// plastic wrap, a dumpster, a tarp): bmw-exterior-01, bentley-exterior-01, aston-exterior-01/02/04,
// audi-exterior-01, audi-interior-01, aston-interior-01/02, mercedes-interior-02,
// defender-exterior-02/04/05, defender-foam-02/03, and mercedes-exterior-02/04 (the Mercedes would
// repeat). The two Bentley wheel clips were too shaky.
const GALLERY = [
  'traverse-exterior-01', 'defender-exterior-03', 'aston-exterior-02-hero', 'mini-exterior-01',
  'bentley-interior-02', 'mercedes-exterior-01', 'audi-foam-01', 'bmw-interior-01',
  'defender-exterior-01', 'mercedes-interior-01', 'aston-exterior-03', 'defender-foam-01',
  'bentley-interior-01', 'mercedes-exterior-03',
];

// All seven true before/after interior pairs, Lexus and RAM alternating.
const PAIRS = [
  { id: 'lexus-interior-04', label: 'Lexus RX, rear seats' },
  { id: 'ram-interior-03', label: 'RAM 1500, driver floor' },
  { id: 'lexus-interior-02', label: 'Lexus RX, driver footwell' },
  { id: 'lexus-interior-01', label: 'Lexus RX, rear door panel' },
  { id: 'ram-interior-02', label: 'RAM 1500, rear door panel' },
  { id: 'lexus-interior-03', label: 'Lexus RX, center console' },
];

const tile = (name) => {
  const { srcSet, width, height, alt } = photo(name);
  return { src: `/work/${name}.jpg`, sm: `/work/sm/${name}.jpg`, srcSet, width, height, alt, car: carName(name) };
};

export default function PortfolioPage() {
  const pairs = PAIRS.map((p) => ({
    ...p,
    before: photo(p.id.replace('interior-', 'interior-before-') + '-aligned'),
    after: photo(p.id.replace('interior-', 'interior-after-') + '-aligned'),
  }));

  return (
    <>
      {/* Scripts off: the title entrance shows in its finished state. */}
      <noscript>
        <style>{`.pf-head h1>span,.pf-head .lede>span{opacity:1!important;transform:none!important;filter:none!important}`}</style>
      </noscript>

      <section className="section pf-head" aria-labelledby="pf-title">
        <div className="container">
          <div className="rv-head">
            <div>
              <TextEffect as="h1" id="pf-title" className="display" delay={0.1}>Our work</TextEffect>
              <TextEffect as="p" className="lede mt-5" delay={0.5} stagger={0.03}>
                Client cars we have detailed in Marco Island and Naples, photographed on the job.
              </TextEffect>
            </div>
            <a href={BB.instagram} target="_blank" rel="noopener noreferrer" className="link">More on Instagram</a>
          </div>
        </div>
      </section>

      <section className="section pf-gallery" aria-label="Photos of our work">
        <div className="container">
          <Gallery items={GALLERY.map(tile)} />
        </div>
      </section>

      <section className="section section-gulf" aria-labelledby="pf-ba">
        <div className="container">
          <Compare pairs={pairs}>
            <h2 id="pf-ba" className="h2">Same car, a few hours apart.</h2>
          </Compare>
        </div>
      </section>

      <section className="section section-mist pf-close" aria-labelledby="pf-close">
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
