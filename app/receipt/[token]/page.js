import { notFound } from 'next/navigation';
import { BB } from '@/lib/site';
import { getReceipt, venmoHref } from '@/lib/receipt';
import { PLAN_POLICY_LINES } from '@/lib/policy';
import { walletConfigured } from '@/lib/wallet';
import Section from '@/components/ui/Section';
import CardShare from '@/components/CardShare';
import CopyValue from '@/components/CopyValue';
import { IconCheckCircle } from '@/components/Icons';

/* bufferbros.org/receipt/<token>: the receipt a client gets by text after a job (admin repo,
   scripts/client-texts/reminders.mjs). Three kinds:
     job      one visit: what was done, the price, any offer, paid or what's due (a balance from an
              earlier visit included), pay buttons while something is due, and at most three next
              steps (the plan offer after a first Standard Detail, their referral link, the Wallet card).
     summary  plan clients: one a month instead of a receipt per visit.
     prepay   a prepaid plan: what the payment covers and the plan's cancellation terms.
   Reads receipt_view (admin migration 0071); a job flips to Paid on its own when the payment is
   recorded or Stripe confirms. /receipt/sample-1 … sample-5 show made-up receipts (lib/receipt.js). */

export const metadata = { title: 'Your receipt', robots: { index: false, follow: false }, referrer: 'no-referrer' };

const when = (ymd, opts) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...opts }).format(new Date(`${ymd}T12:00:00Z`));
const wmd = (d) => when(d, { weekday: 'long', month: 'long', day: 'numeric' });
const md = (d) => when(d, { month: 'long', day: 'numeric' });
const mdy = (d) => when(d, { month: 'long', day: 'numeric', year: 'numeric' });
const monthName = (ym) => when(`${ym}-15`, { month: 'long', year: 'numeric' });
const money = (n) => `$${(+n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(+n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const METHOD = { cash: 'cash', zelle: 'Zelle', venmo: 'Venmo', card: 'card', check: 'check', other: 'other' };
const OFFER = { comeback: 'Come-back credit', referral_sent: 'Referral credit', referral_joined: 'Referral credit', make_good: 'Credit', member_perk: 'Member perk' };
const CADENCE = { weekly: 'Weekly', biweekly: 'Every other week', monthly: 'Monthly' };
const andList = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

function Line({ label, value, strong, muted }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 border-b border-line py-2.5 last:border-b-0 ${strong ? 'font-semibold text-fg' : muted ? 'text-fg-2' : 'text-fg'}`}>
      <span>{label}</span>
      <span className="num shrink-0">{value}</span>
    </div>
  );
}

function Step({ title, children, action }) {
  return (
    <div className="card p-6">
      <h2 className="h3">{title}</h2>
      {children && <p className="mt-2 text-fg-2">{children}</p>}
      {action && <div className="mt-5 flex flex-wrap gap-3">{action}</div>}
    </div>
  );
}

function Header({ r, lede }) {
  return (
    <>
      <h1 id="receipt-title" className="display pb-3">{r.first_name ? <>Thanks, {r.first_name}.</> : 'Thank you.'}</h1>
      <span className="rule" aria-hidden />
      <p className="lede mt-6">{lede}</p>
    </>
  );
}

function PaidMark({ children = 'Paid in full' }) {
  return (
    <p className="mt-5 flex items-center gap-2 font-semibold text-fg">
      <IconCheckCircle weight="fill" aria-hidden /> {children}
    </p>
  );
}

function PayButtons({ r, token, due }) {
  const zelle = r.pay_zelle?.trim();
  const venmo = r.pay_venmo?.trim();
  const card = r.sample ? '#' : `https://admin.bufferbros.org/api/stripe/pay/${token}`;
  return (
    <div className="mt-6 grid gap-3">
      {venmo && <a href={r.sample ? '#' : venmoHref(venmo, due.toFixed(2))} className="btn btn-primary btn-block">Pay {money(due)} with Venmo</a>}
      {zelle && (
        <div className="card p-5 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-fg">Zelle</p>
            <p className="text-fg-2 num">{zelle}</p>
          </div>
          <CopyValue value={zelle} />
        </div>
      )}
      <a href={card} className={`btn ${venmo ? 'btn-outline' : 'btn-primary'} btn-block`} rel="nofollow">Pay {money(due)} by card</a>
      {!venmo && !zelle && <p className="text-fg-2">Zelle, Venmo or cash work too. <a href={BB.smsHref} className="link">Text us</a> and we&rsquo;ll send the details.</p>}
    </div>
  );
}

