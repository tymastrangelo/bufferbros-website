import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getWalkup, getWalkupOffer } from '@/lib/walkup-db';
import { getReferral } from '@/lib/loyalty';
import { walletConfigured } from '@/lib/wallet';
import { carName } from '@/lib/photos';
import { OG } from '@/lib/meta';
import Section from '@/components/ui/Section';
import Photo from '@/components/ui/Photo';
import WalkupForm from '@/components/WalkupForm';

/* What a referral code opens (Tyler's, Gabe's, Chase's and every client's: /r/CODE lands here): one name, one button, and the offer is on their phone.
   Book now is the same credit without the card, as an ordinary referral. */
const money = (n) => `$${Number.isInteger(+n) ? +n : (+n).toFixed(2)}`;
const day = (ymd) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric' }).format(new Date(`${ymd}T12:00:00Z`));
const PHOTO = 'mini-exterior-01';

export async function generateMetadata({ params }) {
  const o = await getWalkupOffer((await params).code);
  const title = o ? `${money(o.amount)} off your first detail` : 'Buffer Bros';
  return { title, robots: { index: false, follow: false }, openGraph: { ...OG, title } };
}

export default async function WalkupPage({ params }) {
  const { code } = await params;
  const o = await getWalkupOffer(code);
  // Switched off: the referral still stands, so the link is never a dead end.
  const ref = await getReferral(code);
  if (!o) redirect(!ref ? '/' : ref.owner ? `/booking?ref=${code.toUpperCase()}` : `/r/${code.toUpperCase()}`);
  // The same phone scanning again gets the card it has, not a fresh deadline.
  const mine = await getWalkup((await cookies()).get('bb_walkup')?.value);
  if (mine && (mine.state === 'ready' || mine.state === 'booked')) redirect(`/offer/${mine.code}`);
  const off = money(o.amount);

  return (
    <Section labelledby="walkup-title" inner="split split-wide items-start">
      <div>
        <h1 id="walkup-title" className="display pb-3 num">{off} off your first detail</h1>
        <span className="rule" aria-hidden />
        <p className="lede mt-6 num">{!o.owner && o.from ? `${o.from} sent you. ` : ''}Save it to your phone and book any time through {day(o.ends_on)}.</p>
        <WalkupForm team={code.toUpperCase()} off={off} wallet={walletConfigured()} />
        {ref && <Link href={`/booking?ref=${code.toUpperCase()}`} className="btn btn-outline btn-block mt-3 num">Book now with {money(ref.credit)} off</Link>}
        <p className="mt-6 text-fg-2 measure">
          For new customers, on a full detail. One offer per detail. We come to you in Marco Island and south Naples.
        </p>
      </div>
      <figure className="hidden md:block">
        <Photo name={PHOTO} sizes="(min-width: 1536px) 39rem, (min-width: 1280px) 32rem, (min-width: 960px) 26rem, 330px" priority />
        <figcaption>{carName(PHOTO)}, finished</figcaption>
      </figure>
    </Section>
  );
}
