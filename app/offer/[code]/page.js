import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BB } from '@/lib/site';
import { getWalkup } from '@/lib/walkup-db';
import { walletConfigured } from '@/lib/wallet';
import { showCode } from '@/lib/gift';
import { fmtWhen } from '@/lib/server/util';
import { carName } from '@/lib/photos';
import { OG } from '@/lib/meta';
import Section from '@/components/ui/Section';
import Photo from '@/components/ui/Photo';
import WalkupActions from '@/components/WalkupActions';

/* Someone's walk-up card (lib/walkup-db.js): the same offer their Wallet pass shows. Whoever has the link can book with it, once. */
const money = (n) => `$${Number.isInteger(+n) ? +n : (+n).toFixed(2)}`;
const day = (ymd) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric' }).format(new Date(`${ymd}T12:00:00Z`));
const PHOTO = 'mini-exterior-01';

export async function generateMetadata({ params }) {
  const w = await getWalkup((await params).code);
  const title = w ? `${money(w.amount)} off your first detail` : 'Offer';
  return { title, robots: { index: false, follow: false }, referrer: 'no-referrer', openGraph: { ...OG, title } };
}

export default async function WalkupCardPage({ params, searchParams }) {
  const w = await getWalkup((await params).code);
  if (!w) notFound();
  const off = money(w.amount);
  const live = w.state === 'ready';
  const lede = {
    ready: `Book by ${day(w.ends_on)} and it comes off your total. The detail itself can be any day after that.`,
    booked: `You’re booked for ${w.date ? fmtWhen(w.date, w.start_min) : 'your detail'}. The ${off} comes off when it’s done.`,
    used: 'This one’s been used. Hope the car still looks good.',
    expired: `This ran out ${day(w.ends_on)}. Text us if you still want in.`,
    off: 'This offer isn’t active any more.',
  }[w.state];

  return (
    <Section labelledby="offer-title" inner="split split-wide">
      <div>
        <h1 id="offer-title" className="display pb-3 num">{off} off your first detail</h1>
        <span className="rule" aria-hidden />
        <p className="lede mt-6 num">{lede}</p>
        {live && <WalkupActions code={w.code} wallet={walletConfigured()} add={(await searchParams)?.add === '1'} />}
        {!live && (
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            {w.state === 'booked' ? <a href={BB.smsHref} className="btn btn-outline">Text us to move it</a> : <Link href="/booking" className="btn btn-primary">Book a detail</Link>}
            {w.state === 'booked' && walletConfigured() && <a href={`/api/wallet/walkup/${w.code}`} className="btn btn-outline" rel="nofollow">Add to Apple Wallet</a>}
            {w.state === 'expired' && <a href={BB.smsHref} className="btn btn-outline">Text us</a>}
          </div>
        )}
        {(live || w.state === 'booked') && (
          <dl className="mt-10 card p-6">
            {[['For', w.name], ['From', w.from], ...(live ? [['Book by', day(w.ends_on)]] : []), ['Card', showCode(w.code)]].map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 last:border-b-0">
                <dt className="text-fg-2">{k}</dt><dd className="m-0 text-right text-fg num">{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {live && (
          <p className="mt-6 text-fg-2 measure">
            For new customers, on a full detail. One offer per detail. We go to Marco Island, Goodland, Isles of Capri and south Naples by Fiddler&rsquo;s Creek, and we need an outdoor spigot. Questions? <a href={BB.smsHref} className="link num">Text {BB.phone}</a>.
          </p>
        )}
      </div>
      <figure>
        <Photo name={PHOTO} sizes="(min-width: 1536px) 39rem, (min-width: 1280px) 32rem, (min-width: 960px) 26rem, 330px" priority />
        <figcaption>{carName(PHOTO)}, finished</figcaption>
      </figure>
    </Section>
  );
}
