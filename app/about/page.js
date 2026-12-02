import Link from 'next/link';
import { BB } from '@/lib/site';
import { getCatalog } from '@/lib/catalog';
import { getReviews } from '@/lib/reviews';
import Photo from '@/components/ui/Photo';
import TextEffect from '@/components/ui/TextEffect';
import './about.css';
import { OG } from '@/lib/meta';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'About Us | Local Mobile Detailers in Marco Island & Naples',
  description: 'Buffer Bros is a mobile detailing business in Marco Island and Naples, FL, started in 2023 by Tyler and Gabe. We work seven days a week.',
  alternates: { canonical: '/about' },
  openGraph: { ...OG, title: 'About | Buffer Bros Mobile Detailing', description: 'Started in 2023 by Tyler and Gabe. Mobile car detailing at your driveway, garage or condo lot in Marco Island and Naples.', url: '/about' },
};

// Every line is a fact Tyler confirmed (start year, area, seven days, size pricing, the walk-through,
// the LLC) or a practice the old page already stated. Never write "insured".
const FACTS = [
  ['Where', 'Marco Island and Naples. We come to your driveway, garage or condo lot.'],
  ['Hours', 'Open seven days a week.'],
  ['Price', 'One complete detail, priced by the size of the vehicle.'],
  ['Walk-through', 'We walk the car with you before we start and again when we finish. Not home? We plan it ahead with you.'],
  ['If something is off', 'Tell us and we make it right.'],
  ['Business', 'Buffer Bros Mobile Detailing LLC, a registered Florida LLC.'],
];

// Verbatim passages from real Google reviews. A quote only shows while it still appears word for
// word in that author's live review.
const QUOTES = [
  ['Jim Heglund', 'Tyler and Gabe did a fantastic job on my old Jeep. It looked like new when they were done.'],
  ['Steve Marchi', 'Unreal attention to detail from Gabe! We tasked him with an extremely dirty truck, filled with a years worth of dog hair, sand, and crumbs from a 2 year old.'],
];

export default async function AboutPage() {
  const [S, reviews] = await Promise.all([getCatalog(), getReviews()]);
  const quotes = QUOTES.filter(([who, text]) => reviews.some((r) => r.author === who && r.body.includes(text)));

  return (
    <>
      <noscript>
        <style>{`.ab-head h1>span,.ab-head .lede>span{opacity:1!important;transform:none!important;filter:none!important}`}</style>
      </noscript>

      <section className="section ab-head" aria-labelledby="ab-title">
        <div className="container split items-start">
          <div>
            <TextEffect as="h1" id="ab-title" className="display" delay={0.1}>Started in 2023</TextEffect>
            <TextEffect as="p" className="lede mt-5" delay={0.5} stagger={0.03}>
              Tyler and Gabe started Buffer Bros. We have grown into a crew, and we still come to you: your driveway, garage or condo lot in Marco Island and Naples.
            </TextEffect>
          </div>
          <figure className="ab-photo">
            <Photo name="mercedes-exterior-01" priority sizes="(min-width: 960px) 36rem, 330px" />
            <figcaption>Mercedes-Benz S-Class</figcaption>
          </figure>
        </div>
      </section>

      <section className="section pt-0" aria-labelledby="ab-how">
        <div className="container split items-start">
          {/* CREW PHOTO SLOT. When the owners have a photo of the crew, put it in public/work/ (a 2000px
              original plus a 1000px copy in public/work/sm/), add its entry to public/work/manifest.json
              (file, car: 'Buffer Bros crew', kind: 'crew', width, height, alt describing the people), and
              replace the Photo below with:
              <Photo name="crew-01" scroll className="sticky" sizes="(min-width: 960px) 36rem, 330px" />
              and its figcaption with the names, left to right. */}
          <figure className="sticky">
            <Photo name="defender-exterior-03" scroll sizes="(min-width: 960px) 36rem, 330px" />
            <figcaption>Land Rover Defender</figcaption>
          </figure>
          <div>
            <h2 id="ab-how" className="h2">How we work</h2>
            <dl className="ab-facts mt-10">
              {FACTS.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="section section-mist" aria-labelledby="ab-reviews">
        <div className="container">
          <div className="rv-head">
            <h2 id="ab-reviews" className="h2">{S.google.rating} on Google</h2>
            <a href={BB.reviews} target="_blank" rel="noopener noreferrer" className="link">Read all reviews on Google</a>
          </div>
          {quotes.length > 0 && (
            <div className="ab-quotes">
              {quotes.map(([who, text]) => (
                <figure key={who} className="quote">
                  <blockquote>&ldquo;{text}&rdquo;</blockquote>
                  <figcaption>{who}, Google review</figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-gulf" aria-labelledby="ab-close">
        <div className="container rv-head">
          <h2 id="ab-close" className="h2">Pick a time.</h2>
          <div className="close-actions" style={{ marginTop: 0 }}>
            <Link href="/booking" className="btn btn-light">See open times</Link>
            <a href={BB.phoneHref} className="link num">Call {BB.phone}</a>
          </div>
        </div>
      </section>
    </>
  );
}
