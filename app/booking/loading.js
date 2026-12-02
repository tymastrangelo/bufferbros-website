import Wheel from '@/components/Wheel';
import BookingHead from '@/components/booking/Head';
import './booking.css';

// Same title in the same place as the page, so only the form arrives.
export default function Loading() {
  return (
    <section className="section bk">
      <div className="container">
        <BookingHead />
        <div className="grid place-items-center min-h-[40svh]">
          <Wheel size={44} />
        </div>
      </div>
    </section>
  );
}
