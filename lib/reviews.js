// server only
import { sb, memo } from '@/lib/catalog';

const FALLBACK = [
  { author: 'Steve Marchi', rating: 5, postedOn: null, ownerReply: null,
    body: "Unreal attention to detail from Gabe! We tasked him with an extremely dirty truck, filled with a years worth of dog hair, sand, and crumbs from a 2 year old. Extremely friendly and great customer service. I've already recommended him to family and friends" },
  { author: 'Lisa Sachs', rating: 5, postedOn: null, ownerReply: null,
    body: 'Awesome experience! There is nothing better than getting into a spotless car both inside and out! Buffer Bros does it right, down to the tiniest detail.' },
  { author: 'Jim Heglund', rating: 5, postedOn: null, ownerReply: null,
    body: 'Tyler and Gabe did a fantastic job on my old Jeep. It looked like new when they were done. They are honest and dependable. They really pay attention to detail and I highly recommend them!' },
];

export const getReviews = memo(loadReviews);

async function loadReviews() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return FALLBACK;
  try {
    const rows = await sb('google_reviews?select=author,rating,body,posted_on,owner_reply&shown=eq.true&body=not.is.null&order=posted_on.desc.nullslast');
    const out = rows
      .filter((r) => r.body && r.body.trim())
      .map((r) => ({ author: r.author, rating: r.rating, body: r.body, postedOn: r.posted_on || null, ownerReply: r.owner_reply || null }));
    return out.length ? out : FALLBACK;
  } catch (err) {
    console.error('reviews:', err.message);
    return FALLBACK;
  }
}
