import AreaPage from '@/components/AreaPage';
import { OG } from '@/lib/meta';

/* Service-area page: Marco Island, Isles of Capri and Goodland (ZIP 34145, 34113, 34140). Copy awaits
   Tyler's line-by-line approval (marketing/area-pages-copy-for-approval.md). Photos are client jobs from
   public/work; captions name the car and the work, never a place (the photos carry no location). */
export const metadata = {
  title: { absolute: 'Mobile Car Detailing on Marco Island, FL | Buffer Bros' },
  description: 'Mobile car and boat detailing on Marco Island, Isles of Capri and Goodland, FL. We come to your driveway, garage or dock. Pay after the detail. Book online.',
  alternates: { canonical: '/marco-island' },
  openGraph: { ...OG, title: 'Mobile Car Detailing on Marco Island | Buffer Bros', description: 'Car and boat detailing at your driveway, garage or dock on Marco Island, Isles of Capri and Goodland. Pay after the detail.', url: '/marco-island' },
};

const PHOTOS = [
  ['boat-side-01', 'NauticStar deck boat, finished'],
  ['mini-exterior-01', 'MINI John Cooper Works, finished'],
  ['genesis-interior-after-02', 'Genesis, cargo area finished'],
];

const FAQ = [
  ['Do you come to Isles of Capri and Goodland?', 'Yes, both. If you are not sure we cover your street, text us.'],
  ['Can you detail my boat at my dock?', 'Yes. We detail boats at the dock, on the lift or on the trailer. Every boat is quoted by hull size and condition, so send the length and a few photos through the boat quote form.'],
  ['Can you detail my car in a condo garage?', 'Yes, if there is an outdoor water spigot at the address. No spigot, like in some condo garages? Text us before booking.'],
  ['When do I pay?', 'After the detail, once you have looked the car over. Card, Zelle, Venmo or cash. Nothing is charged when you book.'],
];

export default function MarcoIslandPage() {
  return (
    <AreaPage
      id="marco"
      h1="Mobile detailing"
      em="on Marco Island."
      lede="We come to your driveway, garage or dock on Marco Island, Isles of Capri and Goodland, and finish the whole car in two to three hours. You do not need to be home."
      photos={PHOTOS}
      places="Marco Island, Isles of Capri and Goodland."
      placesNote="Houses, condos and docks, as long as there is an outdoor water spigot at the address."
      faq={FAQ}
    />
  );
}
