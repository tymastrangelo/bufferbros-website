import { notFound } from 'next/navigation';
import { getCatalog } from '@/lib/catalog';
import { fmtEnds } from '@/lib/offer';
import { sizeName } from '@/lib/format';
import { carName } from '@/lib/photos';
import { OG } from '@/lib/meta';
import Section from '@/components/ui/Section';
import Photo from '@/components/ui/Photo';
import GiftForm from '@/components/GiftForm';
import '../booking/booking.css';

/* Buy a detail for someone. On only while the dashboard switch is (Marketing → Gifts); 404 otherwise. */
export const metadata = {
  title: 'Gift a Detail',
  description: 'Give someone a full mobile detail on Marco Island or in south Naples, FL. They get a voucher on their phone and book the day themselves.',
  alternates: { canonical: '/gift' },
  openGraph: { ...OG, title: 'Gift a Detail | Buffer Bros Mobile Detailing', url: '/gift' },
};

const PHOTO = 'audi-exterior-01';

export default async function GiftPage() {
  const S = await getCatalog();
  if (!S.gift?.on) notFound();
  const { off, endsOn } = S.gift;
  const sizes = S.sizes.map((s) => ({ id: s.id, name: sizeName(s), note: s.note, price: S.detail.pricing[s.id]?.price })).filter((s) => s.price);

  return (
    <Section labelledby="gift-title" inner="split split-wide items-start">
      <div>
        <h1 id="gift-title" className="display pb-3">Gift a detail</h1>
        <span className="rule" aria-hidden />
        <p className="lede mt-6">
          Buy someone a full detail and we send you a voucher to give them. They pick the day, we show up in their driveway.
          {off > 0 && <> You save <span className="num">{S.currency}{off}</span> through {fmtEnds(endsOn)}.</>}
        </p>
        <GiftForm sizes={sizes} off={off} currency={S.currency} />
      </div>
      <div className="sticky">
        <figure>
          <Photo name={PHOTO} sizes="(min-width: 1536px) 39rem, (min-width: 1280px) 32rem, (min-width: 960px) 26rem, 330px" priority />
          <figcaption>{carName(PHOTO)}, finished</figcaption>
        </figure>
        <ul className="includes">
          <li>It never expires.</li>
          <li>Bigger car than you guessed? They only pay the difference.</li>
          <li>We go to Marco Island, Goodland, Isles of Capri and south Naples down by Fiddler&rsquo;s Creek.</li>
          <li>They&rsquo;ll need an outdoor spigot where the car is.</li>
        </ul>
      </div>
    </Section>
  );
}
