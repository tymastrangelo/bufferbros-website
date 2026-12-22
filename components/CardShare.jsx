'use client';

import { useState } from 'react';
import { IconShare } from '@/components/Icons';

/* Share the referral link: the phone's share sheet, else a copy to the clipboard. */
export default function CardShare({ url, label = 'Share your link' }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    try {
      if (navigator.share) return await navigator.share({ url });
    } catch (err) {
      if (err?.name === 'AbortError') return; // they closed the share sheet
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard blocked: nothing to show */
    }
  };
  return (
    <button type="button" onClick={share} className="btn btn-outline" aria-live="polite">
      <IconShare weight="bold" aria-hidden />
      {copied ? 'Link copied' : label}
    </button>
  );
}
