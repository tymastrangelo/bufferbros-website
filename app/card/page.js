import { BB } from '@/lib/site';
import Section from '@/components/ui/Section';

export const metadata = {
  title: { absolute: 'The Buffer Bros Card' },
  description: 'The Buffer Bros card keeps your credit, your referral link and your next offer, and goes in Apple Wallet.',
  robots: { index: false, follow: false },
};

function Block({ title, children }) {
  return (
    <div className="card p-6">
      <h2 className="h3">{title}</h2>
      <div className="mt-2 text-fg-2">{children}</div>
    </div>
  );
}

// Informational and static: always 200, even when loyalty is off.
export default function CardInfo() {
  return (
    <Section labelledby="card-title">
      <div className="max-w-xl">
        <h1 id="card-title" className="display pb-3">The Buffer Bros card</h1>
        <span className="rule" aria-hidden />
        <p className="lede mt-6">
          Every client gets one after their first detail. It keeps your credit, your referral link and your next offer, and it goes in Apple Wallet.
        </p>

        <div className="mt-10 grid gap-4">
          <Block title="What it holds">
            {/* ponytail: $20 hardcoded to match the pass; the live amount comes per card from the loyalty RPC, not the catalog. */}
            <ul className="grid gap-2">
              <li>$20 off a future detail for every friend you send who gets theirs done.</li>
              <li>Your come-back offer and the date it ends.</li>
              <li>Any credit on your account.</li>
            </ul>
          </Block>
          <Block title="Already have a card?">
            <p>Open the link we texted you, or scan the QR on your pass.</p>
          </Block>
        </div>

        <p className="mt-10 flex flex-wrap gap-3">
          <a href="/booking" className="btn btn-primary">Book a detail</a>
          <a href={BB.smsHref} className="btn btn-outline">Text us</a>
        </p>
      </div>
    </Section>
  );
}
