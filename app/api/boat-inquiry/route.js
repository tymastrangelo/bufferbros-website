import { ok, bad, jsonRes, sendEmail, escapeHtml, sbInsert, sbUpload, sniffImage, cleanAttribution } from '@/lib/server/util';
import { checkPhone, checkEmail, checkLength } from '@/lib/contact';
import { emailDomainDead } from '@/lib/server/email-domain';
import { readPitch } from '@/lib/server/pitch';
import { BB } from '@/lib/site';

export const dynamic = 'force-dynamic';

const MAX_PHOTOS = 6;
const MAX_BOATS = 4;
const PLACES = ['Dock', 'Lift', 'Trailer', 'Dry storage'];
const MAX_PHOTO_B64 = 6 * 1024 * 1024;   // ~4.5MB per photo after client-side resize
const MAX_TOTAL_B64 = 24 * 1024 * 1024;  // stay well under Resend's 40MB request cap

const line = (v, max) => (typeof v === 'string' ? v.slice(0, 1000).replace(/\s+/g, ' ').trim().slice(0, max) : '');
// A refusal that names the field it belongs to, so the form can show it there.
const fix = (field, error) => jsonRes({ ok: false, field, error }, 400);
// Said out loud, never a pretend success: if we ever get a real owner wrong, they still know how to reach us.
const notAQuote = () => jsonRes({ ok: false, error: `That didn’t send because it read like a sales message. If you have a boat for us to detail, text us at ${BB.phone}.` }, 422);

// POST /api/boat-inquiry — boat quote request with photos, emailed to the owner.
export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return bad('Invalid request body'); }

  const { photos = [], attribution, bb_hp } = body || {};
  const name = line(body?.name, 120);
  const notes = typeof body?.notes === 'string' ? body.notes.trim().slice(0, 1500) : '';

  if (!/\p{L}/u.test(name)) return fix('name', 'Add your name.');
  const { value: phone, error: phoneError } = checkPhone(body?.phone);
  if (phoneError) return fix('phone', phoneError);
  const { value: email, error: emailError } = checkEmail(body?.email);
  if (emailError) return fix('email', emailError);

  if (!Array.isArray(body?.boats) || !body.boats.length || body.boats.length > MAX_BOATS) return bad('Add your boat.');
  const boats = [];
  for (const [i, b] of body.boats.entries()) {
    const makeModel = line(b?.makeModel, 120);
    if (makeModel.length < 2) return fix(`make-${i}`, 'Add the make and model.');
    const { value: length, error: lengthError } = checkLength(b?.length);
    if (lengthError) return fix(`length-${i}`, lengthError);
    boats.push({ makeModel, length, location: PLACES.includes(b?.location) ? b.location : '' });
  }
  if (!Array.isArray(photos) || photos.length > MAX_PHOTOS) return bad(`Attach up to ${MAX_PHOTOS} photos.`);

  // People selling to us fill this form in by hand with a working number and email, so read what they wrote.
  // `bb_hp` is the hidden field no person fills (the bot trap on the other forms).
  const { score, pitch } = readPitch({ name, notes, boats, phone, photos: photos.length });
  if (pitch || bb_hp) {
    console.warn('boat-inquiry refused:', { trap: !!bb_hp, score }); // no names or numbers in the logs
    return notAQuote();
  }
  if (await emailDomainDead(email)) return fix('email', `We couldn’t find ${email.split('@')[1]}. Check the part after the @.`);

  let total = 0;
  const attachments = [];
  for (const p of photos) {
    if (!p || typeof p.data !== 'string' || !/^[A-Za-z0-9+/=]+$/.test(p.data)) return bad('Invalid photo data');
    if (p.data.length > MAX_PHOTO_B64) return bad('One of the photos is too large. Try a smaller one.');
    total += p.data.length;
    if (total > MAX_TOTAL_B64) return bad('Photos are too large altogether. Try fewer photos.');
    const safeName = String(p.name || 'photo.jpg').replace(/[^\w.-]/g, '_').slice(0, 80);
    attachments.push({ filename: safeName, content: p.data });
  }

  // Every quote request is a lead on the dashboard's Marketing page (best effort: the
  // email below is what reaches Tyler, so a failed insert never blocks the inquiry).
  const boatLine = boats.map((b) => [b.makeModel, `${b.length} ft`, b.location].filter(Boolean).join(', ')).join('; ');

  // Save the photos for the lead, best effort (the email carries them either way).
  // If the lead insert below fails, these files are left orphaned in the bucket.
  const leadId = crypto.randomUUID();
  const paths = (await Promise.all(photos.map(async (p, i) => {
    try {
      const bytes = Buffer.from(p.data, 'base64');
      const kind = sniffImage(bytes);
      if (!kind) return null;
      const path = `leads/${leadId}/${i + 1}.${kind.ext}`;
      const res = await sbUpload(path, bytes, kind.type);
      if (res.ok) return path;
      console.error('boat-inquiry photo:', res.status, await res.text());
    } catch (err) {
      console.error('boat-inquiry photo:', err.message);
    }
    return null;
  }))).filter(Boolean);

  try {
    const res = await sbInsert('leads', {
      id: leadId,
      photos: paths,
      kind: 'boat_inquiry',
      name,
      phone,
      email,
      attribution: cleanAttribution(attribution),
      notes: [`Boat: ${boatLine}`.slice(0, 600), notes, photos.length && `${photos.length} photo${photos.length === 1 ? '' : 's'} in the email`]
        .filter(Boolean)
        .join('\n'),
    });
    if (!res.ok) console.error('boat-inquiry lead:', res.status, await res.text());
  } catch (err) {
    console.error('boat-inquiry lead:', err.message);
  }

  const ownerEmail = process.env.OWNER_EMAIL;
  if (!ownerEmail) return bad('We could not send your inquiry. Please call (239) 293-8511.', 500);

  const boatHtml = boats.map((b, i) => `
    <p><strong>Boat ${i + 1}:</strong> ${escapeHtml(b.makeModel)}<br>
       <strong>Length:</strong> ${b.length} ft<br>
       <strong>Where it sits:</strong> ${escapeHtml(b.location) || '-'}</p>`).join('');

  const ownerHtml = `
    <h2>New boat quote request</h2>
    <p><strong>Name:</strong> ${escapeHtml(name)}<br>
       <strong>Phone:</strong> ${escapeHtml(phone)}<br>
       <strong>Email:</strong> ${escapeHtml(email)}</p>
    ${boatHtml}
    <p><strong>What they need / condition notes:</strong><br>${escapeHtml(notes) || '-'}</p>
    <p>${attachments.length} photo${attachments.length === 1 ? '' : 's'} attached.</p>`;

  const res = await sendEmail({
    to: ownerEmail,
    subject: `Boat quote: ${name}${boats.length > 1 ? ` (${boats.length} boats)` : ''}`,
    html: ownerHtml,
    replyTo: email,
    attachments,
  });

  if (!res.sent) {
    console.error('boat-inquiry email failed:', res);
    return bad('We could not send your inquiry. Please call or text (239) 293-8511.', 500);
  }
  return ok();
}
