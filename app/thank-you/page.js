import Link from 'next/link';
import { BB } from '@/lib/site';
import Photo from '@/components/ui/Photo';

export const metadata = {
  title: 'Thank You',
  description: 'If you booked online with Buffer Bros Mobile Detailing, a confirmation is on its way to your email. Text (239) 293-8511 to change a booking.',
  robots: { index: false },
};

// Nothing in the app links here (the booking page shows its own confirmation, boat quotes show theirs);
// only old links and ad conversion URLs from the earlier site's booking form land here, and a booking
// does email the customer a confirmation (best effort, so the line also says what to do if it is missing).
// No conversion tracking lives on this page (none was here before the redesign either).
export default function ThankYouPage() {
  return (
    <section className="section" aria-labelledby="ty-title">
      <div className="container split split-wide">
        <div>
          <h1 id="ty-title" className="h2 rise pb-3">Thank <em>you</em></h1>
          <span className="rule" aria-hidden />
          <p className="lede mt-6">If you booked online, a confirmation is on its way to your email. If it doesn&rsquo;t show up, or you need to change something, text {BB.phone}.</p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Link href="/" className="btn btn-primary">Back to home</Link>
            <a href={BB.smsHref} className="btn btn-outline">Text us</a>
          </div>
        </div>
        <figure>
          <Photo name="aston-exterior-03" sizes="(min-width: 1536px) 39rem, (min-width: 1280px) 32rem, (min-width: 960px) 26rem, 330px" priority />
          <figcaption>Aston Martin DB11, finished</figcaption>
        </figure>
      </div>
    </section>
  );
}
