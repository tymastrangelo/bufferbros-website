'use client';

/* The Detail (/packages). Opening: title across; under it the three sizes with live price and time
   on the left, a whole-car photo of the picked size on the right (they crossfade). The picked size
   follows through the page: the Book button, the plan panel and the closing link carry it into
   /booking (?size, plus &freq for a plan). Then what every detail includes, the extras price list,
   maintenance plans (first detail at the plan discount only; per-visit prices never show) and the
   closing. Load sequence: title word by word, lede, photo rises behind a mask, sizes. Styles:
   app/packages/packages.css; shared pieces: app/globals.css. */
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
import { IconCaretRight, IconCheck } from '@/components/Icons';

const EASE = [0.22, 1, 0.36, 1];
const TINY = { sedan: 'Car', midsize: 'Midsize', large: 'Large' };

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

/* The sizes as one connected panel of toggle rows; the picked row turns ink. */
function Sizes({ sizes, size, setSize, label, labelledby, compact = false }) {
  return (
    <div className={`pk-sizes${compact ? ' pk-sizes-compact' : ''}`} role="group" aria-label={label} aria-labelledby={labelledby}>
      {sizes.map((s) => (
        <button key={s.id} type="button" className="pk-size" aria-pressed={s.id === size} onClick={() => setSize(s.id)}>
          <span className="pk-size-name">{sizeName(s)}</span>
          <span className="pk-size-price num">{s.shown}</span>
          {!compact && <span className="pk-size-note">{s.note}</span>}
          {!compact && <span className="pk-size-time num">{s.time}</span>}
        </button>
      ))}
    </div>
  );
}

export default function PackagesClient({ catalog: S, slides, inside, close }) {
  const [size, setSize] = useState(S.sizes[0].id);
  const cur = S.currency;
  const disc = (S.plan && S.plan.firstVisitDiscountPct) || 10;
  const tier = (id) => S.detail.pricing[id] || {};
  const first = (id) => Math.round((tier(id).price || 0) * (1 - disc / 100)); // same rounding as /booking
  const oneTime = S.sizes.map((s) => ({ ...s, shown: `${cur}${tier(s.id).price}`, time: hours(tier(s.id).minutes) }));
  const onPlan = S.sizes.map((s) => ({ ...s, shown: `${cur}${first(s.id)}` }));
  const ids = S.sizes.map((s) => s.id);
  const frame = slides[ids[0]].img;

  return (
    <>
      {/* OPENING */}
      <section className="section pk-open" aria-labelledby="pk-title">
        <div className="container pk-open-grid">
          <TextEffect as="h1" id="pk-title" className="display pk-title" per="word" delay={0.15} stagger={0.09} duration={0.8}>
            One detail. Done right.
          </TextEffect>
          <motion.p className="lede pk-lede" {...rise(0.6)}>
            Every car gets the same complete detail, inside and out. The price changes with the size of the vehicle and nothing else.
          </motion.p>
          <motion.figure className="pk-figure"
                         initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
                         animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                         transition={{ duration: 1.1, delay: 0.35, ease: EASE }}>
            <div className="photo pk-stage" style={{ aspectRatio: `${frame.width} / ${frame.height}` }}>
              {ids.map((id, n) => (
                <img key={id} {...slides[id].img} alt={id === size ? slides[id].img.alt : ''} aria-hidden={id !== size}
                     className={id === size ? 'is-on' : undefined} decoding="async"
                     loading={n === 0 ? 'eager' : 'lazy'} fetchPriority={n === 0 ? 'high' : 'low'} />
              ))}
            </div>
            <figcaption>{slides[size].car}, finished</figcaption>
          </motion.figure>
          <motion.div className="pk-pick" {...rise(0.8)}>
            <Sizes sizes={oneTime} size={size} setSize={setSize} label="Vehicle size" />
            <div className="pk-book">
              <Link href={`/booking?size=${size}`} className="btn btn-primary">Book a {cur}{tier(size).price} detail</Link>
              <p className="small">Nothing is charged at booking. You pay after the detail: card, Zelle, Venmo or cash.</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* WHAT EVERY DETAIL INCLUDES */}
      <Section labelledby="pk-includes" inner="split">
        <figure className="pk-fig">
          <ScrollPhoto img={inside} />
          <figcaption>Mercedes-Benz S-Class, front seats</figcaption>
        </figure>
        <div>
          <h2 id="pk-includes" className="h2">Every detail includes</h2>
          <ul className="includes">
            {S.detail.includes.map((t) => (
              <li key={t}><IconCheck size={16} weight="bold" aria-hidden />{t}</li>
            ))}
          </ul>
          <p className="small mt-6">Priced for a vehicle in average condition. Heavy soiling, pet hair, sand or smoke can cost more.</p>
        </div>
      </Section>

      {/* EXTRAS */}
      <Section tone="mist" labelledby="pk-extras">
        <h2 id="pk-extras" className="h2">Add to any detail</h2>
        <ul className="pk-extras">
          {S.addons.map((a) => (
            <li key={a.id} className="pk-extra">
              <div>
                <h3>{addonName(a.name)}</h3>
                {a.note && <p className="pk-x-note">{addonNote(a.note)}</p>}
              </div>
              {a.pricing ? (
                <dl className="pk-x-sizes num">
                  {ids.filter((id) => a.pricing[id]).map((id) => (
                    <div key={id}><dt>{TINY[id]}</dt><dd>{cur}{a.pricing[id].price}</dd></div>
                  ))}
                </dl>
              ) : (
                <p className="pk-x-price num">{a.price > 0 ? `${cur}${a.price}` : 'Quoted'}</p>
              )}
            </li>
          ))}
        </ul>
      </Section>

      {/* PLANS: the first detail at the plan discount, never a per-visit price */}
      <Section id="plans" labelledby="pk-plans" className="scroll-mt-16" inner="split items-start">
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

      {/* CLOSE: the photo rises out of the gulf band into the plans section */}
      <section className="section section-gulf" aria-labelledby="pk-close">
        <div className="container split">
          <Drift by={20} className="close-photo">
            <ScrollPhoto img={close} className="lift" />
          </Drift>
          <div>
            <h2 id="pk-close" className="h2 close-title">Pick a time.</h2>
            <div className="close-actions">
              <Link href={`/booking?size=${size}`} className="btn btn-light">See open times</Link>
              <a href={BB.phoneHref} className="link num">Call {BB.phone}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
