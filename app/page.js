import Link from 'next/link';
import { BB } from '@/lib/site';
import { getCatalog } from '@/lib/catalog';
import { getReviews } from '@/lib/reviews';
import { addonName, addonNote } from '@/lib/format';
import { fmtEnds } from '@/lib/offer';
import { carName, photo } from '@/lib/photos';
import Hero from '@/components/home/Hero';
import OfferNote from '@/components/OfferNote';
import Photo from '@/components/ui/Photo';
import TextReveal from '@/components/ui/TextReveal';
import Drift from '@/components/ui/Drift';
import Compare from '@/components/ui/Compare';
import Reviews from '@/components/ui/Reviews';
import Gallery from '@/components/ui/Gallery';
import LoopVideo from '@/components/ui/LoopVideo';
import Faq from '@/components/ui/Faq';
import { IconAnchor, IconCheck } from '@/components/Icons';
import { OG } from '@/lib/meta';

/* Homepage: the reference page for the logo-colour system (Dec 17 2026: black page, off-white type,
   one blue). Copy approved by Tyler line by line in Dec 2026. Live data: prices + rating
   (getCatalog), reviews (getReviews), open times (/api/openings, fetched by the hero). Photos:
   public/work (manifest.json, lib/photos.js). The design system and its rules: docs/design-system.md.
   Section tones: black page, the before/after as the set-piece, paper for reviews and the close,
   raised for plans; never two bands of one colour in a row. */

// Rendered per request (open-next.config.ts has no incremental cache, so an ISR page would keep
// its build-time prices on Cloudflare).
export const dynamic = 'force-dynamic';

export const metadata = {
  title: { absolute: 'Mobile Car Detailing in Marco Island & Naples | Buffer Bros' },
  description: 'Mobile car detailing on Marco Island and in south Naples, FL. We come to your driveway, garage or condo lot. Every car gets the same full detail, and the price goes by size.',
  alternates: { canonical: '/' },
  openGraph: {
    ...OG,
    title: 'Mobile Car Detailing in Marco Island & Naples | Buffer Bros',
    description: 'We come to your driveway, garage or condo lot on Marco Island and in south Naples. Every car gets the same full detail, the price goes by size, and you pay after.',
    url: '/',
  },
};

// ponytail: phones are told 330px so a 3x screen takes the 1000px copy (2.8x at 358px wide, still
// sharp) instead of the 2000px original; that keeps phone image weight before scrolling under 1 MB.
const PHOTO_SIZES = '(min-width: 960px) 36rem, 330px';
const WIDE_SIZES = '(min-width: 960px) 42rem, 330px'; // the photo side of a .split-wide

// (The Traverse is out: a silver pickup is parked behind it.) Whole-car shots, luxury and everyday mixed so the rotation never reads as an exotics reel. The
// Aston opens (owner's pick); its file is a crop-only hero cut that loses most of the hose at the
// left edge (manifest notes). The hero covers the screen, so each slide says where its car sits:
// `focus` is the object-position that keeps the whole car in the frame (phones crop the sides,
// wide screens the top and bottom); `origin` anchors the slow 1.05 drift on the side where the car
// sits closest to the edge, so the drift never trims it. `grade` (optional) replaces the site grade
// for one photo.
const HERO = [
  { name: 'aston-exterior-02-hero', focus: '18% 55%', origin: '0% 30%' },
  { name: 'audi-exterior-01', focus: '40% 35%', origin: '0% 50%' },
  { name: 'mercedes-exterior-02', focus: '45% 62%', origin: '50% 60%' },
];

// The scroll statement under the hero. One plain string; swap the line here.
const STATEMENT = 'We’re local to Marco Island and Naples. We pull up with our own gear and power, and a few hours later your car looks like the day you bought it.';

const PAIRS = [
  { id: 'genesis-interior-02', label: 'Genesis, middle rear seat' },
  { id: 'lexus-interior-05', label: 'Lexus RX, cargo area' },
  { id: 'boat-bow-03', label: 'NauticStar deck boat, bow' },
];

