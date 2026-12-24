'use client';

/* The buttons on a walk-up card's page. iPhones get Wallet; everyone else sends the link to themselves, which is the
   card for a phone without Apple Wallet. The browser remembers the card, so booking later applies it with no link. */
import { useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import CardShare from '@/components/CardShare';

const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const never = () => () => {};
export const useApple = () => useSyncExternalStore(never, isApple, () => false);

export const WALKUP_KEY = 'bb_walkup';

export default function WalkupActions({ code, wallet, add }) {
  const apple = useApple();
  const pass = `/api/wallet/walkup/${code}`;
  useEffect(() => {
    try { localStorage.setItem(WALKUP_KEY, code); } catch { /* storage blocked: the link still carries it */ }
    if (!add) return;
    window.history.replaceState(null, '', `/offer/${code}`); // a reload doesn't open Wallet again
    if (isApple()) window.location.assign(pass);
  }, [code, add, pass]);

  return (
    <div className="mt-8 flex flex-col sm:flex-row gap-3">
      <Link href={`/booking?offer=${code}`} className="btn btn-primary">Pick a day</Link>
      {apple && wallet
        ? <a href={pass} className="btn btn-outline" rel="nofollow">Add to Apple Wallet</a>
        : <CardShare url={`https://bufferbros.org/offer/${code}`} label="Send it to yourself" />}
    </div>
  );
}
