'use client';

/* First name, one button. On an iPhone the Wallet sheet opens by itself; the page moves to their card (/offer/<code>)
   either way, so there is always something to come back to. */
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BB } from '@/lib/site';
import { useApple } from '@/components/WalkupActions';
import { IconWarning } from '@/components/Icons';
import '@/app/booking/booking.css';

export default function WalkupForm({ team, off, wallet }) {
  const router = useRouter();
  const apple = useApple() && wallet;
  const [name, setName] = useState('');
  const [trap, setTrap] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!name.trim()) return setError('Add your first name.');
    setBusy(true);
    const res = await fetch('/api/walkup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: team, name, bb_hp: trap }) }).catch(() => null);
    const data = res && (await res.json().catch(() => null));
    if (data?.ok && data.code) return router.push(`/offer/${data.code}${apple ? '?add=1' : ''}`);
    setBusy(false);
    setError(data?.error || `That didn’t go through. Try again, or text ${BB.phone}.`);
  }

  return (
    <form onSubmit={submit} className="mt-8" noValidate>
      <input type="text" name="bb_hp" className="bk-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" data-1p-ignore data-lpignore="true" value={trap} onChange={(e) => setTrap(e.target.value)} />
      <label className="label" htmlFor="w-name">First name</label>
      <input id="w-name" className="field" autoComplete="given-name" maxLength={40} value={name} onChange={(e) => { setName(e.target.value); setError(null); }} aria-describedby={error ? 'w-error' : undefined} />
      {error && <p id="w-error" role="alert" className="form-error mt-4 flex items-center gap-2"><IconWarning size={18} weight="bold" aria-hidden /> {error}</p>}
      <button type="submit" className="btn btn-primary btn-block mt-5" disabled={busy}>{busy ? 'One second…' : apple ? 'Add to Apple Wallet' : `Save my ${off} off`}</button>
    </form>
  );
}
