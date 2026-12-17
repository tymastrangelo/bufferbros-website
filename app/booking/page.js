import { Suspense } from 'react';
import { getCatalog } from '@/lib/catalog';
import { carName } from '@/lib/photos';
import { NoJs } from './loading';
import BookingClient from '@/components/BookingClient';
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
      <Suspense fallback={<NoJs />}>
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
