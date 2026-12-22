'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const NAME = { venmo: 'Venmo', zelle: 'Zelle' };

/* "I sent it" on a gift that was paid outside Stripe: tells Tyler to look for the money. */
export default function GiftSent({ id, ways }) {
  const router = useRouter();
  const [state, setState] = useState(null); // busy | error
  if (!ways.length) return null;
  async function sent(method) {
    setState('busy');
    const res = await fetch('/api/gift/sent', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, method }) }).catch(() => null);
    if (!res?.ok) return setState('error');
    router.refresh();
  }
  return (
    <div className="mt-8">
      <p className="label">Already sent it?</p>
      <div className="flex flex-wrap gap-3">
        {ways.map((w) => <button key={w} type="button" className="btn btn-outline btn-sm" disabled={state === 'busy'} onClick={() => sent(w)}>I paid with {NAME[w]}</button>)}
      </div>
      {state === 'error' && <p role="alert" className="form-error mt-3">That didn&rsquo;t go through. Try again.</p>}
    </div>
  );
}

/* An unpaid order turns into the voucher by itself once the payment lands. */
export function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => { if (document.visibilityState === 'visible') router.refresh(); }, 15_000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
