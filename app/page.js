import Link from 'next/link';
import { BB } from '@/lib/site';
import { getCatalog } from '@/lib/catalog';
import { getReviews } from '@/lib/reviews';
import { addonName } from '@/lib/format';
import { carName, photo } from '@/lib/photos';
import Hero from '@/components/home/Hero';
import OfferNote from '@/components/OfferNote';
import Photo from '@/components/ui/Photo';
import TextReveal from '@/components/ui/TextReveal';
import Drift from '@/components/ui/Drift';
import Compare from '@/components/ui/Compare';
import NumberTicker from '@/components/ui/NumberTicker';
import Reviews from '@/components/ui/Reviews';
import Gallery from '@/components/ui/Gallery';
import Faq from '@/components/ui/Faq';
import { IconAnchor, IconCheck } from '@/components/Icons';
import { OG } from '@/lib/meta';

/* Homepage (Dec 2026 overhaul, approved by Tyler). Live data: prices + rating (getCatalog),
   reviews (getReviews), open times (/api/openings, fetched by the hero). Photos: public/work
   (manifest.json, lib/photos.js). The design system and its rules: docs/design-system.md. */

// Rendered per request (open-next.config.ts has no incremental cache, so an ISR page would keep
// its build-time prices on Cloudflare).
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Mobile Car Detailing in Naples & Marco Island, FL | Buffer Bros',
  description: 'Mobile car detailing in Naples and Marco Island, FL. We come to your driveway, garage or condo lot. One complete detail, priced by vehicle size.',
  alternates: { canonical: '/' },
  openGraph: {
    ...OG,
    title: 'Mobile Car Detailing in Naples & Marco Island, FL | Buffer Bros',
    description: 'We come to your driveway, garage or condo lot in Naples and Marco Island. One complete detail, priced by vehicle size, paid after.',
    url: '/',
  },
};

// ponytail: phones are told 330px so a 3x screen takes the 1000px copy (2.8x at 358px wide, still
// sharp) instead of the 2000px original; that keeps phone image weight before scrolling under 1 MB.
const PHOTO_SIZES = '(min-width: 960px) 36rem, 330px';

// Whole-car shots, luxury and everyday mixed so the rotation never reads as an exotics reel. The
// Aston opens (owner's pick); its file is a crop-only hero cut that loses most of the hose at the
// left edge (manifest notes). Shown whole in a 4:3 frame; `origin` anchors the slow 1.05 drift on
// the side where the car sits closest to the edge, so the drift never trims the car. `grade`
// replaces the site grade for one photo: the Aston was shot in harder sun, so it gets less
// contrast to sit with the other three.
const HERO = [
  { name: 'aston-exterior-02-hero', origin: '0% 40%', grade: 'brightness(1.05) contrast(0.92) saturate(1.02)' },
  { name: 'defender-exterior-01', origin: '0% 50%' },
  { name: 'traverse-exterior-01', origin: '30% 50%' },
  { name: 'mercedes-exterior-02', origin: '50% 50%' },
];

// The scroll statement under the hero. One plain string; swap the line here.
const STATEMENT = 'We’re local to Marco Island and Naples. We pull up with everything we need, and a few hours later your car looks like the day you bought it.';

const PAIRS = [
  { id: 'lexus-interior-04', label: 'Lexus RX, rear seats' },
  { id: 'ram-interior-03', label: 'RAM 1500, driver floor' },
  { id: 'lexus-interior-02', label: 'Lexus RX, driver footwell' },
];

// Everyday cars and the rarer ones mixed on purpose: we detail whatever you drive. (The BMW
// exterior is out: a green dumpster sits behind it.)
const GALLERY = [
  'traverse-exterior-01', 'bentley-interior-01', 'ram-interior-after-02', 'mini-exterior-01',
  'defender-foam-02', 'bmw-interior-01', 'lexus-interior-after-03', 'mercedes-interior-01',
  'defender-exterior-03', 'aston-exterior-03', 'bentley-interior-02',
];

