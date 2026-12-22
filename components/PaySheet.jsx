'use client';

/* The receipt's one Pay button. It opens a sheet with the ways to pay: Venmo (opens the app with the
   amount filled in), Zelle (the number or email with a Copy button) and card (Stripe, through the admin
   app's /api/stripe/pay/<token>). Only the ways Tyler has set show; with no Venmo or Zelle set the sheet
   says to text for them. Esc, the scrim and the close button all close it. */
import { useEffect, useRef, useState } from 'react';
import CopyValue from '@/components/CopyValue';
import { IconX } from '@/components/Icons';

export default function PaySheet({ amount, venmoUrl, zelle, cardUrl, smsHref, cardFirst = false }) {
  const [open, setOpen] = useState(false);
  const first = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const back = document.activeElement;
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    setTimeout(() => first.current?.focus({ preventScroll: true }), 50);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      back?.focus?.({ preventScroll: true });
    };
  }, [open]);

  const cardLead = cardFirst || !venmoUrl; // the card is the main button and goes on top
  const card = <a key="card" ref={cardLead ? first : undefined} href={cardUrl} className={`btn ${cardLead ? 'btn-primary' : 'btn-outline'} btn-block`} rel="nofollow">Debit or credit card</a>;

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-primary btn-block mt-6">Pay {amount}</button>
      {open && (
        <>
          <div className="modal-scrim" onClick={() => setOpen(false)} />
          <div role="dialog" aria-modal="true" aria-labelledby="pay-title" className="modal" style={{ maxWidth: '30rem' }}>
            <div className="relative p-6 sm:p-8">
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="absolute right-3 top-3 h-11 w-11 grid place-items-center text-fg-2 hover:text-fg hover:bg-surface-2 transition-colors">
                <IconX size={20} />
              </button>
              <h2 id="pay-title" className="h3 pr-12">Pay {amount}</h2>
              <p className="mt-1 text-fg-2">Pick whichever is easiest.</p>
              <div className="mt-6 grid gap-3">
                {cardFirst && card}
                {venmoUrl && <a ref={cardLead ? undefined : first} href={venmoUrl} className={`btn ${cardLead ? 'btn-outline' : 'btn-primary'} btn-block`}>Venmo</a>}
                {zelle && (
                  <div className="card p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-fg">Zelle</p>
                      <p className="text-fg-2 num">{zelle}</p>
                    </div>
                    <CopyValue value={zelle} />
                  </div>
                )}
                {!cardFirst && card}
                {!venmoUrl && !zelle && <p className="text-fg-2">Zelle, Venmo or cash work too. <a href={smsHref} className="link">Text us</a> and we&rsquo;ll send the details.</p>}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
