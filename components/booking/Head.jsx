/* The booking page title and its one line of facts. Shared by the page and its loading state so
   nothing moves when the page arrives. */
export default function BookingHead({ as: Title = 'h1' }) {
  return (
    <>
      <Title className="display">Book a detail</Title>
      <span className="rule" aria-hidden />
      <p className="lede">Marco Island and south Naples, seven days a week. Nothing is charged when you book.</p>
    </>
  );
}
