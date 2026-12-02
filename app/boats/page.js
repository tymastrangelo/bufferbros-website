import { getCatalog } from '@/lib/catalog';
import BoatInquiry from '@/components/BoatInquiry';
import Section from '@/components/ui/Section';
import TextEffect from '@/components/ui/TextEffect';
import { BB } from '@/lib/site';
import { IconCheck } from '@/components/Icons';
import './boats.css';
import { OG } from '@/lib/meta';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Boat Detailing in Marco Island & Naples | At Your Dock or Lift',
  description: 'Mobile boat detailing in Marco Island and Naples, FL. Wash, wax, oxidation removal, interior and ceramic at your dock, lift or trailer. Quoted per boat.',
  alternates: { canonical: '/boats' },
  openGraph: { ...OG, title: 'Boat Detailing | Buffer Bros', description: 'Boat detailing at your dock, lift or trailer in Marco Island and Naples. Every boat is quoted by hull size and condition.', url: '/boats' },
};

/* No boat photos yet (the first boat detail is the week of Dec 2026). The page stands on type and
   the rate guide. To add real photos: put them in public/work/ + manifest.json (see
   docs/design-system.md, Photos), then drop <Photo name="<boat-photo>" sizes="(min-width: 960px) 36rem, 330px"
   scroll className="sticky" /> in the SLOT below, caption "Boat model, the work". Never a car. */
export default async function BoatsPage() {
  const S = await getCatalog();
  return (
    <>
      {/* Scripts off: show the title entrance finished, hide the form, show the text line. */}
      <noscript>
        <style>{`.boats-title>span{opacity:1!important;transform:none!important;filter:none!important}.boat-form{display:none!important}`}</style>
      </noscript>

      <Section labelledby="boats-title" inner="split items-start">
        <div>
          <TextEffect as="h1" id="boats-title" className="display boats-title" per="word" delay={0.2}>Detailed where it sits.</TextEffect>
          <p className="lede mt-6">We come to your boat in Marco Island and Naples.</p>
          <a href="#quote" className="btn btn-primary mt-8">Request a quote</a>
          <ul className="where" aria-label="Where we detail">
            {['At the dock', 'On the lift', 'On the trailer'].map((t) => <li key={t}>{t}</li>)}
          </ul>
          {/* SLOT: real boat photo goes here (see the note at the top of this file). */}
        </div>
        <div>
          <h2 className="h3">Starting rates per foot</h2>
          <p className="small mt-2 mb-5" style={{ color: 'var(--ink-2)' }}>
            Hull size, condition and dock or trailer set the price. Every boat is quoted personally.
          </p>
          <ul className="rates">
            {(S.boat || []).map((b) => (
              <li key={b.id}>
                <span>{b.name}{b.id === 'maintenance-ft' && '*'}</span>
                <span className="rate num">{S.currency}{b.perFt}<small>/ft</small></span>
              </li>
            ))}
          </ul>
          <p className="small mt-4" style={{ color: 'var(--ink-2)' }}>
            *Maintenance wash is an estimate. It depends on the boat and the schedule, and could be more or less.
          </p>
        </div>
      </Section>

      <Section tone="mist" id="quote" labelledby="quote-title" className="scroll-mt-20" inner="split items-start">
        <div className="sticky">
          <h2 id="quote-title" className="h2">Request a quote.</h2>
          <ul className="facts">
            {['Photos of oxidation or trouble spots help us quote closest', 'Pay after the detail. Card, Zelle, Venmo or cash'].map((t) => (
              <li key={t}><IconCheck size={16} weight="bold" aria-hidden />{t}</li>
            ))}
          </ul>
          <noscript>
            <p className="lede mt-6">Text the boat and photos to <a href={BB.smsHref} className="link num">{BB.phone}</a>.</p>
          </noscript>
        </div>
        <div className="card p-6 sm:p-8 boat-form">
          <BoatInquiry />
        </div>
      </Section>
    </>
  );
}
