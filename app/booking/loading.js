import { BB } from '@/lib/site';
import Wheel from '@/components/Wheel';
import BookingHead from '@/components/booking/Head';
import './booking.css';

// Scripts off: the form never arrives, so the page's fallback is what stays on screen. Also used as the
// fallback of the page's own Suspense, which is the one that is in the first HTML when the catalog is fast.
export function NoJs() {
  return (
    <noscript>
      <style>{'.bk-wait{display:none}'}</style>
      <p className="mt-8 measure text-fg">Online booking needs JavaScript. Call or text {BB.phone} and we&rsquo;ll book you.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href={BB.phoneHref} className="btn btn-primary">Call {BB.phone}</a>
        <a href={BB.smsHref} className="btn btn-outline">Text us</a>
      </div>
    </noscript>
  );
}

// Same title in the same place as the page, so only the form arrives. Tall enough that the footer starts
// below the fold: the form is taller than the screen, so the footer never visibly jumps when it lands.
export default function Loading() {
  return (
    <section className="section bk">
      <div className="container">
        <BookingHead as="p" />
        <div className="bk-wait grid place-items-center min-h-[100svh]">
          <Wheel size={44} />
        </div>
        <NoJs />
      </div>
    </section>
  );
}
