# Buffer Bros website (bufferbros.org)

Mobile car and boat detailing in Marco Island and Naples, FL. Owners: Tyler (boss) and Gabe.
Next.js 15 (App Router) + Tailwind v4, deployed to Cloudflare Workers via OpenNext.
Sibling repo `../bufferbros-admin` is the CRM (admin.bufferbros.org, Vercel) and owns the
Supabase database this site reads and writes. Full deploy guide: DEPLOY.md.

## Start here

- **Graph first.** `graphify-out/graph.json` exists (local, gitignored). For "where/what calls"
  questions run `graphify query "<question>"` (or `graphify explain "<Symbol>"`) before reading
  files. A SessionStart hook in `.Codex/settings.json` runs `graphify update . --force` (code
  only, no API key). After a multi-file change, run `graphify update . --force` yourself.
- Dev server: `NODE_ENV=development npx next dev -p 3100` (this machine exports
  `NODE_ENV=production`).
- Verify: `BUILD_DIR=.next-verify NODE_ENV=production npx next build`, then `rm -rf .next-verify`
  (separate dir so the running dev server's `.next` survives).
- **Playwright only for aesthetic changes** (layout, styling, images, motion): screenshot and look
  before calling it done; artifacts go in the admin repo's gitignored `.playwright-mcp/`. Copy,
  logic and data changes get the build check only.

## Shipping

- Pushing `main` auto-deploys (Cloudflare git build: `npx opennextjs-cloudflare build` then
  `deploy`). Manual fallback `npm run deploy`; never a bare `wrangler deploy`.
- Only commit/push when Tyler says to. Commit as him (git is already configured as
  `tyler <mastrangelo.tyler@gmail.com>`), **no Codex co-author or attribution lines**, message
  in his style: short and lowercase, e.g. `overhaul pt 3: new homepage, real pics, animations`.
  Run commit and push as separate commands (the combined command gets blocked).
- Never commit artifacts (screenshots, scratch scripts, photo candidates). `.Codex/`,
  `graphify-out/`, `.playwright-mcp/`, `.next-verify/` are gitignored.

## Map

| Area | Files |
|---|---|
| Homepage | `app/page.js` (approved Dec 2026): hero (`components/home/Hero.jsx`: headline, rating, vehicle picker → live open times, photo rotation), statement, the detail, before/after, how a visit goes, reviews, gallery, plans + area, FAQ (+ FAQ JSON-LD), closing |
| The Detail / pricing | `app/packages/page.js` → `components/PackagesClient.jsx` (size tabs, fixed card with photo beside info, extras, plans) |
| Booking | `app/booking` → `components/BookingClient.jsx` (3 steps) → `app/api/book/route.js` → Supabase `book_appointment` RPC; stamps attribution, applies `WELCOME5`, emails owner via Resend |
| Open times | `app/api/availability/route.js` (same engine as booking) |
| Email offer | `components/OfferPopup.jsx` + `lib/offer.js` → `app/api/subscribe/route.js` → `email_signups` table, emails the code |
| Ad attribution | `components/Attribution.jsx` + `lib/track.js` (utm/gclid/fbclid, first + last touch) |
| Boats | `app/boats/page.js` + `components/BoatInquiry.jsx` → `app/api/boat-inquiry` |
| Other pages | `app/about`, `app/portfolio`, `app/connect` (Instagram link page, chromeless, still navy), `app/terms`, `app/privacy`, `app/thank-you` |
| Shared | `lib/site.js` (`BB`: phone, links, area, hours), `lib/catalog.js` (live catalog + fallback), `components/Icons.jsx` (Phosphor only), `Nav`, `Footer`, `ActionBar` (phone Book/Text bar), `Wheel` (loader); design system building blocks in `components/ui/` and `lib/photos.js` (see `docs/design-system.md`) |

Env var names (values live in Cloudflare and `.env.local`, never print them): `SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `FROM_EMAIL`, `OWNER_EMAIL`,
`NEXT_PUBLIC_GADS_BOOKING_LABEL`, `NEXT_PUBLIC_GADS_CALL_LABEL` (the two Ads labels aren't set
yet; conversions don't fire until they are).

## Design (Tyler-approved direction, Oct 2026)

- **Palette and type.** Salt page, sea-glass (`section-mist`) and deep-water (`section-gulf`) bands; tokens
  live in `app/globals.css`, the full guide is `docs/design-system.md`.
- **Rejected, don't bring back:** navy hero, blue-tinted backgrounds, bright blue bands, top promo
  banner, stickers, corny copy ("This is a regular Tuesday"), template/AI-looking layouts.
- **Real photos only.** Site photos are our own job stills in `public/work/` (see `lib/photos.js`);
  `public/images/` holds only the logo and icons.
- **Motion** (CSS + `motion`, see `docs/design-system.md`): `.page-enter` / `.rise` (via `--i`) for
  simple entrances; no loops or pulses, ease-out, no bounce; reduced motion shows everything instantly.
- Homepage slider: starts dirty and wipes left to right to clean.

## Copy and facts

- **Anything a customer reads goes through the humanizer skill** (Tyler, 2026-12-31: "any time anything else is generated there ...
  it uses this skill to write it"): pages, emails, texts, captions, ads. Load the `humanizer` skill
  (github.com/blader/humanizer) and edit with it before the copy ships. Never let it add a fact, change a price, date or
  offer, or touch a customer's review. If the skill isn't installed: contractions, plain words, say it once, and cut any line
  another detailer could use word for word.
- No em dashes in user-facing text (periods, commas, or `·` in short labels). Plain, human
  sentences; no slogan triads, no "premium". Tagline to keep: "One detail. Done right."
- **5% off appears only in the email popup** (`WELCOME5`); no banners, stickers or booking nudges.
- **Water and power:** we use the customer's outdoor spigot and outlet when they have them, can
  bring our own power, and bring water only with advance notice (booking checkbox).
- **Customers don't need to be home:** we plan access and payment ahead (booking checkbox). Both
  checkboxes prepend a line to the booking notes, which reach the appointment and owner email.
- Service area: Marco Island and Naples (the neighborhood chips on the homepage are unconfirmed
  with Tyler).

## Pricing rules

- Live prices come from Supabase (edited at admin.bufferbros.org); `lib/catalog.js` is the
  fallback snapshot, keep it roughly in sync.
- Never show maintenance plan per-visit prices on the site. A plan books a first detail at the
  plan discount; recurring rate is agreed in person.
- Boats: per-foot starting rates come live from Supabase (service `boat-detail`), shown as a guide
  only. Every boat is still quoted personally via the inquiry form on /boats (emails Tyler with
  photos). Maintenance wash rate is an estimate, keep the asterisk.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
