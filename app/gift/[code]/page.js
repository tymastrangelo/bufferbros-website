import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BB } from '@/lib/site';
import { getCatalog } from '@/lib/catalog';
import { getVoucher } from '@/lib/gift-db';
import { showCode } from '@/lib/gift';
import { carName } from '@/lib/photos';
import { fmtWhen } from '@/lib/server/util';
import { sizeName } from '@/lib/format';
import { walletConfigured } from '@/lib/wallet';
import { OG } from '@/lib/meta';
import Section from '@/components/ui/Section';
import Photo from '@/components/ui/Photo';

/* The voucher: what the friend opens. Whoever has the link can book with it, once. */
export async function generateMetadata({ params }) {
  const g = await getVoucher((await params).code);
  const title = g ? `${g.from} got you a detail` : 'Gift';
  return { title, robots: { index: false, follow: false }, referrer: 'no-referrer', openGraph: { ...OG, title } };
}

const PHOTO = 'mercedes-exterior-02';

export default async function VoucherPage({ params }) {
  const g = await getVoucher((await params).code);
  if (!g) notFound();
  const S = await getCatalog();
  const size = S.sizes.find((s) => s.id === g.size_id);
  const live = g.state === 'ready' || g.state === 'booked';
  const lede = {
    ready: 'A full detail, inside and out, in your driveway. It’s paid for. Pick a day that works.',
    booked: `You’re booked for ${g.date ? fmtWhen(g.date, g.start_min) : 'your detail'}.`,
    used: 'This one’s been used. Hope the car still looks good.',
    off: 'This gift isn’t active any more.',
  }[g.state];

  return (
    <Section labelledby="voucher-title" inner="split split-wide">
      <div>
        <h1 id="voucher-title" className="display pb-3">{g.from} got you a detail</h1>
        <span className="rule" aria-hidden />
        {g.note && <p className="lede mt-6 text-fg">&ldquo;{g.note}&rdquo;</p>}
        <p className="lede mt-6 num">{lede}</p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          {g.state === 'ready' && <Link href={`/booking?gift=${g.code}`} className="btn btn-primary">Pick a day</Link>}
          {live && walletConfigured() && <a href={`/api/wallet/gift/${g.code}`} className="btn btn-outline" rel="nofollow">Add to Apple Wallet</a>}
          {!live && <Link href="/booking" className="btn btn-primary">Book a detail</Link>}
          {g.state === 'booked' && <a href={BB.smsHref} className="btn btn-outline">Text us to move it</a>}
        </div>
        {live && (
          <dl className="mt-10 card p-6">
            {[['For', g.to], ['Covers', `${size ? sizeName(size) : 'Full detail'}, $${g.worth}`], ['Voucher', showCode(g.code)]].map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 last:border-b-0">
                <dt className="text-fg-2">{k}</dt><dd className="m-0 text-right text-fg num">{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {g.state === 'ready' && (
          <p className="mt-6 text-fg-2 measure">
            Bigger car or extras? You just pay the difference. It doesn&rsquo;t expire. We go to Marco Island, Goodland, Isles of Capri and south Naples by Fiddler&rsquo;s Creek, and we need an outdoor spigot. Car somewhere else? <a href={BB.smsHref} className="link num">Text {BB.phone}</a>.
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
