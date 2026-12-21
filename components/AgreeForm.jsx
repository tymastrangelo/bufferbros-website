'use client';

/* The "I agree" box on /agree/[token]. Posts to /api/agree; the page shows the agreed state on reload. */
import { useState } from 'react';
import { IconCheckCircle, IconWarning } from '@/components/Icons';

const fmt = (iso) => new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(iso));

export default function AgreeForm({ token, version, agreedOn }) {
  const [checked, setChecked] = useState(false);
  const [state, setState] = useState(agreedOn ? { done: agreedOn } : {});

  if (state.done) {
    return (
      <p className="flex items-center gap-2 font-semibold text-fg">
        <IconCheckCircle size={22} weight="fill" className="text-accent" aria-hidden />
        You agreed on {state.done}. Thanks.
      </p>
    );
  }

  async function submit(e) {
    e.preventDefault();
    if (!checked) return setState({ error: 'Tick the box to agree.' });
    setState({ busy: true });
    const res = await fetch('/api/agree', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token, version }) }).catch(() => null);
    const data = res && (await res.json().catch(() => null));
    if (data?.ok) setState({ done: fmt(data.at) });
    else setState({ error: data?.error || 'That didn’t go through. Try again.' });
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <label className="flex items-start gap-3 cursor-pointer">
        <input type="checkbox" className="mt-1 h-5 w-5 accent-[var(--accent)]" checked={checked} onChange={(e) => { setChecked(e.target.checked); setState({}); }} />
        <span className="text-fg font-semibold">I agree to the cancellation policy and the terms</span>
      </label>
      {state.error && (
        <p role="alert" className="flex items-center gap-2 font-semibold text-[var(--error)]">
          <IconWarning size={18} weight="bold" aria-hidden /> {state.error}
        </p>
      )}
      <div>
        <button type="submit" className="btn btn-primary" disabled={state.busy}>{state.busy ? 'Saving…' : 'Agree'}</button>
      </div>
    </form>
  );
}
