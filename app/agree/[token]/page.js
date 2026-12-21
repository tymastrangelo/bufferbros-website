import { notFound } from 'next/navigation';
import Link from 'next/link';
import { BB } from '@/lib/site';
import { getAgreement } from '@/lib/agree';
import { POLICY, PLAN_POLICY_LINES } from '@/lib/policy';
import Section from '@/components/ui/Section';
import AgreeForm from '@/components/AgreeForm';

export const metadata = { title: 'Your plan agreement', robots: { index: false, follow: false }, referrer: 'no-referrer' };

const money = (n) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
// "2027-12-31" + days -> "January 30, 2028" (date-only, read as noon UTC so the day never shifts)
const useBy = (ymd) => {
  const d = new Date(`${ymd}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + POLICY.prepaidGraceDays);
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' }).format(d);
};
const day = (iso) => new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(iso));

export default async function AgreePage({ params }) {
  const { token } = await params;
  const a = await getAgreement(token);
  if (!a) notFound();
  // Agreed already when every active plan carries the current version.
  const agreedAt = a.plans.every((p) => p.version === POLICY.version && p.agreedAt) ? a.plans[0].agreedAt : null;

  return (
    <Section labelledby="agree-title">
      <div className="max-w-xl">
        <h1 id="agree-title" className="display pb-3">{a.first ? <>{a.first}&rsquo;s plan</> : 'Your plan'}</h1>
        <span className="rule" aria-hidden />
        <dl className="mt-6 grid gap-2">
          {a.plans.map((p) => (
            <div key={p.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-line pb-2">
              <dt className="text-fg">{p.label}</dt>
              <dd className="num text-fg">{money(p.price)} a visit</dd>
              {p.prepaidUntil && <dd className="basis-full text-fg-2 num">Prepaid visits good through {useBy(p.prepaidUntil)}</dd>}
            </div>
          ))}
        </dl>

        <h2 className="h3 mt-10">Cancellation policy</h2>
        <ul className="mt-3 grid gap-2 list-disc pl-5 text-fg-2">
          {PLAN_POLICY_LINES.map((l) => <li key={l}>{l}</li>)}
        </ul>
        <p className="mt-3 text-fg-2">
          To skip or move a visit, text <a href={BB.smsHref} className="link num">{BB.phone}</a>. Our full terms are on the <Link href="/terms" className="link">terms page</Link>.
        </p>

        <div className="mt-8">
          <AgreeForm token={token} version={POLICY.version} agreedOn={agreedAt ? day(agreedAt) : null} />
        </div>
      </div>
    </Section>
  );
}
