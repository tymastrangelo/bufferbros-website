# Buffer Bros design system (Dec 2026)

The homepage (`app/page.js`) is the approved reference. Every page follows it. Styles live in
`app/globals.css`, shared pieces in `components/ui/`, homepage-only pieces in `components/home/`,
photo data in `lib/photos.js` + `public/work/manifest.json`. Installed packages and their gotchas:
`docs/ui-stack.md`.

The feel: calm coastal luxury. A quiet salt-white page, big real job photos in square frames, a
serif for headings, plain facts in the copy. It is the feel of the site, not a filter on customers:
we detail whatever you drive.

## Tokens

Use the CSS variables in `globals.css` (`var(--ink)`) or the Tailwind names (`text-ink`, `bg-mist`,
`border-line`). Never hard-code a hex in a page.

| Token | Value | Use |
|---|---|---|
| `--salt` | `#f7fbfb` | Page background. Text on gulf. |
| `--white` | `#ffffff` | Controls and cards on salt (picker, review cards, form panels). |
| `--mist` | `#e7f2ef` | Sea-glass band (`.section-mist`), hover fills, photo placeholders. |
| `--line` | `#d3dedd` | Hairlines and card borders. |
| `--line-strong` | `#7d9195` | Field and outline-button borders (3.3:1 on white). |
| `--error` | `#9b2c1f` | Form errors, as text and as the error icon: 7.6:1 on white, 7.3:1 on salt, 6.6:1 on mist. Use `.form-error` (or `bk-error`'s icon on /booking); never `text-red-*`. |
| `--ink` | `#0f252b` | Headings, body emphasis, primary button (15.2:1 on salt). |
| `--ink-2` | `#43565b` | Body and secondary text (7.4:1 salt, 6.7:1 mist). |
| `--gulf` / `--gulf-2` | `#0b343a` / `#164349` | Deep-water band (`.section-gulf`) / raised on gulf. |
| `--on-gulf` / `--on-gulf-2` | `#f7fbfb` / `#b9cfd0` | Headings / text on gulf (8.2:1). |
| `--bronze` | `#805b31` | The one accent: link underline, focus ring, check icons, active rule. Text OK (5.9:1 salt). |
| `--bronze-lt` | `#d9b88b` | The accent on gulf. |
| `--star` | `#af7a31` | Rating stars only, never text (3.6:1). |
| `--sky` | `#a5d3e6` | Focus ring on gulf. |
| `--grade` | `brightness(0.97) contrast(1.07) saturate(1.1)` | Every photo. Already on `.photo img`, `.gal-btn img`, `.hero-slide`, the lightbox. |
| `--ease` | `cubic-bezier(0.22, 1, 0.36, 1)` | Every transition. Ease-out, no bounce. |
| `--sec` | `clamp(4.5rem, 3rem + 5vw, 7rem)` | Section padding (72px at 390, 112px at 1280+). |
| `--shadow-lift` | long, low, soft | Only on a photo that sits over something (`.lift`). |
| `--radius` / `--radius-btn` | `2px` / `4px` | Cards, fields, choices, chips / buttons. Photos are square (0). |

Fonts load once in `app/layout.js`: Ibarra Real Nova (`--serif`, `font-serif`, weights 400 to 600)
for h1 to h4, Hanken Grotesk (`--sans`, `font-sans`) for everything else. Headings are weight
500, tracking -0.012em, line-height 1.08, `text-wrap: balance`. No other fonts.

## Type scale

| Class | 390 | 1280 | 1440 | Use |
|---|---|---|---|---|
| `.h1` | 44 | 84 (at 800 tall) | 94 | The homepage hero only. Steps down on short screens. |
| `.display` | 40 | 70 | 72 | Page titles (the h1 of every other page). |
| `.h2` | 32 | 50 | 52 | Section headings. |
| `.h3` | 22 | 27 | 28 | Card and block titles. |
| `.statement-text` | 26 | 42 | 44 | One scroll statement per page, at most. |
| `.lede` | 18 | 21 | 21 | The sentence under a heading (max 34rem). |
| body | 17 | 17 | 17 | Paragraphs, lists. |
| `.small`, `.label` | 15 | 15 | 15 | Notes, field labels, small headings in sans (`<h3 className="label">`). |
| `figcaption` | 14 | 14 | 14 | Photo captions. |
| micro | 13 | 13 | 13 | Tags on photos, the hero car list. Never smaller. |

Prices in the serif (`.seg-price`) or tabular sans (`.num`). Headings 2 to 5 words.

## Layout

- **Edges.** `.container` everywhere (header, every section, footer): Tailwind's container
  (max-width steps at 640/768/1024/1280/1536) plus 20px / 28px side padding. Content edges:
  390 → 20 to 370, 1278 → 155 to 1123 (the 1024 step), 1280 → 28 to 1252, 1440 → 108 to 1332.
  Never add your own max-width or side padding to a section; narrow text with `.measure` or `max-w-*`
  inside the container.
- **Rhythm.** Every section is `.section` (padding `--sec` top and bottom) or `<Section>`. No custom
  section padding. Backgrounds: salt by default; `.section-mist` for a band that groups something
  (reviews, plans); `.section-gulf` at most twice a page (a before/after, the closing). Never two
  bands of the same colour in a row.
- **Splits.** `.split` = two equal columns from 960px, centred vertically; add `items-start` to
  top-align. A photo beside a long column gets `className="sticky"` (it starts level with the
  heading and rides under the header).
- **Crossing an edge.** Only photos cross a band edge (`.cmp-stage`, `.close-photo` pattern: negative
  margin of `--sec` plus a little, `.lift`). Text never does.

## Photos

- Real client cars only, from `public/work/` (see `manifest.json`: car, kind, alt, before/after
  `pair`). Every photo has a 1000px copy in `public/work/sm/`; the aligned before/after photos wider than 1150px also have a 1050px-wide copy in `public/work/md/` (`photo()` adds it to the `srcset`; a phone at 3x draws the slider 350px wide). Use `<Photo name="…" />` or
  `photo(name, sizes)` from `lib/photos.js`; never hand-write `<img src="/work/…">`.
- **Frame = the photo's shape.** `<Photo>` sets the aspect ratio from the manifest. Cropping with
  `ratio` is allowed only while at least 85% of the photo stays visible (the component refuses more).
  Never `object-cover` a photo into an unrelated box.
- **Sharpness.** Never draw a photo wider than half its pixel width (1000 CSS px for the 2000px
  originals). Give `sizes` so phones take the 1000px copy (`'(min-width: 960px) 36rem, 330px'` is the
  standard split photo).
- **Grade.** Every photo gets `--grade` (automatic inside `.photo`). A single photo that reads too hard
  may get its own filter (the Aston hero slide does: `brightness(1.05) contrast(0.92) saturate(1.02)`).
- **Square corners.** No `rounded-*` on photos or cards.
- **Layering and shadow.** Only where a photo sits over something: over another photo (`.lift .mat`,
  the homepage diptych), or across a band edge (`.lift`). Never on photos lying flat in a grid.
- **Captions** name the car and the work: "Land Rover Defender, mid-wash". Under the photo, 14px.
- **Hero/opening photos:** whole car, nothing in the way. Avoid hoses, the crew truck, tarps,
  dumpsters, clutter (`notes` in the manifest says which photos have them). The GMC photos are Gabe's
  truck: never use them.
- Mix everyday cars with the luxury ones everywhere; never lead with only exotics.
- **Old images:** `public/images/truck-large.jpg` and `public/images/aston-db11-before.jpg` are AI-made
  and nothing uses them any more; the other `public/images/` photos and `public/videos/` are not
  referenced either (only the logos and icons are). Always prefer `public/work/`.

## Motion

- `MotionRoot` (in `app/layout.js`) wraps every page in `MotionConfig reducedMotion="user"`.
- **One orchestrated entrance per page**, on its first screen: the title (`TextEffect`), then the
  text, then the photo. Nothing else animates on load.
- **Scroll effects, sparingly:** `ScrollPhoto` / `<Photo scroll>` (scale 1.06 → 1, fine on most
  photos), `Drift` (parallax, at most two per page), `TextReveal` (one statement per page at most),
  the `Gallery` stagger, the `Compare` intro wipe. No loops, no pulses. The winter snowfall is the one
  seasonal exception (the live offer's Snow switch in the dashboard, Marketing → Offers).
- Hover: photos in a gallery may ease up 4%. Buttons scale to 0.97 on press. Links draw an ink line.
- **Reduced motion:** everything shows at its finished state, still (CSS in `globals.css` and the
  components handle it; test it).
- **Scripts off:** every entrance must show its content. Anything that starts hidden in JS needs a
  `<noscript><style>` override (see the top of `app/page.js`).
- Transform, opacity and clip-path only. `<Reveal>` (CSS) still works for simple entrances on older
  pages.

## Components

```jsx
import Section from '@/components/ui/Section';
<Section tone="mist" labelledby="plans-title">           {/* tone: none | "mist" | "gulf" */}
  <h2 id="plans-title" className="h2">Keep it that way.</h2>
</Section>
```
```jsx
import Photo from '@/components/ui/Photo';                     // server component
<Photo name="audi-foam-01" sizes="(min-width: 960px) 36rem, 330px" />
<Photo name="defender-exterior-04" scroll className="lift mat" />    // scale-in on scroll
<Photo name="mercedes-exterior-03" ratio="4 / 3" priority />           // crop ≤15%, first screen
```
```jsx
// from a client component: resolve on the server, pass the object down
import { photo, carName } from '@/lib/photos';
import ScrollPhoto from '@/components/ui/ScrollPhoto';
<ScrollPhoto img={photo('audi-foam-01', '36rem')} className="sticky" />
```
```jsx
import Drift from '@/components/ui/Drift';           // parallax: by = px of travel each way
<Drift as="figure" by={28}><Photo name="…" className="lift mat" /><figcaption>…</figcaption></Drift>
```
```jsx
import TextEffect from '@/components/ui/TextEffect';  // the page title entrance
<TextEffect as="h1" className="display" per="word" delay={0.2}>One detail. Done right.</TextEffect>
import TextReveal from '@/components/ui/TextReveal';  // one scroll statement
<TextReveal className="statement-text">We pull up with everything we need.</TextReveal>
```
```jsx
import Faq from '@/components/ui/Faq';               // radix accordion; keep the FAQ JSON-LD next to it
<Faq items={[['When do I pay?', 'After the detail. Card, Zelle, Venmo or cash.']]} />
import Reviews from '@/components/ui/Reviews';       // live Google reviews (getReviews()), never a count
<div className="container"><Reviews reviews={await getReviews()} /></div>
```
```jsx
import Compare from '@/components/ui/Compare';       // inside a .section-gulf; photos load 300px before it scrolls into view
<Compare pairs={[{ id: 'lexus-interior-04', label: 'Lexus RX, rear seats',
  before: photo('lexus-interior-before-04'), after: photo('lexus-interior-after-04') }]}>
  <h2 className="h2">Same car, a few hours apart.</h2>
</Compare>
```
```jsx
import Gallery from '@/components/ui/Gallery';       // masonry + lightbox; the first 3 tiles load with the page, the rest 200px before they scroll into view
<Gallery items={names.map((n) => ({ ...photo(n), src: `/work/${n}.jpg`, sm: `/work/sm/${n}.jpg`, car: carName(n) }))} />
import NumberTicker from '@/components/ui/NumberTicker';   // counts up to a real number once
<NumberTicker value={Number(G.rating)} from={4.5} decimalPlaces={1} />
```
Buttons and links are classes:
```jsx
<Link href="/booking" className="btn btn-primary">See open times</Link>  {/* ink; turns salt on gulf */}
<Link href="/booking" className="btn btn-light">See open times</Link>    {/* salt, for gulf bands */}
<a className="btn btn-outline">Text us</a>                                {/* quiet second choice */}
<a href={BB.reviews} className="link">Read all reviews on Google</a>      {/* bronze hairline */}
<span className="stars">{/* 5 × <IconStar weight="fill" /> */}</span>
```
One primary button per view. Form controls: `.field`, `.label`, `.form-error` (a `role="alert"` line
under the control), `.card`. Icons: Phosphor through `components/Icons.jsx` only (`IconWarning` goes
with an error message).

Shared helpers (use them, don't re-write them per page):
- `lib/format.js`: `sizeName(size)` (the short vehicle names: "Car or sedan", "Midsize SUV or truck",
  "Large SUV or truck"; display only, the booking payload still sends the catalog's id and label),
  `sentence(name)` / `addonName(name)` (Title Case from the dashboard to sentence case),
  `addonNote(note)` (em dash becomes a full stop and a capital). The homepage extras, /packages and
  /booking all go through these so an add-on reads the same everywhere.
- `lib/meta.js`: `OG` (site name, type, share image with alt text). Next merges page metadata
  shallowly, so a page's own `openGraph` drops the layout's; every page that defines one starts it with
  `...OG`.

## Chrome

- **Header** (`components/Nav.jsx`): transparent at the top, a solid salt bar with a hairline once the
  page scrolls or the phone menu opens. Same container edges as the page. Desktop: links, phone
  number, ink "Book now" always visible. Phone: logo and menu (full sheet under the bar).
- **Season strip** (`SeasonStrip.jsx`): gulf, one line, above the header, only while an offer runs
  (off after its end date and on /booking and /connect). Its words are the live offer's, written in
  the admin dashboard (Marketing → Offers): headline + strip sentence on computers, the short line on
  phones (e.g. "20% off your first detail with a plan. Ends Dec 31."). Nothing about an offer is
  hard-coded on the site; the copy rules below still apply to what goes in those fields.
- **Action bar** (`ActionBar.jsx`, phones): Text + "Book a detail", fixed to the bottom on every
  page except /booking and /connect. On the homepage it stays tucked while the hero picker
  (`#hero-picker`) is on screen and slides up after it.
- **Footer** (`Footer.jsx`): hairline on top, logo, area, phone, two link columns, socials.
- **Offer popup** (`OfferPopup.jsx`): salt dialog, a whole-car photo in a frame of its own shape on
  desktop, bottom sheet on phones. Logic unchanged (once per visitor, Esc and scrim close). While
  the live offer's popup is on it carries that offer (headline, text, button) once per offer.
- `/connect` is chromeless (gulf page of big buttons).

## Copy rules (Tyler's, exact)

- Plain facts about the service, the price, the place or the result. Nothing else.
- No sentence that explains the interface or the page: no "tap", "drag", "click", "scroll",
  "takes about a minute", "see below".
- No filler, teasers, eyebrow labels (no small text above headings), slogan triads, "premium",
  exclamation marks or em dashes.
- Sentence case. Headings 2 to 5 words. Buttons 2 to 4 words and say what happens.
- Captions name the car and the work.
- Never show a review count. The rating ("4.9 on Google") comes live from `getCatalog().google`.
- Never write "insured" (an LLC, no liability policy).
- Payment: "Card, Zelle, Venmo or cash", after the detail; nothing is charged at booking.
- Water and power: an outdoor spigot at the address is required; we use an outlet when there is
  one and bring our own power when there is not. We never bring water; never say or imply it.
- Never show maintenance plan per-visit prices (first visit at the plan discount only).
- Never invent facts, prices, awards or statistics. Prices come from `getCatalog()`.

## Older pages (until they are rebuilt)

Every page now follows this guide except `/terms` and `/privacy` (plain `.prose-legal` text: its
headings use the `.h3` size and its body the 17px body size) and `/connect` (a chromeless gulf page).
`globals.css` still carries some October classes that no page uses any more (`.btn-dark`,
`.section-ink`, `.section-light`, `.section-sand`, `.section-photo`, `.kicker`, `.eyebrow`, `.choice`,
`.card-hover`, `.load-media`, `.settle`, `.zoom`); do not use them in new work, and delete them when
the owner agrees.

## How to verify

1. Dev server: `NODE_ENV=development npx next dev -p 3100` (this machine exports
   `NODE_ENV=production`).
2. Screenshots at 390x844, 1278x830 and 1440x900, first screen and full page (scroll through first so
   lazy photos load). Artifacts go in the admin repo's gitignored `.playwright-mcp/`, never in this repo.
3. Edges: logo left = headline left = section left at every width; no horizontal scroll at 390.
4. Reduced motion (everything still and visible) and scripts off (nothing stuck hidden).
5. Contrast: text ≥ 4.5:1 on its background; tap targets ≥ 44px on phones.
6. Build: `BUILD_DIR=.next-verify NODE_ENV=production npx next build`, then `rm -rf .next-verify`.
