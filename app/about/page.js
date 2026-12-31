import Link from 'next/link';
import { BB } from '@/lib/site';
import { getCatalog } from '@/lib/catalog';
import { getReviews } from '@/lib/reviews';
import Photo from '@/components/ui/Photo';
import Reviews from '@/components/ui/Reviews';
import TextEffect from '@/components/ui/TextEffect';
import './about.css';
import { OG } from '@/lib/meta';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: { absolute: 'About Buffer Bros | Mobile Detailing on Marco Island' },
  description: 'Buffer Bros is a mobile car and boat detailing business on Marco Island and in south Naples, FL, started in 2023 by Tyler and Gabe. Open seven days a week.',
  alternates: { canonical: '/about' },
  openGraph: { ...OG, title: 'About Buffer Bros', description: 'Started in 2023 by Tyler and Gabe. Mobile car detailing at your driveway, garage or condo lot on Marco Island and in south Naples.', url: '/about' },
};

// Every line is a fact Tyler confirmed (start year, area, seven days, size pricing, the walk-through,
// the LLC) or a practice the old page already stated. Never write "insured".
const FACTS = [
  ['Where', 'Marco Island and Naples. We come to your driveway, garage or condo lot.'],
  ['Hours', 'Open seven days a week.'],
  ['Price', 'Every car gets the same full detail, and the price goes by size.'],
  ['Walk-through', 'We walk the car with you before we start and again when we finish. If you’re not home, we work it out with you beforehand.'],
  ['If something is off', 'Tell us and we’ll make it right.'],
  ['Business', 'Buffer Bros Mobile Detailing LLC, a registered Florida LLC.'],
];

export default async function AboutPage() {
  const [S, reviews] = await Promise.all([getCatalog(), getReviews()]);

  return (
    <>
      <noscript>
        <style>{`.ab-head h1 span,.ab-head .lede>span{opacity:1!important;transform:none!important;filter:none!important}`}</style>
      </noscript>

      <section className="section ab-head" aria-labelledby="ab-title">
        <div className="container split split-wide">
          <div>
            <TextEffect as="h1" id="ab-title" className="display turn" delay={0.1}>{'Started\nin 2023'}</TextEffect>
            <span className="rule" aria-hidden />
            <TextEffect as="p" className="lede mt-6" delay={0.5} stagger={0.03}>
              Tyler and Gabe started Buffer Bros. It&rsquo;s a crew now, and we still come to you, whether that&rsquo;s your driveway, your garage or a condo lot in Marco Island or Naples.
            </TextEffect>
          </div>
          <figure className="ab-photo">
            <Photo name="mercedes-exterior-03" priority sizes="(min-width: 1536px) 39rem, (min-width: 1280px) 32rem, (min-width: 960px) 26rem, 330px" />
            <figcaption>Mercedes-Benz S-Class</figcaption>
          </figure>
        </div>
      </section>

      <section className="section section-raised" aria-labelledby="ab-how">
        <div className="container split split-wide">
          {/* CREW PHOTO SLOT. When the owners have a photo of the crew, put it in public/work/ (a 2000px
              original plus a 1000px copy in public/work/sm/), add its entry to public/work/manifest.json
              (file, car: 'Buffer Bros crew', kind: 'crew', width, height, alt describing the people), and
              replace the Photo below with:
              <Photo name="crew-01" scroll className="sticky" sizes="(min-width: 960px) 36rem, 330px" />
              and its figcaption with the names, left to right. */}
          <figure className="sticky">
            <Photo name="defender-exterior-01" scroll sizes="(min-width: 960px) 30rem, 330px" />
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

      <section className="section section-paper" aria-labelledby="ab-reviews">
        <div className="container rv-head">
          <h2 id="ab-reviews" className="h2">{S.google.rating} on Google</h2>
          <a href={BB.reviews} target="_blank" rel="noopener noreferrer" className="link">Read all reviews on Google</a>
        </div>
        <div className="container">
          <Reviews reviews={reviews} />
        </div>
      </section>

      <section className="section" aria-labelledby="ab-close">
        <div className="container rv-head">
          <h2 id="ab-close" className="h2 close-title">Pick a time.</h2>
          <div className="close-actions" style={{ marginTop: 0 }}>
            <Link href="/booking" className="btn btn-primary">See open times</Link>
            <a href={BB.phoneHref} className="link num">Call {BB.phone}</a>
          </div>
        </div>
      </section>
    </>
  );
}
