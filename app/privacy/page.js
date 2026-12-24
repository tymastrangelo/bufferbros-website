import { OG } from '@/lib/meta';
import { BB } from '@/lib/site';
import '../terms/legal.css';

export const metadata = {
  title: 'Privacy Policy',
  description: 'How Buffer Bros Mobile Detailing collects, uses and shares what you give us when you book, ask for a boat quote or join our email list. We never sell it.',
  alternates: { canonical: '/privacy' },
  openGraph: { ...OG, title: 'Privacy Policy | Buffer Bros Mobile Detailing', url: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <section className="section">
      <div className="container split items-start">
        <div className="sticky">
          <h1 className="h2">Privacy Policy</h1>
          <span className="rule" aria-hidden />
          <p className="small mt-4 text-fg-2">Last updated: December 24, 2026</p>
        </div>

        <div className="prose-legal max-w-prose">
        <p>This Privacy Policy explains how Buffer Bros Mobile Detailing LLC, a Florida limited liability company doing business as Buffer Bros (&ldquo;Buffer Bros,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;), collects, uses, and shares personal information when you visit bufferbros.org, contact us, or book or receive our services. Buffer Bros is responsible for that information.</p>

        <h2>Information we collect</h2>
        <ul>
          <li>When you book online, we collect your name, mobile number, email address, and the address where the vehicle will be; your vehicle size, the service, how often you want it, any extras, the date and time you choose, and the estimated price; whether you will be home; any notes you add, such as the make and model or a gate code; and, if you choose to tell us, how you heard about us and who referred you.</li>
          <li>When you ask for a boat quote, we collect your name, phone number, your email address if you give it, details about each boat (make and model, length, and where it is kept), your notes, and any photos you upload.</li>
          <li>When you join our email list, we collect your email address.</li>
          <li>When you save an offer card after meeting us, we collect your first name. If you add it to Apple Wallet, Apple gives us a token that lets us update the card on your phone.</li>
          <li>When you contact us or we work on your vehicle, we keep our text and email conversations with you, notes about your vehicle and service, records of what you paid and when, and photos of your vehicle taken before and after the detail.</li>
          <li>When you visit the site, we record where you came from, such as the ad, campaign, or website that sent you (see &ldquo;Cookies and tracking&rdquo; below). Cloudflare, which delivers the site, and Google, through the tags described below, also receive standard technical information such as your IP address, browser and device type, and the pages you visit.</li>
        </ul>

        <h2>How we use your information</h2>
        <ul>
          <li>To book, schedule, confirm, and carry out your services, and to contact you about them</li>
          <li>To prepare boat quotes</li>
          <li>To send the code or offer you signed up for and, if you joined our email list, occasional emails about our services</li>
          <li>To apply welcome codes, offers, and referral credits</li>
          <li>To keep records of your vehicle&apos;s condition, the work we did, and your payments</li>
          <li>To see which ads, websites, and referrals bring customers to us, and to measure and improve our advertising</li>
        </ul>

        <h2>Who we share it with</h2>
        <p>We do not sell your personal information. We share it with the service providers that process it on our behalf to run the business, and when the law requires it. Our service providers include:</p>
        <ul>
          <li>Supabase, which hosts our database, where bookings, quote requests, email signups, and customer records are stored.</li>
          <li>Cloudflare, which delivers this website.</li>
          <li>Resend, which sends our emails, such as booking confirmations and welcome codes, and delivers booking and boat quote requests, including uploaded photos, to our inbox.</li>
          <li>Google, for advertising and measurement through Google Ads and Google Analytics, and Google Calendar, where we keep our appointment schedule.</li>
          <li>Other tools we use to run the business: Vercel, which hosts the dashboard where we manage appointments; Stripe, which handles payment links we send by email; ntfy, which sends work notifications to our own phones; and Anthropic, whose AI assistant, Claude, helps us summarize our text conversations with customers and draft our messages.</li>
        </ul>
        <p>This website does not take payments. When you pay by card, Zelle, or Venmo, the payment is handled by the company that provides that payment service.</p>

        <h2>Cookies and tracking</h2>
        <p>This site loads Google Analytics and Google Ads tags. They use cookies and similar identifiers so Google can measure visits and tell us which ads lead to visits, bookings, and calls. When you complete a booking, the site reports it to Google with its estimated price, and taps on our call and text links are reported the same way.</p>
        <p>The site also stores a few small items in your browser&apos;s local storage:</p>
        <ul>
          <li>Where you came from: ad and campaign tags (such as utm parameters and ad click ids like gclid and fbclid), a referral code if your link had one, the website that sent you, and the first page you landed on. This is sent with a booking, boat quote request, or email signup so we know which channel brought you.</li>
          <li>Whether you have seen our offer popup and, if you claimed the welcome code, the code and the email address you used, so the booking page can apply it.</li>
          <li>If you saved an offer card, its code, so the booking page can apply it. A cookie keeps the same code so scanning again opens the card you have.</li>
        </ul>
        <p>These items stay in your browser until you clear them. To limit tracking, you can block or clear cookies and site data in your browser settings, turn off personalized ads in Google&apos;s <a href="https://myadcenter.google.com/">My Ad Center</a>, and install the <a href="https://tools.google.com/dlpage/gaoptout">Google Analytics opt-out browser add-on</a>. Google explains how it uses information from sites like ours at <a href="https://policies.google.com/technologies/partner-sites">policies.google.com/technologies/partner-sites</a>.</p>

        <h2>Texts and emails</h2>
        <ul>
          <li>We text the mobile number you give us about your appointments, including confirmations, scheduling, follow-ups, and requests for a review. To stop, reply STOP or tell us, and we will stop texting you.</li>
          <li>We email the address you give us to confirm your booking. If you join our email list, we email you the code or offer you signed up for and occasional emails about our services. To stop those, reply &ldquo;unsubscribe&rdquo; to any of them or tell us.</li>
        </ul>

        <h2>Photos</h2>
        <ul>
          <li>Photos you upload with a boat quote request are emailed to us with your request. We use them to quote the work and keep them with your request.</li>
          <li>We photograph vehicles before and after a detail for our records. We may also use photos of our work on our website and social media, without license plates or your personal information. If you would rather we not use photos of your vehicle, tell us before or at the appointment and we will not use them.</li>
        </ul>

        <h2>How long we keep it</h2>
        <p>We keep your information for as long as we need it to provide our services and to keep business records.</p>

        <h2>Your requests</h2>
        <p>You can ask for a copy of the information we hold about you, or ask us to correct or delete it, by calling or texting <a href={BB.phoneHref}>{BB.phone}</a>. We will respond within a reasonable time. Some records, such as payment records, may need to be kept where the law requires it.</p>

        <h2>Children</h2>
        <p>This website is not directed to children under 13, and we do not knowingly collect information from them.</p>

        <h2>Changes to this policy</h2>
        <p>We may update this policy from time to time. The date at the top shows when it last changed.</p>

        <h2>Contact</h2>
        <p>Buffer Bros Mobile Detailing LLC, Marco Island and Naples, Florida. Call or text us at <a href={BB.phoneHref}>{BB.phone}</a>, or visit <a href="https://bufferbros.org">bufferbros.org</a>.</p>
        </div>
      </div>
    </section>
  );
}
