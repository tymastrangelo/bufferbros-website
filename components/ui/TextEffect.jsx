/* Adapted from Motion Primitives "Text Effect" (MIT, https://motion-primitives.com/docs/text-effect):
   splits text per word or per line ("\n") and staggers the fade-in-blur preset. Kept: the preset
   values and the default stagger times. Changed: the animated spans are the only copy of the text
   (no hidden duplicate), so selecting and copying it gives the sentence once and screen readers
   read it as normal text. Dropped: the other presets, exit animations, trigger and callbacks.
   The two-line headline device: with per="word", a "\n" starts the second line, set in the
   italic on its own line ("Detailed in\nyour driveway.").
   Perf (Dec 2026): a server component now. The entrance is a CSS animation (.te-w in globals.css,
   same fade + rise + blur, same easing and stagger) so the headline paints with the HTML instead of
   waiting for hydration; that wait was the whole LCP delay on /, /portfolio, /about and /boats. */
import { Fragment } from 'react';

const STAGGER = { word: 0.05, line: 0.1 };

export default function TextEffect({ children, as: Tag = 'p', per = 'word', delay = 0, stagger, duration = 0.7, className, ...rest }) {
  const step = stagger ?? STAGGER[per];
  let n = 0; // segment index across the whole text, for the stagger
  const seg = (k, text, cls) => (
    <span key={k} className={`te-w ${cls}`} style={{ '--d': `${(delay + step * n++).toFixed(3)}s`, '--t': `${duration}s` }}>{text}</span>
  );
  const words = (text, k) => text.split(/(\s+)/).map((p, i) => (/^\s+$/.test(p) ? p : seg(`${k}-${i}`, p, 'inline-block whitespace-pre')));
  const lines = children.split('\n');
  let body;
  if (per === 'line') {
    body = lines.map((p, i) => seg(i, p, 'block'));
  } else if (lines.length > 1) {
    // a space text node between the block lines, so the plain text reads "Detailed in your driveway."
    body = lines.map((l, i) => (i === 0
      ? <span key={i} className="block">{words(l, i)}</span>
      : <Fragment key={i}>{' '}<em className="block">{words(l, i)}</em></Fragment>));
  } else {
    body = words(children, 0);
  }
  return <Tag className={className} {...rest}>{body}</Tag>;
}
