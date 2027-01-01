'use client';

import { useState } from 'react';
import { BB } from '@/lib/site';
import { getAttribution } from '@/lib/track';
import { checkPhone, checkEmail, checkLength, phoneChars, PHONE_LETTERS } from '@/lib/contact';
import { IconCamera, IconCheck, IconPlus, IconWarning, IconX } from '@/components/Icons';

const MAX_PHOTOS = 6;

/* Resize a photo to ~1600px JPEG so uploads stay small; falls back to the
   original file if the browser can't decode it (e.g. HEIC outside Safari). */
async function toBase64(file) {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    return { name: file.name.replace(/\.\w+$/, '') + '.jpg', data: dataUrl.split(',')[1], preview: dataUrl };
  } catch {
    if (file.size > 4 * 1024 * 1024) throw new Error(`${file.name} is too large`);
    const data = await new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result.split(',')[1]);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
    return { name: file.name, data, preview: null };
  }
}

const EMPTY_BOAT = { makeModel: '', length: '', location: '' };
const MAX_BOATS = 4;
const DIDNT_SEND = `That didn’t send. Try again, or text us at ${BB.phone}.`;

/* What's wrong with a control, or '' when it's fine. Phone, email and length use the same checks as the server. */
function problem(el) {
  const v = el.value.trim();
  if (el.id === 'b-name') return /\p{L}/u.test(v) ? '' : 'Add your name.';
  if (el.id === 'b-phone') return checkPhone(v).error || '';
  if (el.id === 'b-email') return checkEmail(v).error || '';
  if (el.id.startsWith('b-make-')) return v.length > 1 ? '' : 'Add the make and model.';
  if (el.id.startsWith('b-length-')) return checkLength(v).error || '';
  return '';
}

/* Take letters out of the phone field as they land, keeping the cursor where it was. True if any came out. */
function dropLetters(el) {
  const kept = phoneChars(el.value);
  if (kept === el.value) return false;
  const at = phoneChars(el.value.slice(0, el.selectionStart ?? el.value.length)).length;
  const typed = /\p{L}/u.test(el.value);
  el.value = kept;
  el.setSelectionRange(at, at);
  return typed;
}

function Err({ id, errors }) {
  if (!errors[id]) return null;
  return (
    <p id={`${id}-err`} className="form-error mt-2 flex items-start gap-2">
      <IconWarning size={18} weight="bold" aria-hidden className="mt-0.5 shrink-0" />{errors[id]}
    </p>
  );
}

