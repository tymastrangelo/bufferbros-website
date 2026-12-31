import AreaPage from '@/components/AreaPage';
import { OG } from '@/lib/meta';

/* Service-area page for south Naples: Fiddler's Creek and south (ZIP 34114).
   Service stops at Fiddler's Creek, never Lely, East Naples or north Naples. The route stays /naples (the
   searches are for "naples"). Copy approved by Tyler on 2026-12-20 (marketing/area-pages-copy-for-approval.md).
   Photos are client jobs from public/work; captions name the car and the work, never a place (the
   photos carry no location). */
export const metadata = {
  title: { absolute: 'Mobile Car Detailing in South Naples and Fiddler’s Creek, FL' },
  description: 'Mobile car detailing in south Naples and Fiddler’s Creek, FL. We come to your driveway or garage. One complete detail, priced by vehicle size, paid after.',
  alternates: { canonical: '/naples' },
  openGraph: { ...OG, title: 'Mobile Car Detailing in South Naples and Fiddler’s Creek | Buffer Bros', description: 'Car detailing at your driveway or garage in south Naples and Fiddler’s Creek. Pay after the detail.', url: '/naples' },
};

const PHOTOS = [
  ['defender-foam-01', 'Land Rover Defender, mid-wash'],
  ['ram-interior-after-03', 'RAM 1500, interior finished'],
  ['aston-exterior-03', 'Aston Martin DB11 Volante, finished'],
];

const FAQ = [
  ['Which parts of Naples do you cover?', 'The south end: Fiddler’s Creek and the south end of Naples, down to Isles of Capri, Goodland and Marco Island. If you’re not sure we cover your street, text us.'],
  ['Do you come to north Naples?', 'No. We stop at Fiddler’s Creek. We don’t cover Lely, East Naples or north Naples. South of there we cover Isles of Capri, Goodland and Marco Island.'],
  ['Do you need my water or power?', 'We need a water spigot outside at the address. If you have an outlet we’ll use it, and if you don’t we bring our own power. No spigot? Text us before you book.'],
  ['Can you detail my boat?', 'Yes, at the dock, on the lift or on the trailer. The price depends on the size and the shape it’s in, so send us the length and a few photos through the boat quote form.'],
];

export default function NaplesPage() {
  return (
    <AreaPage
      id="naples"
      h1="Mobile detailing"
      em="in south Naples."
      lede="We come to your driveway or garage in south Naples and Fiddler’s Creek, and finish the whole car in two to three hours. You don’t need to be home."
      photos={PHOTOS}
      places="Fiddler’s Creek and the south end of Naples, down to Isles of Capri, Goodland and Marco Island."
      placesNote="We stop at Fiddler’s Creek. We don’t cover Lely, East Naples or north Naples."
      faq={FAQ}
    />
  );
}
