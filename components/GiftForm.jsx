'use client';

/* The order form on /gift: which size, who it's for, who it's from. It makes an unpaid order and goes to
   its page to pay (/gift/order/<id>). Size rows are the booking form's (app/booking/booking.css). */
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BB } from '@/lib/site';
import { goesThere } from '@/lib/gift';
import { IconCheck, IconWarning } from '@/components/Icons';

const BLANK = { to: '', from: '', email: '', phone: '', zip: '', note: '', bb_hp: '' };

export default function GiftForm({ sizes, off, currency: cur }) {
  const router = useRouter();
  const [sizeId, setSizeId] = useState(null);
  const [f, setF] = useState(BLANK);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => ({ value: f[k], onChange: (e) => { setF({ ...f, [k]: e.target.value }); setError(null); } });
  const size = sizes.find((s) => s.id === sizeId);
  const farZip = f.zip.trim().length >= 5 && !goesThere(f.zip);
  const pays = (s) => Math.max(1, s.price - off);

  async function submit(e) {
    e.preventDefault();
    if (!size) return setError('Pick the size of their car.');
    if (['to', 'from', 'email', 'phone', 'zip'].some((k) => !f[k].trim())) return setError('Fill in both names, the ZIP, your email and your number.');
    if (!goesThere(f.zip)) return setError('We don’t go to that ZIP yet.');
    setBusy(true);
    const res = await fetch('/api/gift', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...f, sizeId }) }).catch(() => null);
    const data = res && (await res.json().catch(() => null));
    if (data?.ok && data.id) return router.push(`/gift/order/${data.id}`);
    setBusy(false);
    setError(data?.error || `That didn’t go through. Try again, or text ${BB.phone}.`);
  }

  return (
    <form onSubmit={submit} className="mt-10 grid gap-8" noValidate>
      <input type="text" name="bb_hp" className="bk-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" data-1p-ignore data-lpignore="true" {...set('bb_hp')} />
      <div>
        <p className="label" id="g-size">What do they drive?</p>
        <div className="bk-sizes" role="radiogroup" aria-labelledby="g-size">
          {sizes.map((s) => (
            <label key={s.id} className="bk-size">
              <input type="radio" name="size" checked={s.id === sizeId} onChange={() => { setSizeId(s.id); setError(null); }} />
              <span className="bk-mark" aria-hidden><IconCheck size={14} weight="bold" /></span>
              <span className="bk-size-name">{s.name}</span>
              <span className="bk-size-note">{s.note}</span>
              <span className="bk-size-price">
                {off > 0 && <s className="mr-2 text-[0.6em] opacity-70"><span className="sr-only">Usually </span>{cur}{s.price}</s>}
                {cur}{pays(s)}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5">
        <div>
          <label className="label" htmlFor="g-to">Who&rsquo;s it for?</label>
          <input id="g-to" className="field" autoComplete="off" placeholder="Their first name" maxLength={60} {...set('to')} />
        </div>
        <div>
          <label className="label" htmlFor="g-zip">ZIP where their car is</label>
          <input id="g-zip" className="field num" inputMode="numeric" autoComplete="off" maxLength={10} aria-describedby={farZip ? 'g-far' : undefined} {...set('zip')} />
        </div>
        {farZip && (
          <p id="g-far" role="alert" className="sm:col-span-2 -mt-2 text-fg">
            We don&rsquo;t go there yet. <a href={BB.smsHref} className="link num">Text {BB.phone}</a> if you&rsquo;re not sure.
          </p>
        )}
        <div className="sm:col-span-2">
          <label className="label" htmlFor="g-note">Note on the voucher <span className="font-normal text-fg-2">Optional</span></label>
          <input id="g-note" className="field" autoComplete="off" placeholder="Merry Christmas, Dad" maxLength={200} {...set('note')} />
        </div>
        <div>
          <label className="label" htmlFor="g-from">Your name</label>
          <input id="g-from" className="field" autoComplete="given-name" maxLength={60} {...set('from')} />
        </div>
        <div>
          <label className="label" htmlFor="g-phone">Your mobile number</label>
          <input id="g-phone" type="tel" inputMode="tel" className="field" autoComplete="tel" maxLength={30} {...set('phone')} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="g-email">Your email</label>
          <input id="g-email" type="email" inputMode="email" className="field" autoComplete="email" autoCapitalize="off" spellCheck={false} maxLength={200} {...set('email')} />
        </div>
      </div>

      <div>
        {error && <p role="alert" className="form-error mb-4 flex items-center gap-2"><IconWarning size={18} weight="bold" aria-hidden /> {error}</p>}
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>{busy ? 'One second…' : size ? `Continue to pay ${cur}${pays(size)}` : 'Continue'}</button>
        <p className="small mt-3">Card, Venmo or Zelle. By buying you agree to our <a href="/terms#gifts" target="_blank" className="link">terms</a>.</p>
      </div>
    </form>
  );
}