function JobReceipt({ r, token }) {
  const service = String(r.service ?? 'Detail').replace(/^the\s+/i, '');
  const addons = (r.addons ?? []).filter((a) => a?.name);
  const addonTotal = addons.reduce((s, a) => s + Number(a.price ?? 0), 0);
  const base = addonTotal > 0 && r.price - addonTotal > 0 ? r.price - addonTotal : r.price;
  const itemized = base !== r.price;
  const due = Number(r.total_due ?? 0);
  const earlier = Math.max(0, Math.round((due - Number(r.job_open ?? 0)) * 100) / 100);
  const paid = due <= 0.004;
  const methods = (r.methods ?? []).map((m) => METHOD[m] ?? m);
  const ref = r.loyalty?.status?.referrals;
  // The plan pitch % the card already offers them (live push included), else the plan setting.
  const pct = Number(r.loyalty?.status?.plan_pitch?.pct ?? r.plan_discount_pct ?? 10);
  const planSms = `${BB.smsHref}${BB.smsHref.includes('?') ? '&' : '?'}body=${encodeURIComponent("Hey, I'd like to start a maintenance plan.")}`;

  const steps = [];
  // The plan offer sits right under the pay buttons when they haven't paid: joining now takes money off today.
  if (r.plan_offer) steps.push(
    <Step key="plan" title="Keep it this clean" action={<>
      <a href={planSms} className="btn btn-primary">Start a plan</a>
      <a href="/packages#plans" className="btn btn-outline">See plans</a>
    </>}>
      Start a weekly, every-other-week or monthly plan now and today&rsquo;s detail counts as your first one, so {pct}% comes off it
      ({money(Math.round(r.price * pct) / 100)}){paid ? ' as credit toward your plan' : ' before you pay'}. No new full detail needed.
    </Step>);
  // Referral and Wallet once they're paid: while something is due, the page is about paying.
  if (paid && ref?.code) steps.push(
    <Step key="ref" title={`Give ${money(ref.credit)}, get ${money(ref.credit)}`} action={<CardShare url={`https://bufferbros.org/r/${ref.code}`} />}>
      Friends who book with your link get {money(ref.credit)} off their first detail. You get {money(ref.credit)} off your next one once theirs is done.
    </Step>);
  if (paid && r.card_token && walletConfigured()) steps.push(
    <Step key="wallet" title="Your Buffer Bros card" action={<>
      <a href={`/api/wallet/pass/${r.card_token}`} className="btn btn-outline" rel="nofollow">Add to Apple Wallet</a>
      <a href={`/card/${r.card_token}`} className="btn btn-outline">Open your card</a>
    </>}>
      Your credit, offers and referral code in one place.
    </Step>);

  return (
    <>
      <Header r={r} lede={`${service}, ${wmd(r.date)}.${r.vehicles?.length ? ` ${andList(r.vehicles)}.` : ''}`} />
      <div className="card p-6 mt-10">
        <Line label={service} value={money(base)} />
        {itemized && addons.map((a) => <Line key={a.id ?? a.name} label={a.name} value={money(a.price)} />)}
        {!itemized && addons.length > 0 && <Line label={`Includes ${andList(addons.map((a) => a.name))}`} value="" muted />}
        {r.off > 0 && <Line label={OFFER[r.offer_reason] ?? 'Discount'} value={`−${money(r.off)}`} />}
        <Line label="Total" value={money(Math.max(0, r.price - r.off))} strong />
        {r.paid > 0 && <Line label={methods.length ? `Paid with ${andList(methods)}` : 'Paid'} value={money(r.paid)} muted />}
        {r.tip > 0 && <Line label="Tip, thank you" value={money(r.tip)} muted />}
        {paid ? <PaidMark /> : (
          <div className="mt-5">
            <p className="h3 num">{money(due)} due</p>
            {earlier > 0 && r.earlier_since && <p className="mt-1 text-fg-2">Includes {money(earlier)} from your {md(r.earlier_since)} detail.</p>}
          </div>
        )}
      </div>
      {!paid && <PayButtons r={r} token={token} due={due} />}
      {steps.length > 0 && <div className="mt-10 grid gap-4">{steps.slice(0, 3)}</div>}
    </>
  );
}