// Payment facts confirmed by Tyler, Dec 2026.
const FAQ = [
  ['Do you need my water or power?', 'We need an outdoor water spigot at the address. We use an outlet when you have one and bring our own power when you do not. No spigot, like in some condo garages? Text us before booking.'],
  ['How long does a detail take?', 'About two to three hours, depending on the size of the vehicle and any extras. The booking page shows the exact time for your car before you pick a slot.'],
  ['When do I pay?', 'After the detail, once you have looked the car over. Card, Zelle, Venmo or cash. Nothing is charged when you book.'],
  ['Do I need to be home?', 'No. If you are home, we walk the car with you at the start and the end. If you will not be, tell us when you book and we will plan it ahead: where the car is, how we get to it and how you want to pay.'],
  ['Can I keep it this clean?', 'Yes. A maintenance plan puts you on a weekly, bi-weekly or monthly schedule at a lower price per visit, and your first detail is discounted.'],
  ['What if something is not right?', 'Tell us and we will make it right. If you are home, we walk the car with you at the end for exactly that reason. If not, just text us.'],
];

const FAQ_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
};

const addonPrice = (a) => (a.pricing ? Math.min(...Object.values(a.pricing).map((p) => p.price)) : a.price);
const tile = (name) => {
  const { srcSet, width, height, alt } = photo(name);
  return { src: `/work/${name}.jpg`, sm: `/work/sm/${name}.jpg`, srcSet, width, height, alt, car: carName(name) };
};

