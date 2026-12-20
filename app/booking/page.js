import { Suspense } from 'react';
import { getCatalog } from '@/lib/catalog';
import { getReviews } from '@/lib/reviews';
import { carName } from '@/lib/photos';
import { NoJs } from './loading';
import BookingClient from '@/components/BookingClient';
import Photo from '@/components/ui/Photo';
import './booking.css';
import { OG } from '@/lib/meta';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: { absolute: 'Book Mobile Detailing in Marco Island & Naples | Buffer Bros' },
  description: 'Book mobile car detailing on Marco Island and in south Naples, FL. Pick your vehicle size and a time, and we come to you. Pay after the detail.',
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
  const [catalog, reviews] = await Promise.all([getCatalog(), getReviews()]);
  // One short five-star Google review, whole and word for word (newest first), beside the Confirm button.
  const r = reviews.find((x) => x.rating >= 5 && x.body.trim().length <= 160);
  const review = r ? { author: r.author, body: r.body.replace(/\s+/g, ' ').trim() } : null;
  return (
    <>
      <Suspense fallback={<NoJs />}>
        <BookingClient catalog={catalog} review={review} photo={
          <figure className="m-0">
            <Photo name={DONE_PHOTO} sizes="(min-width: 960px) 36rem, 330px" />
            <figcaption className="mt-2.5">{carName(DONE_PHOTO)}, finished</figcaption>
          </figure>
        } />
      </Suspense>
    </>
  );
}