export default function BoatInquiry() {
  const [photos, setPhotos] = useState([]);
  const [boats, setBoats] = useState([{ ...EMPTY_BOAT }]);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const bad = (id) => (errors[id] ? { 'aria-invalid': true, 'aria-describedby': `${id}-err` } : {});

  const mark = (id, msg) => setErrors(({ [id]: old, ...rest }) => (msg ? { ...rest, [id]: msg } : rest));

  // While typing: letters never stay in the phone field, and a message goes away once its field is right.
  function onInput({ target: el }) {
    if (el.id === 'b-phone' && dropLetters(el)) return mark(el.id, problem(el) && PHONE_LETTERS);
    if (errors[el.id] && (!problem(el) || errors[el.id] === PHONE_LETTERS)) mark(el.id, '');
  }
  // On leaving a field: say what's wrong with what they typed. An empty field waits for Send.
  function onBlur({ target: el }) {
    if (!el.id || !(el.value?.trim() || el.validity?.badInput)) return;
    const msg = problem(el);
    if (msg || errors[el.id] === PHONE_LETTERS) mark(el.id, msg); // the server's "couldn't find that domain" stays until it's edited
  }

  const setBoat = (i, key, value) =>
    setBoats((bs) => bs.map((b, j) => (j === i ? { ...b, [key]: value } : b)));

  async function addPhotos(e) {
    setError('');
    const files = [...e.target.files].slice(0, MAX_PHOTOS - photos.length);
    e.target.value = '';
    try {
      const added = await Promise.all(files.map(toBase64));
      setPhotos((p) => [...p, ...added].slice(0, MAX_PHOTOS));
    } catch (err) {
      setError(String(err.message || err));
    }
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    const form = e.target;
    const failing = [...form.elements].filter((el) => el.id && problem(el));
    setErrors(Object.fromEntries(failing.map((el) => [el.id, problem(el)])));
    if (failing.length) { failing[0].focus(); return; }
    setStatus('sending');
    const f = new FormData(form);
    try {
      const res = await fetch('/api/boat-inquiry', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: f.get('name'), phone: f.get('phone'), email: f.get('email'),
          boats: boats.map((_, i) => ({ makeModel: form.elements[`b-make-${i}`].value, length: form.elements[`b-length-${i}`].value, location: form.elements[`b-loc-${i}`].value })),
          notes: f.get('notes'), bb_hp: f.get('bb_hp'),
          photos: photos.map(({ name, data }) => ({ name, data })),
          attribution: getAttribution(),
        }),
      });
      const out = await res.json().catch(() => ({}));
      const field = out.field && form.elements.namedItem(`b-${out.field}`);
      if (field) {
        setStatus('idle');
        mark(field.id, out.error);
        field.focus();
        return;
      }
      if (!out.ok) throw new Error(out.error || DIDNT_SEND);
      setStatus('sent');
    } catch (err) {
      setStatus('error');
      setError(err instanceof TypeError ? DIDNT_SEND : err.message); // a dropped connection is a TypeError with the browser's own words
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="py-8">
        <IconCheck size={32} weight="bold" aria-hidden style={{ color: 'var(--accent-lt)' }} />
        <h2 className="h3 mt-4">Request sent.</h2>
        <p className="mt-3" style={{ color: 'var(--fg-2)' }}>We&rsquo;ll look it over and text you a quote.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5 text-left"
          onInput={onInput} onBlur={onBlur}>
      <input type="text" name="bb_hp" className="boat-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" data-1p-ignore data-lpignore="true" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label" htmlFor="b-name">Name</label>
          <input id="b-name" name="name" className="field" required maxLength={120} autoComplete="name" {...bad('b-name')} />
          <Err id="b-name" errors={errors} />
        </div>
        <div>
          <label className="label" htmlFor="b-phone">Phone</label>
          <input id="b-phone" name="phone" type="tel" inputMode="tel" className="field" required autoComplete="tel" {...bad('b-phone')} />
          <Err id="b-phone" errors={errors} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="b-email">Email</label>
          <input id="b-email" name="email" type="email" inputMode="email" className="field" required maxLength={200} autoComplete="email" autoCapitalize="off" spellCheck={false} {...bad('b-email')} />
          <Err id="b-email" errors={errors} />
        </div>
      </div>

      {boats.map((b, i) => (
        <fieldset key={i} className="boat-box space-y-4">
          <legend className="label">
            {boats.length > 1 ? `Boat ${i + 1}` : 'Your boat'}
            {boats.length > 1 && (
              <button type="button" onClick={() => { setBoats((bs) => bs.filter((_, j) => j !== i)); setErrors((er) => Object.fromEntries(Object.entries(er).filter(([k]) => !/^b-(length|make)-/.test(k)))); }}
                      className="boat-remove">
                Remove
              </button>
            )}
          </legend>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="label" htmlFor={`b-make-${i}`}>Make and model</label>
              <input id={`b-make-${i}`} className="field" required maxLength={120}
                     value={b.makeModel} onChange={(e) => setBoat(i, 'makeModel', e.target.value)} {...bad(`b-make-${i}`)} />
              <Err id={`b-make-${i}`} errors={errors} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor={`b-length-${i}`}>Length (ft)</label>
                <input id={`b-length-${i}`} type="number" inputMode="decimal" min="8" max="120" step="any" className="field" required
                       value={b.length} onChange={(e) => setBoat(i, 'length', e.target.value)} {...bad(`b-length-${i}`)} />
                <Err id={`b-length-${i}`} errors={errors} />
              </div>
              <div>
                <label className="label" htmlFor={`b-loc-${i}`}>Where it sits</label>
                <select id={`b-loc-${i}`} className="field" value={b.location}
                        onChange={(e) => setBoat(i, 'location', e.target.value)}>
                  <option value="">Select</option>
                  <option>Dock</option>
                  <option>Lift</option>
                  <option>Trailer</option>
                  <option>Dry storage</option>
                </select>
              </div>
            </div>
          </div>
        </fieldset>
      ))}
      {boats.length < MAX_BOATS && (
        <button type="button" onClick={() => setBoats((bs) => [...bs, { ...EMPTY_BOAT }])}
                className="btn btn-outline">
          <IconPlus size={16} weight="bold" aria-hidden />Add another boat
        </button>
      )}
      <div>
        <label className="label" htmlFor="b-notes">What it needs</label>
        <textarea id="b-notes" name="notes" className="field" rows={3} maxLength={1500}
          placeholder="Oxidation, water spots, mildew, interior condition" />
      </div>

      <div role="group" aria-labelledby="b-photos-label">
        <span className="label" id="b-photos-label">Photos of the boat (up to {MAX_PHOTOS})</span>
        <div className="flex flex-wrap gap-3 mt-1">
          {photos.map((p, i) => (
            <div key={i} className="shot">
              {p.preview
                ? <img src={p.preview} alt="" />
                : <span className="shot-name">{p.name}</span>}
              <button type="button" onClick={() => setPhotos((ps) => ps.filter((_, j) => j !== i))}
                aria-label={`Remove photo ${i + 1}`}>
                <IconX size={16} weight="bold" aria-hidden />
              </button>
            </div>
          ))}
          {photos.length < MAX_PHOTOS && (
            <label className="shot-add">
              <IconCamera size={26} aria-hidden />
              <span className="sr-only">Add photos</span>
              <input type="file" accept="image/*" multiple className="sr-only" onChange={addPhotos} />
            </label>
          )}
        </div>
      </div>

      {error && <p role="alert" className="form-error">{error}</p>}

      <button type="submit" className="btn btn-primary btn-block" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Send quote request'}
      </button>
      <p className="text-center small" style={{ color: 'var(--fg-2)' }}>
        Prefer to text photos? <a href={BB.smsHref} className="link num inline-flex min-h-11 items-center">{BB.phone}</a>
      </p>
    </form>
  );
}
