'use client';

/* The Detail (/packages). Opening: the homepage hero's structure (a full-bleed photo, the two-line
   title with its rule, the lede, and the three sizes as one price bar). The picked size follows through
   the page: the Book button, the plan panel and the closing link carry it into /booking (?size, plus
   &freq for a plan). Then what every detail includes beside a large photo, the extras as one table,
   maintenance plans (first detail at the plan discount only; per-visit prices never show) and the
   closing band. Styles: app/packages/packages.css; shared pieces: app/globals.css. */
import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { BB } from '@/lib/site';
import { addonName, addonNote, sentence, sizeName } from '@/lib/format';
import Section from '@/components/ui/Section';
import ScrollPhoto from '@/components/ui/ScrollPhoto';
import Drift from '@/components/ui/Drift';
import TextEffect from '@/components/ui/TextEffect';
import OfferNote from '@/components/OfferNote';
import { Bar } from '@/components/ActionBar';
import { firstVisitPrice, planPct } from '@/lib/quote';
import { avifSet } from '@/lib/photos';
import { IconCaretRight, IconCheck, IconStar } from '@/components/Icons';

const EASE = [0.22, 1, 0.36, 1];
const TINY = { sedan: 'Car', midsize: 'Midsize', large: 'Large' };
const PHONE = '(max-width: 767px)';
// phones: the 750px AVIF for screens up to 1.9x, the 1000px one beyond (as the homepage hero; scripts/work-avif.mjs makes xs/)
const xs = (src) => `${src.replace('/sm/', '/xs/').replace(/\.jpg$/, '.avif')} 750w, ${avifSet(src)} 1000w`;

// 120 → "2 hours", 150 → "2½ hours"
const hours = (min = 0) => {
  const h = Math.floor(min / 60), m = min % 60;
  if (!m) return `${h} hour${h === 1 ? '' : 's'}`;
  if (m === 30 && h) return `${h}½ hours`;
  return h ? `${h} hr ${m} min` : `${m} min`;
};

const rise = (delay) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: EASE },
});

/* The sizes as toggle rows; the picked row gets a blue border and a check (the Book button stays the one blue fill). */
function Sizes({ sizes, size, setSize, label, labelledby, compact = false, className = 'pk-plan-sizes' }) {
  return (
    <div className={className} role="group" aria-label={label} aria-labelledby={labelledby}>
      {sizes.map((s) => (
        <button key={s.id} type="button" className="pk-seg" aria-pressed={s.id === size} onClick={() => setSize(s.id)}>
          <span className="pk-seg-name">
            <span className="pk-tick" aria-hidden><IconCheck size={13} weight="bold" /></span>
            {sizeName(s)}
          </span>
          {!compact && <span className="pk-seg-note">{s.note}</span>}
          {!compact && <span className="pk-seg-time num">{s.time}</span>}
          <span className="pk-seg-price num">{s.shown}</span>
        </button>
      ))}
    </div>
  );
}

