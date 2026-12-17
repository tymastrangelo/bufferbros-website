/* The booking page title and its one line of facts. Shared by the page and its loading state so
   nothing moves when the page arrives. */
export default function BookingHead() {
  return (
    <>
      <h1 className="display">Book a detail</h1>
      <span className="rule" aria-hidden />
      <p className="lede">Marco Island and Naples, seven days a week. Nothing is charged when you book.</p>
    </>
  );
}
