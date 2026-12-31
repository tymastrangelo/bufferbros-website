# Buffer Bros website (bufferbros.org)

Mobile car and boat detailing in Marco Island and Naples, FL. Owners: Tyler (boss) and Gabe.
Next.js 16 (App Router) + Tailwind v4, deployed to Cloudflare Workers via OpenNext.
Sibling repo `../bufferbros-admin` is the CRM (admin.bufferbros.org, Vercel) and owns the
Supabase database this site reads and writes. Full deploy guide: DEPLOY.md.

## Start here

- **Graph first.** `graphify-out/graph.json` exists (local, gitignored). For "where/what calls"
  questions run `graphify query "<question>"` (or `graphify explain "<Symbol>"`) before reading
  files. A SessionStart hook in `.claude/settings.json` runs `graphify update . --force` (code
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
- **A push is not a deploy.** This site is on Cloudflare (the admin is on Vercel). After pushing,
  confirm the `Workers Builds` check passed
  (`curl https://api.github.com/repos/tymastrangelo/bufferbros-website/commits/<sha>/check-runs`)
  AND curl bufferbros.org for the changed text before telling Tyler it is live. The build failed
  silently from late Oct to Dec 1, 2026 because OpenNext refuses Next.js majors past their support
  date; keep Next and `@opennextjs/cloudflare` current, and reproduce failures with
  `npx opennextjs-cloudflare build` in a scratch clone.
- Only commit/push when Tyler says to. Commit as him (git is already configured as
  `tyler <mastrangelo.tyler@gmail.com>`), **no Claude co-author or attribution lines**, message
  in his style: short and lowercase, e.g. `overhaul pt 3: new homepage, real pics, animations`.
  Run commit and push as separate commands (the combined command gets blocked).
- Never commit artifacts (screenshots, scratch scripts, photo candidates). `.claude/`,
  `graphify-out/`, `.playwright-mcp/`, `.next-verify/` are gitignored.

## Map

| Area | Files |
|---|---|
| Homepage | `app/page.js` (approved Dec 2026): hero (`components/home/Hero.jsx`: headline, rating, vehicle picker → live open times, photo rotation), statement, the detail, before/after, how a visit goes, reviews, gallery, plans + area, FAQ (+ FAQ JSON-LD), closing |
| The Detail / pricing | `app/packages/page.js` → `components/PackagesClient.jsx` (size tabs, fixed card with photo beside info, extras, plans) |
| Booking | `app/booking` → `components/BookingClient.jsx` (3 steps) → `app/api/book/route.js` → Supabase `book_appointment` RPC; stamps attribution, applies `WELCOME5`, emails owner via Resend |
| Open times | `app/api/availability/route.js` (same engine as booking) |
| Weather | `lib/weather.js` (what counts as bad, words, town from an address; `node lib/weather.check.mjs`) → `app/api/weather/route.js`, the National Weather Service's free hourly forecast, about 6 days ahead. The booking page shows the day's forecast when it isn't sunny and clear; the dashboard's booking sheet reads the same route (CORS) for the job's own hours. No answer or too far ahead = nothing shows, booking never waits |
| Email offer | `components/OfferPopup.jsx` + `lib/offer.js` → `app/api/subscribe/route.js` → `email_signups` table, emails the code (or the live offer) |
| Ad attribution | `components/Attribution.jsx` + `lib/track.js` (utm/gclid/fbclid, first + last touch) |
| Boats | `app/boats/page.js` + `components/BoatInquiry.jsx` → `app/api/boat-inquiry` |
| Area pages | `app/marco-island`, `app/naples` → `components/AreaPage.jsx` (copy approved 2026-12-20, FAQ JSON-LD, live prices and reviews) |
| Other pages | `app/about`, `app/portfolio`, `app/connect` (Instagram link page, chromeless, black with the full-colour logo), `app/terms`, `app/privacy`, `app/thank-you` |
| Shared | `lib/site.js` (`BB`: phone, links, area, hours), `lib/catalog.js` (live catalog + fallback), `components/Icons.jsx` (Phosphor only), `Nav`, `Footer`, `ActionBar` (phone Book/Text bar), `Wheel` (loader); design system building blocks in `components/ui/` and `lib/photos.js` (see `docs/design-system.md`) |

Env var names (values live in Cloudflare and `.env.local`, never print them): `SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `FROM_EMAIL`, `OWNER_EMAIL`,
`NEXT_PUBLIC_GADS_BOOKING_LABEL`, `NEXT_PUBLIC_GADS_CALL_LABEL` (the two Ads labels are set
as Cloudflare secrets and in `.env.local`; `lib/track.js` keeps the same values as fallbacks. They are inlined at build
time, so they must be in `.env.local` when `npm run deploy` builds).

## Overhaul in progress (started Dec 2026) — read this before any design work

Tyler called the October site "very bland", templated, flat copy, no people, not enough real work,
and wants no sign of it being AI-made. Every page now follows the new design; new work follows
this section and `docs/design-system.md`.

- **Job of the site:** book online right there. Text/call stays available but secondary.
- **Direction:** dark and cinematic, built around the logo (Tyler, 2026-12-17: rebuild around the
  logo colours (black, off-white, blue #0076b8)): a black page, off-white type, big real photography
  as the light, the logo blue used as sparingly as the logo uses it. That is the feel of the site,
  not a filter on customers: "we detail whatever you drive".
- **Nothing is sacred** except the logo, the facts and the live prices.
- **Process:** the homepage (`app/page.js`) is approved and is the reference; the other pages now
  follow the same language. **Read `docs/design-system.md` first**: tokens, type, photos, motion,
  components and copy rules. Styles live in `app/globals.css`. Show him screenshots before building
  further, and ask him before deciding anything (offers, copy claims, what goes live).
- **Compose, don't hand-write.** `docs/ui-stack.md` lists the installed packages (motion, radix-ui,
  react-compare-slider, yet-another-react-lightbox, react-fast-marquee) with usage. The shadcn CLI
  produced broken output on this JS + Tailwind v4 repo; don't retry it blindly. Plain `<img>` with
  `sizes`, not `next/image` (not set up on Cloudflare).
- **Photos:** prepared job photos live in `public/work/` with `manifest.json` (car, kind,
  before/after `pair`, `heroGrade`, alt). Rules from Tyler: client cars only (the silver GMC is
  Gabe's truck, leave it out); mix everyday cars in with the sports and luxury ones everywhere,
  never rank the exotics first; real photos only, no AI or simulated images; blur every readable
  license plate and house number before publishing. Originals: `~/Downloads/bufferbros-cars`.
  Still to come from Tyler: wide whole-car exteriors, boats, and photos of him and Gabe.
- **Copy (Tyler, 2026-12-01: "dont wanna see no bs").** Never write text that tells people how to
  use the page ("Tap one to see it larger", "Drag to compare", "takes about a minute"); if a control
  needs a caption, fix the control. No filler, teases or sentences about the page itself: every
  line states a fact about the service, the price, the place or the result. Study verbatim copy
  from real, well-made sites before writing, and show Tyler the copy line by line before it ships.
- **Real data only:** rating and count from `getCatalog().google` (never type a rating), reviews
  from `lib/reviews.js` (`getReviews()`, the `google_reviews` table), next open times from
  `/api/openings`. Both are kept current by the admin repo's nightly Google sync.

## Design rules in short (the full guide is `docs/design-system.md`)

- **Palette and type.** Black page, near-black raised bands (`section-raised`), at most two
  off-white bands a page (`section-paper`), off-white text, the logo blue only for rules, selected
  states, focus, checks, link underlines and the one primary button; Ibarra Real Nova (roman +
  italic) and Hanken Grotesk. Tokens live in `app/globals.css`, the full guide is
  `docs/design-system.md`.
- **Rejected, don't bring back:** the salt / sea-glass / deep-water teal and bronze palette
  (Tyler, 2026-12-17: rebuild around the logo colours (black, off-white, blue #0076b8)), navy hero,
  blue-tinted backgrounds or near-blacks, bright blue bands, gold, beige or mint accents, colour
  gradients, glows, glass, top promo banner, stickers, corny copy ("This is a regular Tuesday"),
  template/AI-looking layouts.
- **Real photos only.** Site photos are our own job stills in `public/work/` (see `lib/photos.js`);
  `public/images/` holds only the logo and icons.
- **Motion** (CSS + `motion`, see `docs/design-system.md`): `.page-enter` / `.rise` for
  simple entrances; no loops or pulses (one exception: `.btn-shine` on the client card's Wallet button), ease-out, no bounce; reduced motion shows everything instantly.
- Homepage slider: starts dirty and wipes left to right to clean.

## Seasonal offer layer (Dec 2026)

- **Offers are made and edited in the admin dashboard (Marketing → Offers, table `offers`).
  Nothing about an offer is hard-coded here.** `getCatalog()` reads SQL `live_offer()` and fills
  it with `fillOffer()` in `lib/offer.js` (`{pct}`, `{ends}`); pages get the plain object as
  `S.offer` (null when none runs). Every page renders per request (`dynamic` in `app/layout.js`),
  so a dashboard change shows on the next page load.
- What each field drives: the strip above the nav (`SeasonStrip`: headline + strip sentence on
  computers, short line on phones, links to `link_href`; its snowflake follows `snow`), the
  plans line on `/` and `/packages` (`plans_note`, via `components/OfferNote.jsx`), the popup
  (`popup_on`: headline, text, button to `link_href`; shown once per offer id), the hero snowfall
  (`snow`, `components/Snowfall.jsx`, the `react-snowfall` package), and `pauses_welcome` (the
  `WELCOME5` popup and code are off while it runs, so they never stack).
- While an offer runs, its `plan_discount_pct` (else the base setting) is
  `S.plan.firstVisitDiscountPct`: the one number every page shows and /booking charges.
  `/api/subscribe` reads the offer fresh and emails it from its own fields.
- Every component re-checks the end date (`offerOn()`, New York time, inclusive) in the browser.
- Trying an offer locally without touching the data: start a dev server with
  `OFFER_OVERRIDE='none'` or `OFFER_OVERRIDE='<one live_offer() row as JSON>'` (ignored in
  production builds). The rules have a check: `node lib/offer.check.mjs`.
- These are deliberate, season-only exceptions Tyler approved on 2026-12-01 to the "no top promo
  banner" and "no loops" rules below. Outside a season those rules stand.
- Tyler's rule: if a package does it, install it rather than hand-writing it.

## Booking math and loyalty pages

- **`/api/book` recomputes price, add-ons and duration on the server** from the live catalog with
  `lib/quote.js`; numbers sent by the browser are ignored. `BookingClient` uses the same function,
  so change pricing math there only. `node lib/quote.check.mjs` covers it.
- **`/card/[token]` and `/r/[code]`** are noindex pages that read the `loyalty_card` and
  `referral_landing` RPCs with the service role (`lib/loyalty.js`). They render nothing (404 for a
  card, redirect home for a referral link) when loyalty is off or the token is unknown. The card
  token is redacted from analytics and attribution (`lib/track.js`, `app/layout.js`). `LOYALTY_OVERRIDE`
  is a dev-only fixture env (ignored in production builds). `ActionBar` is hidden on both pages.
- **WELCOME5 rules (Tyler, 2026-12-19):** a referred friend gets the $20 referral credit instead of
  the 5%, never both: while `settings.loyalty_on` is true (`S.loyaltyOn`), a booking whose attribution
  carries a referral code (`last.ref`, else `first.ref`, as the DB trigger reads it) gets no WELCOME5
  and sees no welcome popup (`welcomeFor()` in `lib/offer.js`; `/api/book` is the authority). The
  claim is tried for the booking email only.

- **Referral on the booking page (2026-12-21):** the page asks `/api/referral?code=` (RPC `referral_check`, admin
  migration 0072) and shows the $20 as its own line and in the total; `/api/book` asks again with the contact
  (own code, existing client or second try = no credit), quotes it in the emails and the staff note. The saved
  `price` stays the full one: the database takes the credit off at completion. `referralOff()` in `lib/offer.js`
  is the one rule for both. **Team cards** (admin migration 0073, table
  `team_cards`; `owner: true` in the RPC answers) are Tyler's and the crew's: same credit for the friend, none for
  the holder, a pass that is only the offer and the QR, and `/r/CODE` redirects to `/o/CODE` (below), or to
  `/booking?ref=CODE` while walk-up cards are switched off.
  Tyler makes them in the dashboard on Team. Saving `attribution` with a code that is good for the booking makes the
  database link it to a client (0074: an exact match, else a new one), so the credit needs no step from Tyler.

## Walk-up cards (admin migration 0081, 2026-12-24)

- Someone likes the work but isn't ready to book: a worker shows their team card (Wallet, or dashboard `/walkup`: the same `/r/CODE`),
  which opens `/o/<team code>` with a Book now button (the plain $20 referral) for whoever is ready; a first
  name makes a card at `/offer/<code>` and in Apple Wallet: money off a first full detail with a last day. Amount, days, the switch
  and the reminders are in the dashboard (Marketing, Walk-ups); nothing is hard-coded here. `lib/walkup-db.js` reads it all.
- Clients' referral links do the same since 2026-12-25 (admin migration 0083): `/r/CODE` goes to `/o/CODE`, the page says who sent them, and the
  client still gets their referral credit when the friend's detail is done. With the switch off, `/r/CODE` shows its own page again. Your own
  card, or one from your own address, gives nothing (`reason: own`).
- `/booking?offer=CODE` (or the code this browser saved in `bb_walkup`) shows it where the referral credit would be; `/api/book`
  asks `walkup_check` again with the contact and ties it with `walkup_book`. It replaces the $20 and never stacks. Whoever showed
  the card is the booking's referral code. Any "no" falls back to the ordinary referral rules.
- The pass (`buildWalkupPass`) is a storeCard so it can turn into the loyalty card after the detail: same serial, `buildPass(card,
  token, serial)`. `/api/wallet/pass/[token]` hands out that serial too, so nobody ends up with two cards. The `news` field on the
  back is the only one that notifies; only the database changes it: `walkup_remind()` (a week and 2 days before the last day) and
  `walkup_rain_remind()` (0082, the morning after rain, once a card; `/api/walkup/rain` and `lib/rain.js` read the weather service).
- Its look is the member card's, on purpose (Tyler, 2026-12-24: "build off the member card style"): same black, photo strip, logo and
  system type, with the money off as the primary field. He turned down a blue card with a drawn banner and a type-only one.
  No QR on it, at his word: it only opened the holder's own offer. "Tap ••• up top" points to the link on the back; the QR
  arrives when the pass turns into the member card.

## Apple Wallet pass (live since 2026-12-20)

- **What:** "Add to Apple Wallet" on `/card/[token]` → `app/api/wallet/pass/[token]` hands out a signed
  `.pkpass` (`lib/wallet.js`: `buildPass`, signed by the `passkit-generator` package). Apple's PassKit
  web service lives under `app/api/wallet/v1/` and `app/api/wallet/notify` pushes updates
  (`lib/wallet-push.js`); tables are admin migration 0058 (`wallet_passes`, `wallet_registrations`,
  read and written through `lib/wallet-db.js`). Check: `node lib/wallet.check.mjs`.
- **Design:** photo strip from the Aston hero (`public/work/aston-exterior-02-hero.jpg`), graded and faded
  by `scripts/wallet-images.mjs`; credit is the primary field, the offer (next or first detail) is the
  header, the name is on the back, the QR is the referral link `/r/CODE` for a friend to scan (the card link is on the back), background `rgb(11, 11, 11)`. To change the design, edit
  `buildPass` or rerun `node scripts/wallet-images.mjs`, then deploy (the deploy pushes every pass).
- **A client's own car:** a loyalty pass gets the client's own car in place of the Aston when the dashboard has set
  one (admin migration 0084, client page > Loyalty > Car on it). `cardStrip` in `lib/wallet-db.js` reads the finished strip
  from the private `job-photos` bucket; the grade is the same as here (admin `src/lib/card-strip.ts`), so change both
  together. Those pictures never go in this public repo.
- **What it tracks (2026-12-29, admin migration 0097):** Details is every finished job (`details.done`: plan visits, washes and
  old jobs logged at $0 too); the reward rules still use `details.count` (one-time details from $150). Booked for is
  `next_booking` (day and time of the next scheduled job, inspections left out). Both reach the phone through `wallet_sync()`.
  Booking or moving a job shows one Wallet notice from the `visit` back field ("Your next detail is ..."). Finishing or cancelling is quiet.
- **Gate:** `walletConfigured()` needs every `WALLET_*` var below except the passphrase; otherwise the
  button does not render and every wallet route answers 503. Push needs the `APNS_*` vars too.
- **Env (Cloudflare secrets):** the six `WALLET_*` secrets are set: `WALLET_PASS_TYPE_ID`,
  `WALLET_TEAM_ID`, `WALLET_SIGNER_CERT_PEM`, `WALLET_SIGNER_KEY_PEM`, `WALLET_WWDR_PEM`,
  `WALLET_AUTH_SECRET` (long random string; never rotate it, it derives every pass serial), plus
  `WALLET_SIGNER_KEY_PASSPHRASE` only if the key is encrypted. Push also needs `APNS_KEY_ID`,
  `APNS_TEAM_ID`, `APNS_AUTH_KEY_PEM` (the .p8 key, its key id and the team id). PEMs can be pasted
  with real newlines or `\n`. Key material lives in `~/.bufferbros-wallet/` on Tyler's Mac, outside git.
- **Serial and token:** the serial and the web-service token are HMACs of the card token; the card
  token appears only in the "Your card" link on the back and is never logged or put in a REST URL.
- **Update loop (DB-driven):** admin migration 0059 `wallet_sync()` keeps a snapshot hash per pass;
  triggers on `ledger_entries`, `appointments`, `plans`, `customers` and `settings`, plus a daily
  pg_cron sweep at 13:10 UTC (9 AM Eastern, 8 in winter) for date-driven changes, bump `wallet_passes.updated_at` when the card
  changed and pg_net POSTs `{serial}` to `/api/wallet/notify` with the Vault secret
  `wallet_auth_secret`. No Supabase dashboard webhook is needed.
- **Notify body:** `{ serial }` or `{ customer_id }` for one pass (the DB's normal call), `{ all: true }`
  for every pass, `{ bump: true }` to bump every `updated_at` first. A 410 from APNs drops that
  device's registration.
- **Deploys:** `npm run deploy` ends with `scripts/wallet-push-all.mjs`, which bumps and pushes every
  pass so design changes reach phones. It reads `WALLET_AUTH_SECRET` or `~/.bufferbros-wallet/auth.secret`
  and never fails the deploy.
- **Proven on a real iPhone (2026-12-20):** token-based APNs (the .p8 key, key id 964H5FUV3N, team scoped) pushes
  pass updates fine; a ledger change on Tyler's card reached his phone in about 4 seconds via wallet_sync, pg_net and
  /api/wallet/notify. The .p8 lives in `~/.bufferbros-wallet/`.

## Copy and facts

- **Anything a customer reads goes through the humanizer skill** (Tyler, 2026-12-31: "any time anything else is generated there ...
  it uses this skill to write it"): pages, emails, texts, captions, ads. Load the `humanizer` skill
  (github.com/blader/humanizer) and edit with it before the copy ships. Never let it add a fact, change a price, date or
  offer, or touch a customer's review. If the skill isn't installed: contractions, plain words, say it once, and cut any line
  another detailer could use word for word.
- No em dashes in user-facing text (periods, commas, or `·` in short labels). Plain, human
  sentences; no slogan triads, no "premium". Tagline to keep: "One detail. Done right."
- **Booking bot trap and add-ons:** the form has a hidden `bb_hp` field; a filled trap returns a fake
  success with `id: null`, books nothing, and logs `book: honeypot` to Workers logs. The client also
  waits out the first 3 seconds after mount before it will submit. The golf cart add-ons (`golf-cart*`
  ids) are either/or in the booking form.
- **5% off appears only in the email popup** (`WELCOME5`); no banners, stickers or booking nudges.
- **Water and power (Tyler, 2026-12-02: "we never bring our own water, only power"):** an outdoor
  spigot at the address is REQUIRED. We use an outlet when there is one and bring our own power
  when there is not. Never say or imply we can bring water. No spigot = text us before booking.
- **Customers don't need to be home:** we plan access and payment ahead (booking checkbox, which
  prepends a line to the booking notes that reach the appointment and owner email). The old
  "no water" checkbox is gone: water is required.
- **Service area (Tyler, 2026-12-20):** Marco Island, Isles of Capri, Goodland, and the south end of
  Naples only as far north as Fiddler's Creek (ZIPs 34145, 34140, 34114). Lely and East Naples are
  north of that: never name them as covered. The stop line reads "We stop at Fiddler's Creek. We don't
  cover Lely, East Naples or north Naples." Site-wide short form: "Marco Island and south Naples" (`BB.area`).
  The area pages `/marco-island` and `/naples` (`components/AreaPage.jsx`, in the sitemap, linked from
  the footer) carry this copy; the neighborhood chips on the homepage are unconfirmed with Tyler.
- **Terms:** booking is the agreement ("By booking you agree to our terms." under Confirm, no checkbox);
  the client still sends `agreedTerms: true`, which `/api/book` requires.

## Pricing rules

- Live prices come from Supabase (edited at admin.bufferbros.org); `lib/catalog.js` is the
  fallback snapshot, keep it roughly in sync.
- Never show maintenance plan per-visit prices on the site. A plan books a first detail at the
  plan discount; recurring rate is agreed in person.
- Boats: per-foot starting rates come live from Supabase (service `boat-detail`), shown as a guide
  only. Every boat is still quoted personally via the inquiry form on /boats (emails Tyler with
  photos). Maintenance wash rate is an estimate, keep the asterisk.
