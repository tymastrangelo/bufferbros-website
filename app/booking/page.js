import { Suspense } from 'react';
import { getCatalog } from '@/lib/catalog';
import { BB } from '@/lib/site';
import { carName } from '@/lib/photos';
import BookingClient from '@/components/BookingClient';
import BookingHead from '@/components/booking/Head';
import Photo from '@/components/ui/Photo';
import './booking.css';
import { OG } from '@/lib/meta';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Book Mobile Detailing in Marco Island & Naples',
  description: 'Book mobile car detailing in Marco Island and Naples, FL. Choose your vehicle size and a time, and we come to you. Pay after the detail.',
  alternates: { canonical: '/booking' },
  openGraph: {
    ...OG,
    title: 'Book an Appointment | Buffer Bros Mobile Detailing',
    description: 'Mobile car detailing at your driveway, garage or condo lot in Marco Island and Naples. Card, Zelle, Venmo or cash after the detail.',
    url: '/booking',
  },
};

// Shown beside "You're booked". An everyday car, whole, finished.
const DONE_PHOTO = 'traverse-exterior-01';

export default async function BookingPage() {
  const catalog = await getCatalog();
  return (
    <>
      {/* Scripts off: the form can't book, so it gives way to the phone number. */}
      <noscript>
        <style>{'.bk-app{display:none!important}'}</style>
        <section className="section bk">
          <div className="container">
            <BookingHead />
            <p className="mt-8 measure text-ink">Online booking needs JavaScript. Call or text {BB.phone} and we&rsquo;ll book you.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={BB.phoneHref} className="btn btn-primary">Call {BB.phone}</a>
              <a href={BB.smsHref} className="btn btn-outline">Text us</a>
            </div>
          </div>
        </section>
      </noscript>
      <Suspense>
        <BookingClient catalog={catalog} photo={
          <figure className="m-0">
            <Photo name={DONE_PHOTO} sizes="(min-width: 960px) 36rem, 330px" />
            <figcaption className="mt-2.5">{carName(DONE_PHOTO)}, finished</figcaption>
          </figure>
        } />
      </Suspense>
    </>
  );
}