export default async function HomePage() {
  const [S, reviews] = await Promise.all([getCatalog(), getReviews()]);
  const cur = S.currency;
  const G = S.google;
  const sizes = S.sizes.map((s) => ({ ...s, ...(S.detail.pricing[s.id] || {}) }));
  const mint = reviews.find((r) => /mint on the console/i.test(r.body));

  const slides = HERO.map(({ name, origin, grade }) => ({ ...tile(name), origin, grade }));
  const pairs = PAIRS.map((p) => ({
    ...p,
    before: photo(p.id.replace('interior-', 'interior-before-') + '-aligned'),
    after: photo(p.id.replace('interior-', 'interior-after-') + '-aligned'),
  }));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD) }} />
      {/* Scripts off: show every entrance in its finished state. */}
      <noscript>
        <style>{`.hero-frame,.hero-title>span,.hero-aside>*,.picker-wrap,.hero-index,.gal-item,.photo,.photo img,[data-parallax],.hero-shadow{opacity:1!important;transform:none!important;clip-path:none!important}.hero-title>span{filter:none!important}.reveal-word{opacity:1!important}`}</style>
      </noscript>

      <Hero sizes={sizes} currency={cur} rating={G.rating} slides={slides} snow={!!S.offer?.snow} />

      {/* STATEMENT */}
      <section className="statement" aria-label="What a visit is">
        <div className="container">
          <TextReveal className="statement-text">{STATEMENT}</TextReveal>
        </div>
      </section>

      {/* THE DETAIL */}
      <section className="section" aria-labelledby="home-detail">
        <div className="container split">
          <Photo name="audi-foam-01" sizes={PHOTO_SIZES} scroll className="sticky" />
          <div>
            <h2 id="home-detail" className="h2">One detail. Done right.</h2>
            <p className="lede mt-5">Every car gets the same work. The price changes with the size of the vehicle and nothing else.</p>
            <ul className="includes">
              {S.detail.includes.map((t) => (
                <li key={t}><IconCheck size={16} weight="bold" aria-hidden />{t}</li>
              ))}
            </ul>
            <div className="extras">
              <h3 className="label">Extras</h3>
              <dl>
                {S.addons.map((a) => (
                  <div key={a.id}>
                    <dt>{addonName(a.name)}</dt>
                    <dd>{a.pricing ? 'from ' : ''}{cur}{addonPrice(a)}</dd>
                  </div>
                ))}
              </dl>
              <p className="small mt-3">Heavy pet hair or smoke may be quoted higher.</p>
            </div>
          </div>
        </div>
      </section>

      {/* BEFORE / AFTER */}
      <section className="section section-gulf" aria-labelledby="home-ba">
        <div className="container">
          <Compare pairs={pairs}>
            <h2 id="home-ba" className="h2">Same car, a few hours apart.</h2>
          </Compare>
        </div>
      </section>

      {/* HOW A VISIT GOES */}
      <section className="section" aria-labelledby="home-visit">
        <div className="container split">
          {/* the finished shot is laid over the mid-wash one, offset, and drifts a little faster */}
          <div className="diptych">
            <figure>
              <Photo name="defender-foam-03" sizes="(min-width: 960px) 20rem, 60vw" scroll />
              <figcaption>Land Rover Defender, mid‑wash</figcaption>
            </figure>
            <Drift as="figure" by={28}>
              <Photo name="defender-exterior-04" sizes="(min-width: 960px) 17rem, 50vw" scroll className="lift mat" />
              <figcaption>Land Rover Defender, finished</figcaption>
            </Drift>
          </div>
          <div>
            <h2 id="home-visit" className="h2">How a visit goes</h2>
            <ol className="steps">
              <li>
                <h3>We set up where the car is.</h3>
                <p>Driveway, garage or condo lot. We use your outdoor spigot and an outlet. No outlet, we bring power.</p>
              </li>
              <li>
                <h3>Two to three hours.</h3>
                <p>You don&rsquo;t need to be home. Tell us where the car will be.</p>
              </li>
              <li>
                <h3>You look it over, then pay.</h3>
                <p>Card, Zelle, Venmo or cash.</p>
              </li>
            </ol>
            {mint && (
              <figure className="quote">
                <blockquote>&ldquo;Come right to the house on time. Even left the mint on the console.&rdquo;</blockquote>
                <figcaption>{mint.author}, Google review</figcaption>
              </figure>
            )}
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      <section id="reviews" className="section section-mist scroll-mt-16" aria-labelledby="home-reviews">
        <div className="container rv-head">
          <h2 id="home-reviews" className="h2">
            <NumberTicker value={Number(G.rating)} from={Math.max(4.5, Number(G.rating) - 0.4)} decimalPlaces={1} /> on Google
          </h2>
          <a href={BB.reviews} target="_blank" rel="noopener noreferrer" className="link">Read all reviews on Google</a>
        </div>
        <div className="container">
          <Reviews reviews={reviews} />
        </div>
      </section>

      {/* GALLERY */}
      <section className="section" aria-labelledby="home-work">
        <div className="container">
          <div className="rv-head">
            <h2 id="home-work" className="h2">Recent work</h2>
            <a href={BB.instagram} target="_blank" rel="noopener noreferrer" className="link">More on Instagram</a>
          </div>
          <Gallery items={GALLERY.map(tile)} />
        </div>
      </section>

      {/* PLANS + AREA */}
      <section className="section section-mist" aria-label="Maintenance plans and service area">
        <div className="container duo">
          <div>
            <h2 className="h2">Keep it that way.</h2>
            <p className="measure mt-5">Weekly, every two weeks or monthly. Each visit costs less than a one-time detail.</p>
            {S.offer?.plansNote && <OfferNote offer={S.offer} />}
            <p className="mt-5"><Link href="/packages#plans" className="btn btn-primary">See plans</Link></p>
          </div>
          <div>
            <h2 className="h2">Marco Island and Naples</h2>
            <p className="measure mt-5">Seven days a week.</p>
            <p className="boat-note">
              <IconAnchor size={16} aria-hidden />
              <span>Boats too, at the dock, on the lift or on the trailer. <Link href="/boats" className="link">Get a boat quote</Link></span>
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" aria-labelledby="home-faq">
        <div className="container split items-start">
          <div>
            <h2 id="home-faq" className="h2">Questions</h2>
            <p className="mt-5"><a href={BB.smsHref} className="link num">Text {BB.phone}</a></p>
          </div>
          <Faq items={FAQ} />
        </div>
      </section>

      {/* CLOSE */}
      <section className="section section-gulf" aria-labelledby="home-close">
        <div className="container split">
          <Drift by={20} className="close-photo">
            <Photo name="mercedes-exterior-03" sizes={PHOTO_SIZES} scroll className="lift" />
          </Drift>
          <div>
            <h2 id="home-close" className="h2 close-title">Pick a time.</h2>
            <div className="close-actions">
              <Link href="/booking" className="btn btn-light">See open times</Link>
              <a href={BB.phoneHref} className="link num">Call {BB.phone}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
