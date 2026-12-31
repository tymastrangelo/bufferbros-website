/* Service-area page body (/marco-island, /naples). The copy is each page's own; this only lays it
   out with the homepage's pieces: opening, photo band, the detail and what we need at your place,
   where we go, the live Google rating and reviews, questions (+ FAQPage JSON-LD), close. Prices,
   hours, rating and reviews are live (getCatalog, getReviews). Tones: black, raised, black, paper,
   black, raised: never two of one in a row. */
import Link from 'next/link';
import { BB } from '@/lib/site';
import { getCatalog } from '@/lib/catalog';
import { getReviews } from '@/lib/reviews';
import { sizeName } from '@/lib/format';
import { carName, photo } from '@/lib/photos';
import Section from '@/components/ui/Section';
import Gallery from '@/components/ui/Gallery';
import Reviews from '@/components/ui/Reviews';
import Faq from '@/components/ui/Faq';
import { IconAnchor } from '@/components/Icons';

const tile = (name, caption) => {
  const { srcSet, width, height, alt } = photo(name);
  return { src: `/work/${name}.jpg`, sm: `/work/sm/${name}.jpg`, srcSet, width, height, alt, car: caption || carName(name) };
};

export default async function AreaPage({ id, h1, em, lede, photos, places, placesNote, faq }) {
  const [S, reviews] = await Promise.all([getCatalog(), getReviews()]);
  const cur = S.currency;
  const sizes = S.sizes.map((s) => ({ ...s, ...(S.detail.pricing[s.id] || {}) })).filter((s) => s.price);
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, '\\u003c') }} />

      {/* OPENING */}
      <section className="section" aria-labelledby={`${id}-title`}>
        <div className="container">
          <h1 id={`${id}-title`} className="display turn">{h1} <em>{em}</em></h1>
          <span className="rule" aria-hidden />
          <p className="lede mt-8">{lede}</p>
          <div className="close-actions">
            <Link href="/booking" className="btn btn-primary">See open times</Link>
            <a href={BB.phoneHref} className="link num">Call {BB.phone}</a>
          </div>
        </div>
      </section>

      {/* PHOTO BAND */}
      <section className="section section-flush" aria-label="Recent work">
        <div className="container">
          <Gallery items={photos.map(([n, c]) => tile(n, c))} />
        </div>
      </section>

      {/* THE DETAIL, AND WHAT WE NEED AT YOUR PLACE */}
      <Section tone="raised" labelledby={`${id}-detail`} inner="duo">
        <div>
          <h2 id={`${id}-detail`} className="h2">{S.detail.name}</h2>
          <p className="measure mt-5">Every car gets the same full detail, inside and out. The price goes by size.</p>
          <div className="extras">
            <dl style={{ '--rows': sizes.length }}>
              {sizes.map((s) => (
                <div key={s.id}><dt>{sizeName(s)}</dt><dd>{cur}{s.price}</dd></div>
              ))}
            </dl>
          </div>
          <p className="mt-5"><Link href="/packages" className="link">See what&rsquo;s included</Link></p>
        </div>
        <div>
          <h2 className="h2">At your place</h2>
          <p className="measure mt-5">We need a water spigot outside. If there&rsquo;s an outlet we&rsquo;ll use it, and if there isn&rsquo;t we bring our own power. You don&rsquo;t need to be home. You pay after the detail with card, Zelle, Venmo or cash.</p>
          <p className="measure mt-5">If you want it to stay clean, get on a maintenance plan. We come every week, every two weeks or every month. Each visit costs less than a one-time detail, and your first one is discounted. <Link href="/packages#plans" className="link">See plans</Link></p>
          <p className="boat-note">
            <IconAnchor size={16} aria-hidden />
            <span>Boats too, at the dock, on the lift or on the trailer. <Link href="/boats" className="link">Get a boat quote</Link></span>
          </p>
        </div>
      </Section>

      {/* WHERE WE GO */}
      <Section labelledby={`${id}-places`}>
        <h2 id={`${id}-places`} className="h2">Where we go</h2>
        <p className="lede mt-5">{places}</p>
        <p className="measure mt-5">{placesNote} {`${S.hours?.summary || BB.hours}.`.replace(/(\d) (AM|PM)/g, '$1\u00a0$2')}</p>
      </Section>

      {/* RATING AND REVIEWS */}
      <section className="section section-paper" aria-labelledby={`${id}-reviews`}>
        <div className="container rv-head">
          <h2 id={`${id}-reviews`} className="h2">{Number(S.google.rating).toFixed(1)} on Google</h2>
          <a href={BB.reviews} target="_blank" rel="noopener noreferrer" className="link">Read all reviews on Google</a>
        </div>
        <div className="container">
          <Reviews reviews={reviews} />
        </div>
      </section>

      {/* QUESTIONS */}
      <Section labelledby={`${id}-faq`} inner="split items-start">
        <div className="sticky">
          <h2 id={`${id}-faq`} className="h2">Questions</h2>
          <p className="mt-5"><a href={BB.smsHref} className="link num">Text {BB.phone}</a></p>
        </div>
        <Faq items={faq} />
      </Section>

      {/* CLOSE */}
      <Section tone="raised" labelledby={`${id}-close`}>
        <h2 id={`${id}-close`} className="h2">Pick a time.</h2>
        <div className="close-actions">
          <Link href="/booking" className="btn btn-primary">See open times</Link>
          <a href={BB.phoneHref} className="link num">Call {BB.phone}</a>
        </div>
      </Section>
    </>
  );
}