export default function PackagesClient({ catalog: S, hero, inside, close }) {
  const [size, setSize] = useState(S.sizes[0].id);
  const cur = S.currency;
  const disc = planPct(S); // the live offer's plan discount while one runs, else the base setting
  const tier = (id) => S.detail.pricing[id] || {};
  const first = (id) => firstVisitPrice(S, tier(id).price || 0); // the same function /booking charges with
  const oneTime = S.sizes.map((s) => ({ ...s, shown: `${cur}${tier(s.id).price}`, time: hours(tier(s.id).minutes) }));
  const onPlan = S.sizes.map((s) => ({ ...s, shown: `${cur}${first(s.id)}` }));
  const ids = S.sizes.map((s) => s.id);

  return (
    <>
      {/* OPENING: the homepage hero's structure; the price bar is the focal point */}
      <section className="hero pk-hero" aria-labelledby="pk-title">
        <div className="hero-media">
          {/* the light-up is the CSS veil on .hero-media::before (globals.css), so the photo paints as soon as it arrives */}
          <div className="hero-frame">
            {/* React does not preload an <img> inside <picture>: one link per source, same media and srcset.
                AVIF only: a browser that cannot decode it skips the preload and fetches the JPEG when the <img> is parsed */}
            <link rel="preload" as="image" type="image/avif" fetchPriority="high" media={PHONE} imageSrcSet={xs(hero.img.src)} imageSizes="100vw" />
            <link rel="preload" as="image" type="image/avif" fetchPriority="high" media="(min-width: 768px)" imageSrcSet={avifSet(hero.img.srcSet)} imageSizes="100vw" />
            <picture>
              <source media={PHONE} type="image/avif" srcSet={xs(hero.img.src)} sizes="100vw" />
              <source media={PHONE} srcSet={hero.img.src} />
              <source type="image/avif" srcSet={avifSet(hero.img.srcSet)} sizes="100vw" />
              <img {...hero.img} sizes="100vw" className="hero-slide" style={{ objectPosition: '50% 62%' }} decoding="async" fetchPriority="high" />
            </picture>
          </div>
          <div className="container hero-cap" aria-hidden><span className="caps">{hero.car}</span></div>
        </div>
        <div className="container hero-body">
          <div className="hero-title">
            <TextEffect as="h1" id="pk-title" className="display" per="word" delay={0.3} stagger={0.09} duration={0.8}>
              {'One detail.\nDone right.'}
            </TextEffect>
            <motion.span className="rule" aria-hidden initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, delay: 0.8, ease: EASE }} />
          </div>
          <div className="hero-aside">
            <motion.p className="lede" {...rise(0.8)}>
              We come to you on Marco Island and in south Naples. Every car gets the same full detail, and the price goes by size.
            </motion.p>
            <motion.p className="hero-rating" {...rise(0.9)}>
              <span className="stars" aria-hidden>
                {[0, 1, 2, 3, 4].map((n) => <IconStar key={n} size={15} weight="fill" />)}
              </span>
              <span className="num">{S.google.rating} on Google</span>
            </motion.p>
          </div>
          <motion.div className="picker-wrap" {...rise(1)}>
            <div className="picker">
              <div className="picker-row">
                <p className="picker-label" id="pk-veh">Your vehicle</p>
                <Sizes className="segs" sizes={oneTime} size={size} setSize={setSize} labelledby="pk-veh" />
              </div>
            </div>
          </motion.div>
          <motion.div className="pk-book" {...rise(1.1)}>
            <Link href={`/booking?size=${size}`} className="btn btn-primary">Book a {cur}{tier(size).price} detail</Link>
            <p className="small">We don&rsquo;t charge you when you book. You pay after the detail with card, Zelle, Venmo or cash.</p>
          </motion.div>
        </div>
      </section>

      {/* WHAT EVERY DETAIL INCLUDES */}
      <Section labelledby="pk-includes" inner="split split-wide">
        <figure className="pk-fig sticky">
          <ScrollPhoto img={inside} />
          <figcaption>Mercedes-Benz S-Class, front seats</figcaption>
        </figure>
        <div>
          <h2 id="pk-includes" className="h2">Every detail includes</h2>
          <ul className="includes pk-includes">
            {S.detail.includes.map((t) => (
              <li key={t}><IconCheck size={16} weight="bold" aria-hidden />{t}</li>
            ))}
          </ul>
          <p className="small mt-6">These prices are for a car in average shape. If it&rsquo;s really dirty, or there&rsquo;s a lot of pet hair, sand or smoke, it can cost more.</p>
        </div>
      </Section>

      {/* EXTRAS */}
      <Section tone="raised" labelledby="pk-extras">
        <h2 id="pk-extras" className="h2">Add to any detail</h2>
        <div className="pk-xhead" aria-hidden>
          <span>Extra</span><span />
          <span>{ids.map((id) => <span key={id}>{TINY[id]}</span>)}</span>
        </div>
        <ul className="pk-xt">
          {S.addons.map((a) => (
            <li key={a.id} className="pk-xrow">
              <h3 className="pk-xname">{addonName(a.name)}</h3>
              {a.note && <p className="pk-xnote">{addonNote(a.note)}</p>}
              {a.pricing ? (
                <dl className="pk-xprices num">
                  {ids.filter((id) => a.pricing[id]).map((id) => (
                    <div key={id}><dt>{TINY[id]}</dt><dd>{cur}{a.pricing[id].price}</dd></div>
                  ))}
                </dl>
              ) : (
                <p className="pk-xflat num"><span className="sr-only">All sizes </span>{a.price > 0 ? `${cur}${a.price}` : 'Quoted'}</p>
              )}
            </li>
          ))}
        </ul>
        {/* standalone services (S.standalone): booked without a detail, one price for any vehicle */}
        {S.standalone.length > 0 && (
          <>
            <h2 id="pk-solo" className="label mt-12">Without a detail</h2>
            <ul className="pk-xt mt-3" aria-labelledby="pk-solo">
              {S.standalone.map((s) => (
                <li key={s.id} className="pk-xrow">
                  <h3 className="pk-xname">{addonName(s.name)}</h3>
                  {s.note && <p className="pk-xnote">{addonNote(s.note)}</p>}
                  <p className="pk-xflat num"><span className="sr-only">All sizes </span>{cur}{s.price}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </Section>

      {/* PLANS: the first detail at the plan discount, never a per-visit price */}
      <Section id="plans" labelledby="pk-plans" inner="split items-start">
        <div>
          <h2 id="pk-plans" className="h2">Maintenance plans</h2>
          <p className="measure mt-5">
            The same detail every week, every two weeks or every month. Each visit after the first costs less than a one-time detail, and we set that rate with you at the first visit. If your schedule changes, we work it out with you.
          </p>
          {S.offer?.plansNote
            ? <OfferNote offer={S.offer} />
            : <p className="measure mt-4">The first detail is {disc}% off.</p>}
        </div>
        <div className="pk-plan">
          <h3 id="pk-first" className="pk-plan-label">First detail on a plan</h3>
          <Sizes sizes={onPlan} size={size} setSize={setSize} labelledby="pk-first" compact />
          <h3 id="pk-start" className="pk-plan-label">Start a plan</h3>
          <ul className="pk-cadence" aria-labelledby="pk-start">
            {S.maintenance.map((m) => (
              <li key={m.id}>
                <Link href={`/booking?size=${size}&freq=${m.id}`} className="pk-cad">
                  <span className="pk-cad-name">{sentence(m.name)}</span>
                  <span className="pk-cad-note">{m.cadence}</span>
                  <IconCaretRight size={18} weight="bold" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* CLOSE: the photo crosses the top edge of the paper band */}
      <section className="section section-paper" aria-labelledby="pk-close">
        <div className="container split">
          <Drift by={20} className="close-photo">
            <ScrollPhoto img={close} className="lift" />
          </Drift>
          <div>
            <h2 id="pk-close" className="h2 close-title">Pick a time.</h2>
            <div className="close-actions">
              <Link href={`/booking?size=${size}`} className="btn btn-primary">See open times</Link>
              <a href={BB.phoneHref} className="link num">Call {BB.phone}</a>
            </div>
          </div>
        </div>
      </section>

      {/* phones: Text and Book stay in reach; Book carries the size picked above (the site-wide ActionBar keeps only its spacer here) */}
      <Bar href={`/booking?size=${size}`} label={`Book a ${cur}${tier(size).price} detail`} />
    </>
  );
}
