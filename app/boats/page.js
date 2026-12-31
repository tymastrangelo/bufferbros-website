import { getCatalog } from '@/lib/catalog';
import BoatInquiry from '@/components/BoatInquiry';
import Section from '@/components/ui/Section';
import TextEffect from '@/components/ui/TextEffect';
import Photo from '@/components/ui/Photo';
import { BB } from '@/lib/site';
import { IconCheck } from '@/components/Icons';
import './boats.css';
import { OG } from '@/lib/meta';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: { absolute: 'Boat Detailing on Marco Island & Naples, FL | Buffer Bros' },
  description: 'Mobile boat detailing on Marco Island and in Naples, FL. Wash, wax, oxidation removal and interior at your dock, lift or trailer. Quoted per boat.',
  alternates: { canonical: '/boats' },
  openGraph: { ...OG, title: 'Boat Detailing | Buffer Bros', description: 'Boat detailing at your dock, lift or trailer on Marco Island and in Naples. Every boat is quoted by hull size and condition.', url: '/boats' },
};

/* Boat photos live in public/work as boat-*.jpg (manifest.json). Never a car on this page.
   boat-foam-01 is only 941px wide: keep it in the small row. */
export default async function BoatsPage() {
  const S = await getCatalog();
  return (
    <>
      {/* Scripts off: show the title entrance finished, hide the form, show the text line. */}
      <noscript>
        <style>{`.boats-title span,.bt-photo,.bt-photo img{opacity:1!important;transform:none!important;filter:none!important}.boat-form{display:none!important}`}</style>
      </noscript>

      {/* OPENING: the title across the top, the lead boat photo under it with the line and the button */}
      <section className="section" aria-labelledby="boats-title">
        <div className="container">
          <TextEffect as="h1" id="boats-title" className="display boats-title turn" per="word" delay={0.2}>{'Detailed where\nit sits.'}</TextEffect>
          <span className="rule" aria-hidden />
          <div className="split split-wide bt-open-row">
            <figure className="bt-photo">
              <Photo name="boat-side-01" ratio="141 / 100" sizes="(min-width: 960px) 42rem, 330px" priority />
              <figcaption className="mt-3">NauticStar deck boat on its trailer, finished</figcaption>
            </figure>
            <div>
              <p className="lede">We come to your boat in Marco Island and Naples.</p>
              <ul className="where" aria-label="Where we detail">
                {['At the dock', 'On the lift', 'On the trailer'].map((t) => <li key={t}>{t}</li>)}
              </ul>
              <a href="#quote" className="btn btn-primary mt-8">Request a quote</a>
            </div>
          </div>
        </div>
      </section>

      {/* RATES: live per-foot numbers in a real table */}
      <Section tone="raised" labelledby="rates-title" inner="split">
        <div>
          <h2 id="rates-title" className="h2 turn">Starting rates <em>per foot.</em></h2>
          <p className="lede mt-5">The price depends on how big the hull is, what shape it&rsquo;s in, and whether it&rsquo;s at a dock or on a trailer. We quote every boat ourselves.</p>
        </div>
        <div>
          <table className="rates">
            <caption className="sr-only">Starting rates per foot</caption>
            <thead className="sr-only"><tr><th scope="col">Service</th><th scope="col">Rate per foot</th></tr></thead>
            <tbody>
              {(S.boat || []).map((b) => (
                <tr key={b.id}>
                  <th scope="row">{b.name}{b.id === 'maintenance-ft' && '*'}</th>
                  <td className="rate num">{S.currency}{b.perFt}<small>/ft</small></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="small mt-4" style={{ color: 'var(--fg-2)' }}>
            *The maintenance wash is an estimate. It could be more or less depending on the boat and how often we come.
          </p>
        </div>
      </Section>

      {/* THE WORK: mixed sizes, each caption says what the work was */}
      <section className="section" aria-label="Photos from a boat detail">
        <div className="container bt-grid">
          <figure className="bt-a">
            <Photo name="boat-bow-01" sizes="(min-width: 960px) 24rem, 330px" scroll />
            <figcaption>Deck boat, mid-wash</figcaption>
          </figure>
          <figure className="bt-b">
            <Photo name="boat-bow-02" sizes="(min-width: 960px) 52rem, 330px" scroll />
            <figcaption>NauticStar deck boat, bow, finished</figcaption>
          </figure>
          <figure className="bt-c">
            <Photo name="boat-cockpit-01" sizes="(min-width: 960px) 44rem, 330px" scroll style={{ aspectRatio: '2 / 1' }} />
            <figcaption>Cockpit seating and floor, finished</figcaption>
          </figure>
          <figure className="bt-d">
            <Photo name="boat-outboard-02" ratio="1536 / 1742" sizes="(min-width: 960px) 30rem, 330px" scroll />
            <figcaption>Yamaha outboard and rub rail, finished</figcaption>
          </figure>
        </div>
      </section>

      <Section tone="raised" id="quote" labelledby="quote-title" className="scroll-mt-4" inner="split items-start bt-quote">
        <div className="sticky">
          <h2 id="quote-title" className="h2">Request a quote.</h2>
          <ul className="facts">
            {['We reply within the day', 'Send photos of any oxidation or trouble spots and the quote will be closer', 'Pay after the detail. Card, Zelle, Venmo or cash'].map((t) => (
              <li key={t}><IconCheck size={16} weight="bold" aria-hidden />{t}</li>
            ))}
          </ul>
          <figure className="bt-foam">
            <Photo name="boat-foam-01" sizes="(min-width: 960px) 29rem, 330px" style={{ aspectRatio: '23 / 25' }} />
            <figcaption>Deck boat, foamed bow to stern</figcaption>
          </figure>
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
