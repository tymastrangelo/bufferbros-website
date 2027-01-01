/* Phone, email and boat length checks for the boat quote form. The page and /api/boat-inquiry both run these,
   so posting straight to the API gets the same answer as typing. Each returns { value } or { error }. */

const INVISIBLE = /[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g; // copied along with a number from iPhone contacts
const EXTENSION = /(?:\bext(?:ension)?\.?|x|#)\s*\d{1,6}\s*$/i;
const PHONE_LABEL = /\b(?:tel|phone|cell|mobile|home|work|office|whatsapp|c|m|p|t)\b\.?:?/gi;

/* What the phone field keeps as someone types or pastes: digits and the marks people put between them. */
export const phoneChars = (raw) =>
  String(raw ?? '').replace(INVISIBLE, '').replace(EXTENSION, '').replace(/[^\d+()\-.\/\s\u2010-\u2015\u2212]/g, '');

export const PHONE_LETTERS = 'Use numbers only, no letters.';
const TOLL_FREE = /^(?:8(?:00|33|44|55|66|77|88)|900)/;

export function checkPhone(raw) {
  let s = typeof raw === 'string' ? raw.slice(0, 80).replace(INVISIBLE, '').trim() : '';
  if (!s) return { error: 'Add a mobile number we can text.' };
  s = s.replace(EXTENSION, '').replace(PHONE_LABEL, '');
  if (/[^\d+()\-.,:\/\s\u2010-\u2015\u2212]/.test(s)) return { error: PHONE_LETTERS };
  let abroad = /^[\s(]*(?:\+|00)/.test(s);
  let d = s.replace(abroad ? /\(0\)|\D/g : /\D/g, ''); // +44 (0)7... is dialled without the 0
  if (abroad) d = d.replace(/^00/, '');
  if (/^239[2-9]\d{6}$/.test(d)) abroad = false; // "+239 404 7182" is a local who left out the 1, not São Tomé
  const us = abroad ? d.startsWith('1') : d.length === 10 || (d.length === 11 && d[0] === '1');

  if (!us) {
    if (abroad) {
      if (/^[2-9]\d{7,14}$/.test(d) && !/(\d)\1{6}/.test(d)) return { value: `+${d}` };
      return { error: 'Check the number. It should start with + and your country code.' };
    }
    if (d.length === 7) return { error: 'Add the area code too.' };
    if (d.length > 10) return { error: 'Add one number, without an extension. If it’s from outside the US or Canada, start with + and the country code.' };
    return { error: 'Check the number. It should be 10 digits, area code first.' };
  }
  const n = d.replace(/^1/, '');
  if (n.length !== 10) return { error: 'Check the number. It should be 10 digits, area code first.' };
  if (TOLL_FREE.test(n)) return { error: 'Add a mobile number. We can’t text a toll-free one.' };
  // US and Canadian numbering: neither the area code nor the next three start with 0 or 1, or are an N11 code
  // like 911. 555 lines aren't given to people.
  const real = /^[2-9](?!11)\d\d[2-9](?!11)(?!55)\d{6}$/.test(n) || /^[2-9](?!11)\d\d5(?!55|11)\d{6}$/.test(n) || /^[2-9](?!11)\d\d[2-46-9]55\d{4}$/.test(n);
  if (!real || /(\d)\1{6}/.test(n) || n === '2345678901') return { error: 'That doesn’t look like a working number. Check it and try again.' };
  return { value: `+1${n}` };
}

/* The misspelled mail domains people type most, and what they meant. */
const TYPOS = {
  'gmail.com': ['gmial.com', 'gmai.com', 'gmal.com', 'gamil.com', 'gnail.com', 'gmaill.com', 'gmail.co', 'gmail.cm', 'gmail.om'],
  'yahoo.com': ['yaho.com', 'yahooo.com', 'yhoo.com', 'yahoo.co', 'yahoo.cm'],
  'hotmail.com': ['hotmial.com', 'hotmai.com', 'hotmal.com', 'hotmail.co', 'hotmail.cm'],
  'outlook.com': ['outlok.com', 'outloo.com', 'outlook.co'],
  'icloud.com': ['iclod.com', 'icoud.com', 'iclould.com', 'icloud.co'],
};
const MEANT = Object.fromEntries(Object.entries(TYPOS).flatMap(([good, typos]) => typos.map((t) => [t, good])));

export function checkEmail(raw) {
  const s = typeof raw === 'string' ? raw.slice(0, 400).replace(INVISIBLE, '').trim().toLowerCase().replace(/[.,]$/, '') : '';
  if (!s) return { error: 'Add your email.' };
  const [, local, domain] = /^([^@]+)@([^@]+)$/.exec(s) || [];
  const fine = local && s.length <= 200 && local.length <= 64
    && /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/.test(local)
    && /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$/.test(domain);
  if (!fine) return { error: 'Check your email. It should look like name@example.com.' };
  const meant = MEANT[domain] || (domain.endsWith('.con') && domain.replace(/con$/, 'com'));
  if (meant) return { error: `Did you mean ${local}@${meant}?` };
  return { value: s };
}

export function checkLength(raw) {
  const n = typeof raw === 'number' ? raw : Number((typeof raw === 'string' && raw.trim()) || NaN);
  return n >= 8 && n <= 120 ? { value: Math.round(n * 10) / 10 } : { error: 'Add the length in feet, from 8 to 120. A guess is fine.' };
}
