import Link from 'next/link';
import { BB } from '@/lib/site';

export const metadata = { title: 'Thank you', robots: { index: false } };

// Nothing links here today (the booking page shows its own confirmation); kept for old links and ad
// conversion URLs. Copy only states what the booking flow does: it emails a confirmation.
export default function ThankYouPage() {
  return (
    <section className="section min-h-[70svh]">
      <div className="container">
        <h1 className="display">Thank you</h1>
        <p className="lede mt-5">If you booked online, a confirmation is on its way to your email. To change a booking, text {BB.phone}.</p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <Link href="/" className="btn btn-primary">Back to home</Link>
          <a href={BB.smsHref} className="btn btn-outline">Text us</a>
        </div>
      </div>
    </section>
  );
}
