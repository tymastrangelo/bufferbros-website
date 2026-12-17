/* A page section on the site rhythm: the standard vertical padding (--sec) and the header's
   container edges. tone: none (the black page), "raised" (near-black band with hairlines, groups
   something) or "paper" (the off-white contrast band, at most twice a page; tokens flip inside it).
   <Section tone="raised" labelledby="plans-title"><h2 id="plans-title" className="h2">…</h2></Section> */
export default function Section({ tone, id, labelledby, label, className = '', inner = '', children }) {
  return (
    <section id={id} aria-labelledby={labelledby} aria-label={label}
             className={`section${tone ? ` section-${tone}` : ''} ${className}`.trim()}>
      <div className={`container ${inner}`.trim()}>{children}</div>
    </section>
  );
}