// Recent work: [photo, caption], in the order that balances the three desktop columns (checked at
// 1440). Tiles open full size in the viewer, so every file is a frame with no crew truck, pumps,
// hoses or boxes in it. No file appears twice on this page (the popup in app/layout.js counts).
// One car exterior, interiors, two boat shots. Captions name the car and the work.
const GALLERY = [
  ['aston-exterior-03', 'Aston Martin DB11 Volante, front'],
  ['lexus-interior-after-02', 'Lexus RX, interior'],
  ['ram-interior-after-03', 'RAM 1500, driver footwell'],
  ['boat-bow-02', 'NauticStar deck boat, bow'],
  ['bentley-interior-02', 'Bentley Continental GTC, front seats'],
  ['genesis-interior-after-01', 'Genesis, rear seats'],
  ['genesis-interior-after-02', 'Genesis, cargo area'],
  ['boat-outboard-02', 'NauticStar deck boat, outboard'],
  ['bentley-interior-01', 'Bentley Continental GTC, interior'],
];

// Payment facts confirmed by Tyler, Dec 2026.
const FAQ = [
  ['Do you need my water or power?', 'We need a water spigot outside at the address. If you have an outlet we’ll use it, and if you don’t we bring our own power. No spigot, like in some condo garages? Text us before you book.'],
  ['How long does a detail take?', 'About two to three hours, depending on the size of the car and what you add. You’ll see the exact time for yours before you pick a slot.'],
  ['When do I pay?', 'After the detail, once you’ve looked the car over. Card, Zelle, Venmo or cash. We don’t charge you when you book.'],
  ['Do I need to be home?', 'No. If you’re home, we walk the car with you at the start and the end. If you won’t be, tell us when you book and we’ll work it out beforehand: where the car is, how we get to it and how you want to pay.'],
  ['Can I keep it this clean?', 'Yeah, get on a maintenance plan. We come every week, every two weeks or every month. Each visit costs less than a one-time detail, and your first one is discounted.'],
  ['What if something isn’t right?', 'Tell us and we’ll make it right. That’s why we walk the car with you at the end if you’re home. If you’re not, just text us.'],
];

const FAQ_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
};

const addonPrice = (a) => (a.pricing ? Math.min(...Object.values(a.pricing).map((p) => p.price)) : a.price);
const tile = (name, caption) => {
  const { srcSet, width, height, alt } = photo(name);
  return { src: `/work/${name}.jpg`, sm: `/work/sm/${name}.jpg`, srcSet, width, height, alt, car: caption || carName(name) };
};

