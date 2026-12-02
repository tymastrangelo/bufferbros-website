/* The live offer's plans line (dashboard: "Plans line"), on the homepage and /packages. Its
   "{pct}% off" stays bold, as the line was set before offers moved to the dashboard. */
export default function OfferNote({ offer }) {
  const text = offer.plansNote;
  const bold = `${Math.round(offer.pct)}% off`;
  const at = text.indexOf(bold);
  return (
    <p className="offer-note">
      {at < 0 ? text : <>{text.slice(0, at)}<strong>{bold}</strong>{text.slice(at + bold.length)}</>}
    </p>
  );
}
