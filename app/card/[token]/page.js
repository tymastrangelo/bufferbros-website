import { notFound } from 'next/navigation';
import { BB } from '@/lib/site';
import { getCard } from '@/lib/loyalty';
import { walletConfigured } from '@/lib/wallet';
import Section from '@/components/ui/Section';
import CardShare from '@/components/CardShare';

export const metadata = { title: 'Your card', robots: { index: false, follow: false }, referrer: 'no-referrer' };

const when = (ymd, opts) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...opts }).format(new Date(`${ymd}T12:00:00Z`));
const md = (d) => when(d, { month: 'long', day: 'numeric' });
const wmd = (d) => when(d, { weekday: 'long', month: 'long', day: 'numeric' });
const mdy = (d) => when(d, { month: 'long', day: 'numeric', year: 'numeric' });
const my = (d) => when(d, { month: 'long', year: 'numeric' });
const money = (n) => `$${Number.isInteger(+n) ? +n : (+n).toFixed(2)}`;
const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;

function Block({ title, children, action }) {
  return (
    <div className="card p-6">
      <h2 className="h3">{title}</h2>
      {children && <p className="mt-2 text-fg-2">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default async function CardPage({ params }) {
  const { token } = await params;
  const card = await getCard(token);
  if (!card?.status) notFound();
  const { first_name: first, status: s } = card;
  const { comeback: cb, member: mem, welcome, banked, referrals: ref } = s;

  const book = <a href="/booking" className="btn btn-primary">Book a detail</a>;
  // The one primary button: in the come-back block when it has one, else under the lede (not for members).
  const bookInBlock = cb && cb.state !== 'booked';
  const bookUnderLede = s.view !== 'member' && !bookInBlock;

  const lede = s.view === 'prospect' ? 'Your first detail starts your card.'
    : s.view === 'member' ? `Plan member since ${my(mem.since)}.${mem.visits > 0 ? ` ${plural(mem.visits, 'plan visit')} done.` : ''}`
    : `${plural(s.details.count, 'full detail')} with us.${s.details.last_on ? ` The last one was ${md(s.details.last_on)}.` : ''}`;
  const perk = mem?.perk;

  // The owner's own card: the gift he hands out, nothing about his own details.
  if (s.owner) return (
    <Section labelledby="card-title">
      <div className="max-w-xl">
        <h1 id="card-title" className="display pb-3">A gift from {first}</h1>
        <span className="rule" aria-hidden />
        <p className="lede mt-6">{money(ref.credit)} off a first detail, from the owner of Buffer Bros.</p>
        <div className="mt-10 grid gap-4">
          <Block title="Give it to someone" action={<CardShare url={`https://bufferbros.org/r/${ref.code}`} />}>
            They scan the code on your Wallet card or open this link, and {money(ref.credit)} comes off when they book.
            <span className="mt-3 block text-fg num">bufferbros.org/r/{ref.code}</span>
            {ref.booked > 0 && <span className="mt-3 block">{ref.booked} {ref.booked === 1 ? 'person has' : 'people have'} booked with it</span>}
          </Block>
        </div>
        {walletConfigured() && (
          <p className="mt-10">
            <a href={`/api/wallet/pass/${token}`} className="btn btn-outline" rel="nofollow">Add to Apple Wallet</a>
          </p>
        )}
      </div>
    </Section>
  );

  return (
    <Section labelledby="card-title">
      <div className="max-w-xl">
        <h1 id="card-title" className="display pb-3">{first ? <>{first}&rsquo;s card</> : 'Your card'}</h1>
        <span className="rule" aria-hidden />
        <p className="lede mt-6">{lede}</p>
        {mem?.next_visit_on && <p className="mt-3 font-semibold">Next plan visit: {wmd(mem.next_visit_on)}.</p>}
        {bookUnderLede && <p className="mt-8">{book}</p>}

        <div className="mt-10 grid gap-4">
          {welcome?.state === 'pending' && <Block title={`${money(welcome.amount)} off your first detail, from the friend who sent you.`} />}

          {cb?.state === 'available' && (
            <Block title={`${money(cb.amount)} off your next detail`} action={book}>
              Book by {md(cb.expires_on)} and {money(cb.amount)} comes off when the detail is done.
            </Block>
          )}
          {cb?.state === 'booked' && (
            <Block title={`${money(cb.amount)} off your next detail`}>
              It comes off your {wmd(cb.booked_on)} detail when it is done.
            </Block>
          )}
          {cb?.state === 'expired' && (
            <Block title="Your next detail" action={book}>
              {cb.days ? `After each detail, the next one is ${money(cb.amount)} off if you book it within ${cb.days} days.` : null}
            </Block>
          )}

          {banked > 0 && <Block title={`${money(banked)} on your account`}>It comes off your next detail.</Block>}

          {s.plan_pitch && (
            <Block title="Maintenance plans" action={<a href="/packages#plans" className="btn btn-outline">See plans</a>}>
              A maintenance plan puts you on a weekly, bi-weekly or monthly schedule at a lower price per visit. Your first plan detail is {s.plan_pitch.pct}% off.
            </Block>
          )}

          {perk && (
            <Block title="A free add-on" action={perk.state === 'available' ? <a href={BB.smsHref} className="btn btn-outline">Text us</a> : null}>
              {perk.state === 'available' && `One add-on up to ${money(perk.max)} is on us at a plan visit. Text us which one.`}
              {perk.state === 'booked' && `Your free add-on is set for your ${wmd(perk.booked_on)} visit.`}
              {perk.state === 'not_yet' && `Every ${perk.months} months on a plan, one add-on up to ${money(perk.max)} is on us. Your first one opens ${mdy(perk.next_on)}.`}
              {perk.state === 'used' && `Your next free add-on opens ${mdy(perk.next_on)}.`}
            </Block>
          )}

          <Block title="Send a friend" action={<CardShare url={`https://bufferbros.org/r/${ref.code}`} />}>
            They get {money(ref.credit)} off their first detail. You get {money(ref.credit)} off a future detail once theirs is done.
            <span className="mt-3 block text-fg num">bufferbros.org/r/{ref.code}</span>
            {ref.booked > 0 && <span className="mt-3 block">{plural(ref.booked, 'friend')} booked &middot; {money(ref.earned)} earned</span>}
          </Block>
        </div>

        {/* Only once the Apple certificates are set (lib/wallet.js); until then nothing shows. */}
        {walletConfigured() && (
          <p className="mt-10">
            <a href={`/api/wallet/pass/${token}`} className="btn btn-outline" rel="nofollow">Add to Apple Wallet</a>
          </p>
        )}
      </div>
    </Section>
  );
}