export default async function HomePage() {
  const [S, reviews] = await Promise.all([getCatalog(), getReviews()]);
  const cur = S.currency;
  const G = S.google;
  const sizes = S.sizes.map((s) => ({ ...s, ...(S.detail.pricing[s.id] || {}) }));
  const mint = reviews.find((r) => /mint on the console/i.test(r.body));

  const slides = HERO.map(({ name, focus, origin, grade }) => ({ ...tile(name), focus, origin, grade }));
  const pairs = PAIRS.map((p) => ({
    ...p,
    before: photo(p.id.replace(/-(\d+)$/, '-before-$1-aligned')),
    after: photo(p.id.replace(/-(\d+)$/, '-after-$1-aligned')),
  }));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD) }} />
      {/* Scripts off: show every entrance in its finished state. */}
      <noscript>
        <style>{`.hero-frame,.hero-title span,.hero-title em,.hero-aside>*,.picker-wrap,.rule,.gal-item,.photo,.photo img,[data-parallax]{opacity:1!important;transform:none!important;clip-path:none!important}.hero-title span{filter:none!important}.reveal-word{opacity:1!important}`}</style>
      </noscript>

      <Hero sizes={sizes} currency={cur} rating={G.rating} slides={slides} snow={!!S.offer?.snow} />

      {/* STATEMENT */}
      <section className="statement" aria-label="What a visit is">
        <div className="container">
          <TextReveal className="statement-text">{STATEMENT}</TextReveal>
        </div>
      </section>

      {/* GIFT: only while gifts are on (dashboard, Marketing → Gifts) */}
      {S.gift?.on && (
        <section className="section section-raised" aria-labelledby="home-gift">
          <div className="container split">
            <Photo name="defender-exterior-04" sizes={PHOTO_SIZES} scroll />
            <div>
              <h2 id="home-gift" className="h2 turn">Give someone <em>a clean car.</em></h2>
              <p className="lede mt-5">
                Buy the detail, and they get a voucher on their phone and pick the day.
                {S.gift.off > 0 && <> <span className="num">{cur}{S.gift.off}</span> off through {fmtEnds(S.gift.endsOn)}.</>}
              </p>
              <p className="mt-7"><Link href="/gift" className="btn btn-primary">Gift a detail</Link></p>
            </div>
          </div>
        </section>
      )}

      {/* THE DETAIL */}
      <section className="section" aria-labelledby="home-detail">
        <div className="container split split-wide detail-split items-start">
          {/* two prints stacked: together they stand as tall as the list beside them */}
          <div className="stack">
            <Photo name="mercedes-exterior-03" sizes={WIDE_SIZES} scroll />
            <Photo name="mercedes-interior-01" ratio="8 / 7" sizes={WIDE_SIZES} scroll />
          </div>
          <div>
            <h2 id="home-detail" className="h2 turn">One detail. <em>Done right.</em></h2>
            <p className="lede mt-5">Every car gets the same work, and the price goes by size.</p>
            <ul className="includes">
              {S.detail.includes.map((t) => (
                <li key={t}><IconCheck size={16} weight="bold" aria-hidden />{t}</li>
              ))}
            </ul>
            <div className="extras">
              <h3 className="label">Extras</h3>
              <dl style={{ '--rows': Math.ceil(S.addons.length / 2) }}>
                {S.addons.map((a) => (
                  <div key={a.id}>
                    <dt>{addonName(a.name)}</dt>
                    <dd>{a.pricing ? 'from ' : ''}{cur}{addonPrice(a)}</dd>
                  </div>
                ))}
              </dl>
              <p className="small mt-3">A lot of pet hair or heavy smoke can cost more.</p>
            </div>
            {/* standalone services (S.standalone): booked without a detail, one price for any vehicle */}
            {S.standalone.length > 0 && (
              <div className="extras">
                <h3 className="label">Without a detail</h3>
                {S.standalone.map((s) => (
                  <div key={s.id}>
                    <dl style={{ '--rows': 1 }}>
                      <div><dt>{addonName(s.name)}</dt><dd>{cur}{s.price}</dd></div>
                    </dl>
                    <p className="small mt-3">{addonNote(s.note)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* BEFORE / AFTER: the set-piece; on black so the two photos are the only light */}
      <section className="section section-flush" aria-labelledby="home-ba">
        <div className="container">
          <Compare pairs={pairs}>
            <h2 id="home-ba" className="h2 turn">Same car, <em>a few hours apart.</em></h2>
          </Compare>
        </div>
      </section>

      {/* HOW A VISIT GOES */}
      <section className="section section-flush" aria-labelledby="home-visit">
        <div className="container split">
          {/* the finished shot is laid over the mid-wash one, offset, and drifts a little faster */}
          <div className="diptych">
            <figure>
              <Photo name="defender-foam-01" sizes="(min-width: 960px) 20rem, 60vw" scroll />
              <figcaption>Land Rover Defender, mid‑wash</figcaption>
            </figure>
            <Drift as="figure" by={28}>
              <Photo name="defender-exterior-01" sizes="(min-width: 960px) 17rem, 50vw" scroll className="lift mat" />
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
            <LoopVideo className="mt-9" src="/work/video/genesis-hood-wash-01.mp4" poster="/work/video/genesis-hood-wash-01-poster.webp" width={1280} height={720} label="A Buffer Bros detailer hand washing the foamed hood of a white Genesis." />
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
      <section id="reviews" className="section section-paper" aria-labelledby="home-reviews">
        <div className="container rv-head">
          <h2 id="home-reviews" className="h2">
            {Number(G.rating).toFixed(1)} on Google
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
          <Gallery items={GALLERY.map(([n, c]) => tile(n, c))} />
        </div>
      </section>

      {/* PLANS + AREA */}
      <section className="section section-raised" aria-label="Maintenance plans and service area">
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
          <div className="sticky">
            <h2 id="home-faq" className="h2">Questions</h2>
            <p className="mt-5"><a href={BB.smsHref} className="link num">Text {BB.phone}</a></p>
          </div>
          <Faq items={FAQ} />
        </div>
      </section>

      {/* CLOSE */}
      <section className="section section-paper" aria-labelledby="home-close">
        <div className="container split">
          <Drift by={20} className="close-photo">
            <Photo name="mini-exterior-01" ratio="3 / 2" sizes={PHOTO_SIZES} scroll className="lift" />
          </Drift>
          <div>
            <h2 id="home-close" className="h2 close-title">Pick a time.</h2>
            <div className="close-actions">
              <Link href="/booking" className="btn btn-primary">See open times</Link>
              <a href={BB.phoneHref} className="link num">Call {BB.phone}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
