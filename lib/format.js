/* How the catalog reads on the page. Dashboard text is typed in Title Case and can carry em dashes;
   the site is sentence case with none. Pricing and booking both go through here so they match. */

// Short vehicle-size names. Display only: the booking payload still sends the catalog's size.id and label.
const SHORT = { sedan: 'Car or sedan', midsize: 'Midsize SUV or truck', large: 'Large SUV or truck' };
export const sizeName = (s) => SHORT[s.id] || s.label;

// "Clay Bar + Hand Wax" -> "Clay bar + hand wax" (keeps acronyms like "UV").
export const sentence = (s = '') =>
  s.split(/([\s-]+)/).map((w, i) => (i && /^[A-Z][a-z]+$/.test(w) ? w.toLowerCase() : w)).join('');

// "Per pair — clears yellowed" -> "Per pair. Clears yellowed" (the letter after every full stop is a capital).
export const addonNote = (s = '') =>
  (s || '')
    .replace(/\s*[—–]\s*/g, '. ')
    .replace(/\.\s*\./g, '.')
    .replace(/([.!?])\s+([a-z])/g, (_, p, c) => `${p} ${c.toUpperCase()}`)
    .trim();

export const addonName = sentence;
