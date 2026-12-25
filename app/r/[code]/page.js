import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCatalog } from '@/lib/catalog';
import { getReferral } from '@/lib/loyalty';
import { getWalkupOffer } from '@/lib/walkup-db';
import { OG } from '@/lib/meta';
import { carName } from '@/lib/photos';
import Section from '@/components/ui/Section';
import Photo from '@/components/ui/Photo';

const money = (n) => `$${Number.isInteger(+n) ? +n : (+n).toFixed(2)}`;
const PHOTO = 'mini-exterior-01';

export async function generateMetadata({ params }) {
  const r = await getReferral((await params).code);
  if (!r) return { robots: { index: false, follow: false } };
  return {
    title: r.first_name ? `${r.first_name} sent you` : `${money(r.credit)} off your first detail`,
    robots: { index: false, follow: false },
    openGraph: { ...OG, title: `${money(r.credit)} off your first detail` },
  };
}

// Every referral link. It hands out an offer card (/o/CODE) while those are on; this page is
// what a client's friend sees when they're off. Unknown or switched-off codes go home on the server, so a bad code is never captured as attribution.
export default async function ReferralPage({ params }) {
  const r = await getReferral((await params).code);
  if (!r) redirect('/');
  const code = (await params).code.toUpperCase();
  if (r.owner || (await getWalkupOffer(code))) redirect(`/o/${code}`); // a team card with the offer off goes on to booking
  const { google } = await getCatalog();
  const off = money(r.credit);
  const title = r.first_name ? `${r.first_name} sent you` : `${off} off your first detail`;

  return (
    <Section labelledby="ref-title" inner="split split-wide">
      <div>
        <h1 id="ref-title" className="display pb-3">{title}</h1>
        <span className="rule" aria-hidden />
        <p className="lede mt-6">{off} off your first detail with Buffer Bros. You’ll see it on your total when you book.</p>
        <p className="mt-4">One offer per detail.</p>
        <p className="mt-4 text-fg-2">We detail in your driveway in Marco Island and Naples.</p>
        <p className="mt-4 font-semibold num">{google.rating} on Google</p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <Link href={`/booking?ref=${code}`} className="btn btn-primary">See open times</Link>
          <Link href="/packages" className="btn btn-outline">See the detail</Link>
        </div>
      </div>
      <figure>
        <Photo name={PHOTO} sizes="(min-width: 1536px) 39rem, (min-width: 1280px) 32rem, (min-width: 960px) 26rem, 330px" priority />
        <figcaption>{carName(PHOTO)}, finished</figcaption>
      </figure>
    </Section>
  );
}
