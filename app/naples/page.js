import AreaPage from '@/components/AreaPage';
import { OG } from '@/lib/meta';

/* Service-area page for south Naples: Fiddler's Creek, Lely and south East Naples (ZIP 34113 and 34114).
   Service stops around Fiddler's Creek and Lely, never north Naples. The route stays /naples (the
   searches are for "naples"). Copy approved by Tyler on 2026-12-20 (marketing/area-pages-copy-for-approval.md).
   Photos are client jobs from public/work; captions name the car and the work, never a place (the
   photos carry no location). */
export const metadata = {
  title: { absolute: 'Mobile Car Detailing in East Naples and Fiddler’s Creek, FL' },
  description: 'Mobile car detailing in East Naples, Lely and Fiddler’s Creek, FL. We come to your driveway or garage. One complete detail, priced by vehicle size, paid after.',
  alternates: { canonical: '/naples' },
  openGraph: { ...OG, title: 'Mobile Car Detailing in East Naples and Fiddler’s Creek | Buffer Bros', description: 'Car detailing at your driveway or garage in East Naples, Lely and Fiddler’s Creek. Pay after the detail.', url: '/naples' },
};

const PHOTOS = [
  ['defender-foam-01', 'Land Rover Defender, mid-wash'],
  ['ram-interior-after-03', 'RAM 1500, interior finished'],
  ['aston-exterior-03', 'Aston Martin DB11 Volante, finished'],
];

const FAQ = [
  ['Which parts of Naples do you cover?', 'The south end: Fiddler’s Creek, Lely and south East Naples, in the 34113 and 34114 ZIP codes. If you are not sure we cover your street, text us.'],
  ['Do you come to north Naples?', 'No. We stop around Fiddler’s Creek and Lely. South of there we cover Isles of Capri, Goodland and Marco Island.'],
  ['Do you need my water or power?', 'We need an outdoor water spigot at the address. We use an outlet when you have one and bring our own power when you do not. No spigot? Text us before booking.'],
  ['Can you detail my boat?', 'Yes, at the dock, on the lift or on the trailer. Every boat is quoted by hull size and condition, so send the length and a few photos through the boat quote form.'],
];

export default function NaplesPage() {
  return (
    <AreaPage
      id="naples"
      h1="Mobile detailing"
      em="in south Naples."
      lede="We come to your driveway or garage in East Naples, Lely and Fiddler’s Creek, and finish the whole car in two to three hours. You do not need to be home."
      photos={PHOTOS}
      places="Fiddler’s Creek, Lely and south East Naples."
      placesNote="We stop around Fiddler’s Creek and Lely. We don’t cover north Naples."
      faq={FAQ}
    />
  );
}
