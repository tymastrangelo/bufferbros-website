import { OG } from '@/lib/meta';
import { BB } from '@/lib/site';
import './legal.css';

export const metadata = {
  title: 'Terms & Conditions',
  description: 'Terms for booking Buffer Bros Mobile Detailing: pricing, maintenance plans, inspections, water and power at your address, scheduling and payment.',
  alternates: { canonical: '/terms' },
  openGraph: { ...OG, title: 'Terms & Conditions | Buffer Bros Mobile Detailing', url: '/terms' },
};

export default function TermsPage() {
  return (
    <section className="section">
      <div className="container split items-start">
        <div className="sticky">
          <h1 className="h2">Terms &amp; Conditions</h1>
          <span className="rule" aria-hidden />
          <p className="small mt-4 text-fg-2">Last updated: December 24, 2026</p>
        </div>

        <div className="prose-legal max-w-prose">
          <p>These Terms and Conditions (&ldquo;Terms&rdquo;) apply to all detailing services provided by Buffer Bros Mobile Detailing LLC, a Florida limited liability company doing business as Buffer Bros (&ldquo;Buffer Bros,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;). By booking an appointment, paying for, or receiving our services, you (&ldquo;the Customer&rdquo;) agree to these Terms. Please read them carefully.</p>

          <h2>1. Services and pricing</h2>
          <ul>
            <li>Our detail is priced by vehicle size, and add-ons have their own listed prices. Prices listed on our website and booking page are estimates based on a vehicle in average condition for its size class.</li>
            <li>Final pricing is determined at the time of service. Buffer Bros reserves the right to adjust the price if a vehicle requires more time, labor, or product than the detail and its size class normally call for. This includes, without limitation, vehicles that are excessively dirty or soiled, have heavy pet hair, mold, biological matter, excessive sand or mud, smoke odor, or stains and conditions beyond normal use.</li>
            <li>If an adjustment is needed, we will tell you the revised price before we begin or continue the work, and you may approve the new price or decline the service.</li>
            <li>Vehicles larger than, or in worse condition than, a listed size class may be quoted at a higher rate at our sole discretion.</li>
            <li>Boat detailing is quoted individually after you send us an inquiry. Boat rates shown on our website are a guide, not a quote.</li>
          </ul>

          <h2>2. Maintenance plans</h2>
          <ul>
            <li>Maintenance plans are available weekly, every two weeks, or monthly.</li>
            <li>The first detail on a plan is a full detail at a discount. The discount in effect when you book is shown on our website and booking page.</li>
            <li>Maintenance plan per-visit rates are set individually with each customer at their first visit and confirmed in writing. Plan rates assume the agreed visit cadence is kept; a lapsed schedule may require a fresh full detail at the regular rate to restart.</li>
            <li>Changes to a plan&apos;s schedule, such as moving or skipping a visit, are arranged by agreement with us. If you need a change, or want to end your plan, contact us as early as you can.</li>
          </ul>

          <h2>3. Offers and credits</h2>
          <ul>
            <li>Seasonal offers appear on our website from time to time, each with its own end date.</li>
            <li>New customers who join our email list can receive a 5% welcome code. It applies to one-time details only and does not combine with other offers or with the first-detail discount on a maintenance plan.</li>
            <li>When an existing customer refers a new customer, both may receive a credit toward a detail. We apply referral credits after the referred customer&apos;s first detail is completed.</li>
            <li>An offer card you save after meeting us takes the amount shown on it off a new customer&apos;s first full, one-time detail. Book by the last day on the card. It works once and doesn&apos;t combine with other offers or with the first-detail discount on a maintenance plan.</li>
            <li>The amounts and conditions of offers and credits are set by Buffer Bros and can change.</li>
          </ul>

          <h2 id="gifts">Gift vouchers</h2>
          <ul>
            <li>A gift voucher covers one Standard Detail for the vehicle size it was bought for. A larger vehicle or add-ons cost the difference in price. If the job costs less than the voucher covers, what is left stays on the recipient&rsquo;s account as credit.</li>
            <li>Vouchers do not expire and carry no fees. A discount on buying one can end; the voucher itself does not.</li>
            <li>Each voucher works once, and only after it is paid for. If the appointment is cancelled, the voucher can be used to book again. Section 7 applies to the booking.</li>
            <li>A voucher can&rsquo;t be combined with other offers or exchanged for cash, except where the law requires it.</li>
            <li>We only detail in our service area. If the recipient&rsquo;s vehicle is somewhere we don&rsquo;t go, text us before booking.</li>
            <li>Anyone with the voucher link can use it, so treat it like cash.</li>
          </ul>

          <h2>4. Pre and post service inspection</h2>
          <ul>
            <li>We perform a walkaround inspection of your vehicle before we begin and again after we finish. We may photograph or video the vehicle as part of this inspection.</li>
            <li>These inspections document the condition of the vehicle and protect both you and us. By booking, you consent to this documentation.</li>
            <li>You do not need to be present. If you will not be, we do the inspections without you, and our photos and notes are the record of the vehicle&apos;s condition.</li>
            <li>Any pre-existing damage, wear, defects, or conditions noted during the pre-service inspection are not the responsibility of Buffer Bros.</li>
          </ul>

          <h2>5. Limitation of liability</h2>
          <ul>
            <li>Buffer Bros takes great care with every vehicle. However, to the fullest extent permitted by law, Buffer Bros is not liable for any damage to a vehicle that results from pre-existing conditions, defects, wear, prior repairs, aftermarket modifications, loose or failing parts, fragile or deteriorated trim, clear coat failure, oxidation, rust, water intrusion through existing leaks, or any condition not caused by our negligence.</li>
            <li>We are not responsible for personal items left in or on the vehicle. Please remove valuables before your appointment.</li>
            <li>Detailing can reveal cosmetic imperfections (such as swirl marks, scratches, or paint defects) that were previously hidden by dirt or films. Revealing a pre-existing condition is not damage caused by us.</li>
            <li>To the maximum extent permitted by law, our total liability for any claim relating to a service is limited to the amount you paid for that specific service.</li>
            <li>Nothing in these Terms limits liability that cannot be limited under applicable law.</li>
          </ul>

          <h2>6. Vehicle access, location, and water/power</h2>
          <ul>
            <li>As a mobile service, we need safe, legal, and reasonable access to your vehicle and enough space to work around it. If you will not be home, tell us when you book so we can arrange access and payment with you ahead of time.</li>
            <li>A working outdoor water spigot at the service location is required, and you agree to let us use it. We use an electrical outlet when one is available; if there is none, we bring our own power. We do not bring water. If there is no spigot we can use, contact us before booking, as we may be unable to perform the service.</li>
            <li>You are responsible for ensuring the work location complies with any HOA, building, or municipal rules.</li>
          </ul>

          <h2>7. Scheduling, cancellations, and arrival windows</h2>
          <ul>
            <li>Appointment times may be given as a window. Weather, traffic, and the condition of vehicles earlier in the day can affect timing, and we appreciate your flexibility.</li>
            <li>We reserve the right to reschedule due to severe weather or conditions that make safe, quality work impossible.</li>
            <li>You can move or cancel an appointment for free up to 48 hours before its start time. Text or call (239) 293-8511.</li>
            <li>Inside 48 hours, we will move your appointment to another day once at no charge.</li>
            <li>If you cancel inside 48 hours, or we arrive and the vehicle is not there or we cannot get to it, a fee of 50% of the job's price applies. You agree to this policy when you book.</li>
            <li>We will text you the fee to pay by card, Zelle, Venmo or cash. Any fee left unpaid is added to your next appointment. After two late cancellations, we may ask you to pay in full before we book you again.</li>
            <li>Maintenance plan visits follow a lighter rule: you can skip or move a visit for free up to 24 hours before. Inside 24 hours, or if the vehicle is not there, your first late cancellation in any 3 months is free, and each one after that costs 50% of that visit.</li>
            <li>Prepaid plan visits are good for the period you paid for, plus 30 days. Skipped or moved visits need to be used within that time; after it, unused visits expire. Visits we cancel because of weather or a problem on our end always carry over.</li>
            <li>There is no fee when we reschedule because of weather or a problem on our end.</li>
          </ul>

          <h2>8. Results and satisfaction</h2>
          <ul>
            <li>Detailing is restorative, not a guarantee of a flawless result. Some stains, odors, scratches, water spots, and oxidation may be permanent and cannot be fully removed.</li>
            <li>If you are not satisfied with our work, please tell us within 24 hours of the appointment so we have a fair chance to address it.</li>
          </ul>

          <h2>9. Payment</h2>
          <ul>
            <li>Nothing is charged when you book.</li>
            <li>Payment is due once the detail is complete and you have looked the vehicle over, unless we arrange otherwise with you in advance. If you will not be home, we arrange payment with you ahead of time.</li>
            <li>We accept card, Zelle, Venmo or cash.</li>
            <li>Returned payments or chargebacks may be subject to additional fees.</li>
          </ul>

          <h2>10. Photos and marketing</h2>
          <ul>
            <li>We may use before and after photos or video of your vehicle on our website and social media. We will not publish identifying details such as license plates or your personal information.</li>
            <li>If you would rather we not use photos of your vehicle, tell us before or at the appointment and we will not use them. This does not change the inspection photos described in section 4, which we keep for our records.</li>
          </ul>

          <h2>11. Changes to these Terms</h2>
          <ul>
            <li>We may update these Terms from time to time. The version in effect at the time of your appointment applies to that appointment.</li>
          </ul>

          <h2>12. Contact</h2>
          <p>Buffer Bros Mobile Detailing LLC is registered in Florida (document number L25000357967) and serves Marco Island and Naples, Florida. Questions about these Terms? Call or text us at <a href={BB.phoneHref}>{BB.phone}</a>, or visit <a href="https://bufferbros.org">bufferbros.org</a>.</p>
        </div>
      </div>
    </section>
  );
}
