import { notFound } from 'next/navigation';
import { BB } from '@/lib/site';
import { getCatalog } from '@/lib/catalog';
import { getOrder } from '@/lib/gift-db';
import { voucherUrl } from '@/lib/gift';
import { venmoHref } from '@/lib/receipt';
import { sizeName } from '@/lib/format';
import Section from '@/components/ui/Section';
import PaySheet from '@/components/PaySheet';
import CardShare from '@/components/CardShare';
import GiftSent, { AutoRefresh } from '@/components/GiftSent';

/* The buyer's page: pay, then pass the voucher on. The id in the address is its only key. */
export const metadata = { title: 'Your gift', robots: { index: false, follow: false }, referrer: 'no-referrer' };

const money = (n) => `$${Number.isInteger(+n) ? +n : (+n).toFixed(2)}`;

export default async function GiftOrderPage({ params, searchParams }) {
  const { id } = await params;
  const [g, S, { card }] = await Promise.all([getOrder(id), getCatalog(), searchParams]);
  if (!g) notFound();
  const size = S.sizes.find((s) => s.id === g.size_id);
  const venmo = g.pay_venmo?.trim(), zelle = g.pay_zelle?.trim();
  const text = g.code && `${g.to}, I got you a full detail from Buffer Bros. Pick your day here: ${voucherUrl(g.code)}`;

  return (
    <Section labelledby="order-title">
      <div className="max-w-xl">
        {g.status === 'paid' ? (
          <>
            <h1 id="order-title" className="display pb-3">{g.to}&rsquo;s gift is ready</h1>
            <span className="rule" aria-hidden />
            <p className="lede mt-6">Thanks, {g.from.split(' ')[0]}. Send it now or save it for the day. {g.to} opens the link, adds it to Apple Wallet and books.</p>
            <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap gap-3">
              <a href={`sms:?&body=${encodeURIComponent(text)}`} className="btn btn-primary">Text it to {g.to}</a>
              <CardShare url={voucherUrl(g.code)} label="Share the link" />
              <a href={`/gift/${g.code}`} className="btn btn-outline">See the voucher</a>
            </div>
            <p className="mt-6 text-fg-2 num break-all">{voucherUrl(g.code).replace('https://', '')}</p>
            <p className="mt-4 text-fg-2">Whoever has the link can use it, so only send it to {g.to}.</p>
          </>
        ) : g.status === 'canceled' ? (
          <>
            <h1 id="order-title" className="display pb-3">This gift was canceled</h1>
            <span className="rule" aria-hidden />
            <p className="lede mt-6">Think that&rsquo;s wrong? <a href={BB.smsHref} className="link num">Text {BB.phone}</a>.</p>
          </>
        ) : (
          <>
            <AutoRefresh />
            <h1 id="order-title" className="display pb-3">A detail for {g.to}</h1>
            <span className="rule" aria-hidden />
            <div className="card p-6 mt-10">
              <Line label={size ? `Full detail, ${sizeName(size)}` : 'Full detail'} value={money(g.value)} />
              {g.price < g.value && <Line label="Gift discount" value={`-${money(g.value - g.price)}`} />}
              <Line label="Total" value={money(g.price)} strong />
            </div>
            {card === 'off' && <p role="alert" className="form-error mt-5">The card page didn&rsquo;t open. Venmo and Zelle still work, or text {BB.phone}.</p>}
            {card === 'wait' && <p role="status" className="mt-5 font-semibold text-fg">Your card payment is still going through. The voucher shows up here once it does.</p>}
            {g.sent ? (
              <p role="status" className="mt-6 text-fg">
                Thanks. We check {g.method === 'zelle' ? 'Zelle' : 'Venmo'} by hand, and the voucher shows up on this page as soon as we see it. Keep this page, or <a href={BB.smsHref} className="link">text us</a> if you&rsquo;re in a hurry.
              </p>
            ) : card !== 'wait' && (
              <>
                <PaySheet cardFirst amount={money(g.price)} venmoUrl={venmo ? venmoHref(venmo, Number(g.price).toFixed(2), `Buffer Bros gift for ${g.to}`) : null} zelle={zelle || null}
                  cardUrl={`https://admin.bufferbros.org/api/stripe/gift/${id}`} smsHref={BB.smsHref} />
                <p className="mt-4 text-fg-2">Pay by card and the voucher is ready right away. Venmo and Zelle wait until we&rsquo;ve seen the payment.</p>
                <GiftSent id={id} ways={[venmo && 'venmo', zelle && 'zelle'].filter(Boolean)} />
              </>
            )}
          </>
        )}
        <p className="mt-12 text-fg-2">Questions? Call or text <a href={BB.phoneHref} className="link num">{BB.phone}</a>.</p>
      </div>
    </Section>
  );
}

function Line({ label, value, strong }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 border-b border-line py-2.5 last:border-b-0 text-fg ${strong ? 'font-semibold' : ''}`}>
      <span>{label}</span>
      <span className="num shrink-0">{value}</span>
    </div>
  );
}