function PlanSummary({ r }) {
  const done = r.visits.filter((v) => v.status === 'completed');
  const label = { completed: 'Done', cancelled: 'Skipped', no_show: 'Missed', scheduled: 'Coming up' };
  return (
    <>
      <Header r={r} lede={`Your ${monthName(r.month)} plan summary. ${CADENCE[r.cadence] ?? ''} detail, ${money(r.per_visit)} a visit.`} />
      <div className="card p-6 mt-10">
        {r.visits.map((v) => <Line key={v.date} label={wmd(v.date)} value={label[v.status] ?? v.status} muted={v.status !== 'completed'} />)}
        <Line label={`${done.length} detail${done.length === 1 ? '' : 's'} this month`} value={money(done.length * r.per_visit)} strong />
        {r.credit_left > 0 && <Line label="Prepaid credit left" value={money(r.credit_left)} muted />}
        {Number(r.total_due) > 0 ? <p className="mt-5 h3 num">{money(r.total_due)} due</p> : <PaidMark>All paid up</PaidMark>}
      </div>
    </>
  );
}

function PrepayReceipt({ r }) {
  const full = r.visits_covered * r.per_visit;
  const methods = (r.methods ?? []).map((m) => METHOD[m] ?? m);
  return (
    <>
      <Header r={r} lede={`Your prepaid ${(CADENCE[r.cadence] ?? '').toLowerCase()} plan, ${mdy(r.starts_on)} to ${mdy(r.ends_on)}.`} />
      <div className="card p-6 mt-10">
        <Line label={`${r.visits_covered} visits at ${money(r.per_visit)}`} value={money(full)} />
        {r.discount_pct > 0 && <Line label={`Paid up front, ${r.discount_pct}% off`} value={`−${money(full - r.amount)}`} />}
        <Line label="Total" value={money(r.amount)} strong />
        <Line label={`Paid with ${andList(methods) || 'cash'} on ${md(r.date)}`} value={money(r.amount)} muted />
        <PaidMark />
      </div>
      <div className="card p-6 mt-6">
        <h2 className="h3">Your plan terms</h2>
        <ul className="mt-3 grid gap-2 text-fg-2">
          {PLAN_POLICY_LINES.map((l) => <li key={l}>{l}</li>)}
        </ul>
        {r.agreed_on && <p className="mt-4 text-fg">You agreed to these on {mdy(r.agreed_on)}.</p>}
      </div>
    </>
  );
}

export default async function ReceiptPage({ params }) {
  const { token } = await params;
  const r = await getReceipt(token);
  if (!r?.first_name && !r?.date && !r?.month) notFound();
  const kind = r.kind ?? 'job';

  return (
    <Section labelledby="receipt-title">
      <div className="max-w-xl">
        {r.sample && <p className="card p-4 mb-8 text-fg-2">Sample receipt. Names and amounts are made up.</p>}
        {kind === 'summary' ? <PlanSummary r={r} /> : kind === 'prepay' ? <PrepayReceipt r={r} /> : <JobReceipt r={r} token={token} />}
        <p className="mt-12 text-fg-2">
          Questions? Call or text <a href={BB.phoneHref} className="link num">{BB.phone}</a>. Buffer Bros Mobile Detailing, Marco Island and south Naples.
        </p>
      </div>
    </Section>
  );
}
