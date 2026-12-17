'use client';

/* Google reviews (lib/reviews.js, synced nightly by the dashboard) as a row of short cards. Short
   reviews show whole; long ones show one or two consecutive sentences, word for word, with "…"
   where text was left out. From 768px the row moves slowly (react-fast-marquee), fading out at the
   container edges (a CSS mask, so it works on any band); it pauses on hover and while it has
   keyboard focus. Phones and reduced motion get a still row that swipes one card at a time, so the
   words hold still long enough to read. The visible cards are hidden from screen readers; a plain
   list carries the same text. */
import { useEffect, useState } from 'react';
import Marquee from 'react-fast-marquee';
import { useReducedMotion } from 'motion/react';
import { IconStar } from '@/components/Icons';

const WHOLE = 180; // characters; anything this short shows in full
const MAX = 170;

// Hand-picked passages for the long reviews: exact, consecutive text copied from the review. Reviews
// are live data, so a passage is only used while it still appears word for word in the review;
// otherwise (and for any review not listed) the first sentence or two is shown.
const PICK = {
  'Steve Marchi': 'Unreal attention to detail from Gabe! We tasked him with an extremely dirty truck, filled with a years worth of dog hair, sand, and crumbs from a 2 year old.',
  'Jen Alsokary': 'The interior was spotless as well. Living near the beach and tracking sand in and out, I’m amazed how perfectly clean they were able to get it!',
  'Philip Lesher': 'Gabe from buffer Bros did a fantastic job on the car.',
  'Jim Heglund': 'Tyler and Gabe did a fantastic job on my old Jeep. It looked like new when they were done.',
  'Mike Held': 'Gabe was ready to work and had all his supplies at hand. All I needed to provide him with was a water spigot and an electrical outlet.',
};

export function excerpt(r) {
  const text = r.body.trim();
  if (text.length <= WHOLE) return text;
  const pick = PICK[r.author];
  const at = pick ? text.indexOf(pick) : -1;
  if (at >= 0) return `${at > 0 ? '… ' : ''}${pick}${at + pick.length < text.length ? ' …' : ''}`;
  const sentences = text.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) || [text];
  let out = sentences[0];
  if (sentences[1] && (out + sentences[1]).length <= MAX) out += sentences[1];
  out = out.trim();
  return out.length < text.length ? `${out} …` : out;
}

function Card({ r }) {
  return (
    <figure className="rv-card">
      <span className="stars" aria-hidden>
        {[1, 2, 3, 4, 5].map((n) => <IconStar key={n} size={14} weight="fill" className={n > r.rating ? 'off' : undefined} />)}
      </span>
      <blockquote>{excerpt(r)}</blockquote>
      <figcaption>{r.author}</figcaption>
    </figure>
  );
}

export default function Reviews({ reviews }) {
  const reduce = useReducedMotion();
  const [focused, setFocused] = useState(false);
  // Server and first paint render the still row (the marquee renders nothing on the server);
  // the moving row takes over after hydration unless reduced motion is on.
  const [wide, setWide] = useState(false); // false on the server and first paint
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const moving = wide && !reduce;
  return (
    <div className="rv-band">
      <ul className="sr-only">
        {reviews.map((r, i) => <li key={i}>{r.rating} out of 5 stars. {excerpt(r)} {r.author}</li>)}
      </ul>
      {!moving ? (
        <div className="rv-still" tabIndex={0} role="group" aria-label="Review excerpts">
          <div aria-hidden className="rv-track">{reviews.map((r, i) => <Card key={i} r={r} />)}</div>
        </div>
      ) : (
        <div className="rv-row" tabIndex={0} role="group" aria-label="Review excerpts, moving. Focus here pauses them."
             onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
          <div aria-hidden>
            {/* kept inside the page edges; the cards fade out at them (.rv-row mask) instead of being cut */}
            <Marquee speed={24} pauseOnHover play={!focused} gradient={false}>
              {reviews.map((r, i) => <Card key={i} r={r} />)}
            </Marquee>
          </div>
        </div>
      )}
    </div>
  );
}
