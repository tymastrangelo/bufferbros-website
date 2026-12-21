'use client';

import { useState } from 'react';

/* A value (a Zelle phone or email) with a Copy button. */
export default function CopyValue({ value, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard blocked: the value is on screen to type */
    }
  };
  return (
    <button type="button" onClick={copy} className="btn btn-outline btn-sm" aria-live="polite">
      {copied ? 'Copied' : label}
    </button>
  );
}
