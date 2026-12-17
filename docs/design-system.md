# Buffer Bros design system (rebuilt Dec 17 2026 around the logo)

The homepage (`app/page.js`) is the reference. Every page follows it. Styles live in
`app/globals.css`, shared pieces in `components/ui/`, homepage-only pieces in `components/home/`,
photo data in `lib/photos.js` + `public/work/manifest.json`. Installed packages and their gotchas:
`docs/ui-stack.md`.

The feel: dark and cinematic, like the logo (Tyler, 2026-12-17: rebuild around the logo colours
(black, off-white, blue #0076b8)). A black page, off-white type, real job photos as the light
source, and the logo blue used as precisely as the logo uses it: a flash, never a flood. A serif for
headings, plain facts in the copy. It is the feel of the site, not a filter on customers: we detail
whatever you drive.

## Tokens

Use the CSS variables in `globals.css` (`var(--fg)`) or the Tailwind names (`text-fg`, `bg-surface`,
`border-line`). Colours exist only in the `:root` token block; never hard-code a hex or `rgb()` in a
page or component (the one exception is the email HTML in `app/api/subscribe/route.js`).
Check: `grep -rnE "#[0-9a-fA-F]{3,8}|rgb\(" app components` shows only the token block and that file.

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--page` | `#000000` | The page, the header once solid, the action bar. | |
| `--surface` | `#0b0b0b` | Raised band (`.section-raised`), cards, picker, fields, dialogs, season strip. | |
| `--surface-2` | `#141414` | Hover fills, photo placeholders, a note on a raised band. | |
| `--line` | `#262626` | Hairlines (decorative only). | |
| `--line-strong` | `#5e5e5e` | Field and outline-button borders. | 3.2 page, 3.0 surface |
| `--fg` | `#f5f5f5` | Headings, emphasis, controls, stars on dark. | 19.3 page, 18.1 surface, 16.9 surface-2 |
| `--fg-2` | `#a8a8a8` | Body and secondary text. | 8.8 page, 8.3 surface, 7.8 surface-2 |
| `--accent` | `#0076b8` | The logo blue: the title rule, selected options, the focus ring, link underlines, the primary button fill, stars on paper. Not text on black, and not text on paper (4.497:1 there, just under 4.5; use `--accent-on-paper`). | 4.3 page, 4.0 surface (non-text), 4.497 paper (non-text only) |
| `--accent-on-paper` | `#0075b6` | The blue as text on the off-white band (`.section-paper` maps `--accent-lt` to it). Never on `--paper-2` (4.06). | 4.56 paper |
| `--accent-lt` | `#3b9fd6` | The blue as small text or an icon on black (checks, open accordion icon, the anchor, the season snowflake). On paper it becomes `--accent-on-paper`. | 7.1 page, 6.7 surface, 6.2 surface-2 |
| `--accent-hover` | `#00669f` | Primary button hover. | white on it 6.2 |
| `--on-accent` | `#ffffff` | Text on the blue (buttons, the picked size, the picked pair). | 4.9 on accent |
| `--paper` / `--paper-2` | `#f5f5f5` / `#e8e8e8` | The off-white band (`.section-paper`) / fills on it. | |
| `--on-paper` / `--on-paper-2` | `#000000` / `#525252` | Text on paper. | 19.3 / 7.2 |
| `--paper-line` / `--paper-line-strong` | `#d4d4d4` / `#858585` | Hairlines / control borders on paper. | — / 3.4 |
| `--error` | `#ff8a7a` | Form errors on dark (`.form-error`); never `text-red-*`. No form sits on paper. | 9.2 page, 8.6 surface, 8.0 surface-2 |
| `--shade-strong` / `--shade` / `--shade-soft` | black at 86 / 62 / 32% | Scrims over photos (hero, photo tags, slider handle). | |
| `--scrim` | black at 78% | Dialog backdrop. | |
| `--sheen` | white at 10% | The hairline of light inside a photo's edge. | |
| `--grade` | `brightness(0.86) contrast(1.15) saturate(0.8)` | Every photo (see Photos). | |
| `--ease` | `cubic-bezier(0.22, 1, 0.36, 1)` | Every transition. Ease-out, no bounce. | |
| `--sec` | `clamp(3.5rem, 2rem + 4vw, 6rem)` | Section padding (56px at 390, 83px at 1280, 90px at 1440, 96px cap). Two black sections in a row: add `.section-flush` (no top padding) to the lower one so the gap is one `--sec`, not two. | |
| `--shadow-lift` | long, low, soft | Only on a photo that sits over something (`.lift`). | |
| `--radius` / `--radius-btn` | `2px` / `4px` | Cards, fields, choices, chips / buttons. Photos are square (0). | |

Contrast is WCAG 2 ratio (computed). Text pairs are all ≥ 4.5:1; borders and icons ≥ 3:1.

**Section tones** (`.section` plus one; `<Section tone>`): none (black page, the default),
`raised` (`.section-raised`: `--surface` with hairlines top and bottom, groups something such as
the plans), `paper` (`.section-paper`: the off-white contrast band, at most twice a page, never two
bands of the same tone in a row). Inside paper the tokens flip (`--fg` becomes black, `--line` and
`--accent-lt` change, and so on), so every component reads correctly there without its own rules.

Fonts load once in `app/layout.js`: Ibarra Real Nova (`--serif`, `font-serif`, weights 400 to 600,
roman and italic) for h1 to h4, Hanken Grotesk (`--sans`, `font-sans`) for everything else.
Headings are weight 500, tracking -0.012em, line-height 1.08, `text-wrap: balance`. No other fonts.

## Type scale

| Class | 390 | 1280 | 1440 | Use |
|---|---|---|---|---|
| `.h1` | 44 | 64 (at 800 tall) | 72 | The homepage hero only. Steps down on short screens. |
| `.display` | 44 | 81 | 88 | Page titles (the h1 of every other page). |
| `.close-title` | 48 | 84 | 92 | The closing line of the homepage. |
| `.h2` | 36 | 60 | 64 | Section headings. |
| `.h3` | 22 | 27 | 28 | Card and block titles. |
| `.statement-text` | 28 | 47 | 48 | One scroll statement per page, at most. |
| `.lede` | 18 | 21 | 21 | The sentence under a heading (max 34rem). |
| body | 17 | 17 | 17 | Paragraphs, lists. |
| `.small`, `.label` | 15 | 15 | 15 | Notes, field labels, small headings in sans (`<h3 className="label">`). |
| `figcaption` | 14 | 14 | 14 | Photo captions. |
| `.caps` | 13 | 13 | 13 | Wide-tracked caps (0.28em), the logo's wordmark voice. Never smaller. |

Prices in the serif (`.seg-price`) or tabular sans (`.num`). Headings 2 to 5 words. Button text is
16px semibold everywhere (`.btn`, `.btn-sm` included).

Type devices, each at most once per screen:
- **Two-line headline** (`.turn`, from the brand's Instagram): first line roman, second line in the
  italic on its own line. `<h2 className="h2 turn">One detail. <em>Done right.</em></h2>`. With
  `TextEffect`, a `\n` in the text does the same (`{'Detailed in\nyour driveway.'}`). Use it where
  a heading has two natural halves; not on every heading.
- **The rule** (`.rule`): a 3rem × 2px blue line under a page or hero title.
- **Caps** (`.caps`): one small label per screen at most (the hero car name, Before/After tags).
  Never an eyebrow above a heading.

## Layout

- **Edges.** `.container` everywhere (header, every section, footer): Tailwind's container
  (max-width steps at 640/768/1024/1280/1536) plus 20px / 28px side padding. Content edges:
  390 → 20 to 370, 1278 → 155 to 1123 (the 1024 step), 1280 → 28 to 1252, 1440 → 108 to 1332.
  Never add your own max-width or side padding to a section; narrow text with `.measure` or `max-w-*`
  inside the container. The header logo is trimmed to its ink, so logo left = headline left.
- **Rhythm.** Every section is `.section` (padding `--sec` top and bottom) or `<Section>`. No custom
  section padding. Tones as above.
- **Splits.** `.split` = two equal columns from 960px, centred vertically; add `items-start` to
  top-align. `.split-wide` makes the photo side larger (1.25 : 1). A photo beside a long column gets
  `className="sticky"` (it starts level with the heading and rides under the header).
- **Crossing an edge.** Only photos cross a band edge (`.close-photo` pattern: negative margin of
  `--sec` plus a few rem, `.lift`). Text never does. Nothing on the page is decoration except photos,
  type and the rule: no shapes, icons-as-ornament, textures or patterns.

## Hero (homepage)

`components/home/Hero.jsx` + the `.hero*` rules in `globals.css`:
- A full-bleed photo of a whole clean car slides up under the transparent header (`.hero` has a
  negative top margin of `--nav-h`). Slides crossfade (`HERO` in `app/page.js`: name, focus
  `object-position`, origin for the slow push-in). Never the GMC; check the manifest notes for
  clutter. Snowfall sits over the photo when the live offer's Snow switch is on.
- Two black gradients on `.hero-media::after` hold the header (top) and the copy (bottom). The only
  gradients on the site are these black scrims.
- Phones: the photo at 6:5, then the headline overlapping its faded edge, the lede, the rating and
  the vehicle picker on black. 640 to 1023: 16:11. From 1024 the photo fills the first screen
  (minus the season strip); the headline sits bottom-left, the lede and rating bottom-right, the
  picker as one bar across the bottom (label cell + three sizes) from 1024; 768 to 1023 keeps the three stacked rows.
- The copy block is anchored by its top (`--lift`, a negative margin), so when open times appear
  under the picker nothing above it moves. If you change the headline size or the picker height,
  retune `--lift`.
- The current car is the caption (`.hero-cap`, caps, right-aligned above the copy).
- Picker behaviour, live prices, deep links (`#hero-picker`), the rating line and open times are
  logic, not styling: leave them.

## Photos

- Real client cars only, from `public/work/` (see `manifest.json`: car, kind, alt, before/after
  `pair`). Every photo has a 1000px copy in `public/work/sm/`; the aligned before/after photos wider than 1150px also have a 1050px-wide copy in `public/work/md/` (`photo()` adds it to the `srcset`; a phone at 3x draws the slider 350px wide). Use `<Photo name="…" />` or
  `photo(name, sizes)` from `lib/photos.js`; never hand-write `<img src="/work/…">`.
- **Frame = the photo's shape.** `<Photo>` sets the aspect ratio from the manifest. Cropping with
  `ratio` is allowed only while at least 85% of the photo stays visible (the component refuses more).
  Never `object-cover` a photo into an unrelated box.
- **Sharpness.** Never draw a photo wider than half its pixel width (1000 CSS px for the 2000px
  originals). The one exception is a full-bleed opener (the hero, `sizes="100vw"`): it is drawn at the
  viewport width and takes the 2000px original on large screens. Give `sizes` so phones take the 1000px copy (`'(min-width: 960px) 36rem, 330px'` is the
  standard split photo).
- **Grade.** Every photo gets `--grade` (automatic inside `.photo`, `.gal-btn`, `.hero-slide`, `.cmp`
  and the lightbox): `brightness(0.86) contrast(1.15) saturate(0.8)`. It brings the warm driveway
  daylight down to sit on black: darker, paint keeps its gloss, red pavers and blue skies calm down,
  tan leather stays tan; the hue is never shifted. Tested on the blue Aston, the white Traverse, the
  tan Bentley interior, the bronze Defender and a boat. A hero slide may carry its own `grade` in
  `HERO` (`app/page.js`); none does now.
- **Square corners.** No `rounded-*` on photos or cards.
- **Layering and shadow.** Only where a photo sits over something: over another photo (`.lift .mat`,
  the homepage diptych), or across a band edge (`.lift`). Never on photos lying flat in a grid.
- **Captions** name the car and the work: "Land Rover Defender, mid-wash". Under the photo, 14px.
- **Hero/opening photos:** whole car, nothing in the way. Avoid hoses, the crew truck, tarps,
  dumpsters, clutter (`notes` in the manifest says which photos have them). The GMC photos are Gabe's
  truck: never use them.
- Mix everyday cars with the luxury ones everywhere; never lead with only exotics.
- **Never set `priority` on a photo in `app/not-found.js` or the layout:** Next preloads it on every page.
- **Images:** `public/images/` holds only the logos and icons: `logo-head-600.webp` / `logo-head-1200.webp`
  (the header logo: the full-colour logo cropped above the "Professional detailing" line) and
  `logo-600.webp` / `logo-1200.webp` (the full logo trimmed to its ink, used in the footer and /connect),
  `black-logo.png` (the JSON-LD logo), `favicon.png` (512) and `apple-touch-icon.png` (180), both from
  the square logo on black. Every photo lives in `public/work/`.

## Motion

- `MotionRoot` (in `app/layout.js`) wraps every page in `MotionConfig reducedMotion="user"`.
- **One orchestrated entrance per page**, on its first screen: the title (`TextEffect`), then the
  text, then the photo. Nothing else animates on load.
- **Scroll effects, sparingly:** `ScrollPhoto` / `<Photo scroll>` (scale 1.06 → 1, fine on most
  photos), `Drift` (parallax, at most two per page), `TextReveal` (one statement per page at most),
  the `Gallery` stagger, the `Compare` intro wipe. No loops, no pulses. The winter snowfall is the one
  seasonal exception (the live offer's Snow switch in the dashboard, Marketing → Offers).
- Hover: photos in a gallery may ease up 4%. Buttons scale to 0.97 on press. Links draw a line in the
  text colour over their blue hairline.
- **Reduced motion:** everything shows at its finished state, still (CSS in `globals.css` and the
  components handle it; test it).
- **Scripts off:** every entrance must show its content. Anything that starts hidden in JS needs a
  `<noscript><style>` override (see the top of `app/page.js`).
- Transform, opacity and clip-path only. `.page-enter` and `.rise` (CSS) cover simple entrances.

## Components

```jsx
import Section from '@/components/ui/Section';
<Section tone="raised" labelledby="plans-title">         {/* tone: none | "raised" | "paper" */}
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
<TextEffect as="h1" className="h1" per="word">{'Detailed in\nyour driveway.'}</TextEffect>  {/* line 2 italic */}
import TextReveal from '@/components/ui/TextReveal';  // one scroll statement
<TextReveal className="statement-text">We pull up with everything we need.</TextReveal>
```
```jsx
import Faq from '@/components/ui/Faq';               // radix accordion; keep the FAQ JSON-LD next to it
<Faq items={[['When do I pay?', 'After the detail. Card, Zelle, Venmo or cash.']]} />
import Reviews from '@/components/ui/Reviews';       // live Google reviews (getReviews()), never a count; moves from 768px, swipes below
<div className="container"><Reviews reviews={await getReviews()} /></div>
```
```jsx
import Compare from '@/components/ui/Compare';       // the set-piece, on black; photos load 300px before it scrolls into view
<Compare pairs={[{ id: 'ram-interior-04', label: 'RAM 1500, driver door panel',
  before: photo('ram-interior-before-04-aligned'), after: photo('ram-interior-after-04-aligned') }]}>
  <h2 className="h2 turn">Same car, <em>a few hours apart.</em></h2>
</Compare>
```
```jsx
import Gallery from '@/components/ui/Gallery';       // staggered columns (2, or 3 from 900px; both layouts are in the HTML and CSS shows one, so no reflow) + lightbox; every tile loads 200px before it scrolls into view
<Gallery items={names.map((n) => ({ ...photo(n), src: `/work/${n}.jpg`, sm: `/work/sm/${n}.jpg`, car: carName(n) }))} />
import NumberTicker from '@/components/ui/NumberTicker';   // counts up to a real number once
<NumberTicker value={Number(G.rating)} from={4.5} decimalPlaces={1} />
```
Buttons and links are classes:
```jsx
<Link href="/booking" className="btn btn-primary">See open times</Link>  {/* the blue, white text; one per view */}
<a className="btn btn-outline">Text us</a>                                {/* quiet second choice (also plain .btn) */}
<Link href="/booking" className="btn btn-primary btn-sm">Book now</Link> {/* header size; text stays 16px */}
<a href={BB.reviews} className="link">Read all reviews on Google</a>      {/* blue hairline */}
<span className="stars">{/* 5 × <IconStar weight="fill" /> */}</span>    {/* off-white; blue on paper */}
<span className="photo-tag caps">Before</span>                            {/* a tag on a photo */}
```
One primary button per view. Selected states (the picked size, pair, option) are the accent blue
with white text and a check mark; the state is never colour alone. Form controls:
`.field`, `.label`, `.form-error` (a `role="alert"` line under the control), `.card`. Icons:
Phosphor through `components/Icons.jsx` only (`IconWarning` goes with an error message).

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

- **Header** (`components/Nav.jsx`): transparent at the top (over the hero's own top scrim), a solid
  black bar with a hairline once the page scrolls or the phone menu opens. The full-colour logo
  (`logo-head-600/1200.webp`: the logo cropped above the "Professional detailing" line, unreadable at header size; 48px tall at every width, 8px above and below in the 64px bar). Same container edges as the page.
  From 768: links (active = blue underline), the phone number from 1024, blue "Book now" always
  visible. Phone:
  logo and menu (full black sheet under the bar). `themeColor` is black (`app/layout.js`).
- **Season strip** (`SeasonStrip.jsx`): `--surface` with a hairline, one line, above the header,
  only while an offer runs (off after its end date and on /booking and /connect). Its words are the
  live offer's, written in the admin dashboard (Marketing → Offers): headline + strip sentence on
  computers, the short line on phones (e.g. "20% off your first detail with a plan. Ends Dec 31.").
  Nothing about an offer is hard-coded on the site; the copy rules below still apply to what goes in
  those fields.
- **Action bar** (`ActionBar.jsx`, phones): black with a hairline, Text + blue "Book a detail",
  fixed to the bottom on every page except /booking and /connect. On the homepage it stays tucked
  while the hero picker (`#hero-picker`) is on screen and slides up after it.
- **Footer** (`Footer.jsx`): black, hairline on top, the full logo (`logo-600/1200.webp`, 88px tall so the sub-line reads), area, phone, two link
  columns, socials.
- **Offer popup** (`OfferPopup.jsx`): a `--surface` dialog over a black scrim, a whole-car photo in a
  frame of its own shape on desktop, bottom sheet on phones. Logic unchanged (once per visitor, Esc
  and scrim close). While the live offer's popup is on it carries that offer (headline, text,
  button) once per offer.
- **Loader** (`Wheel.jsx`): the tire in tokens (off-white rim, blue centre).
- `/connect` is chromeless: a black page, the logo, big buttons (one blue).

## Banned

Teal, sea-glass, bronze, gold, beige, mint, cream or any tinted near-black; colour gradients (the
only gradients are the black scrims over photos); glows, coloured shadows, neon; glass or backdrop
blur; rounded photos or cards; the blue as body text on black (use `--accent-lt` for small blue
text) or as a band or large fill beyond the primary button and selected states; more than two paper
bands a page or two bands of one tone in a row; eyebrow labels and more than one caps label per
screen; decoration that is not a photo, type or the rule; hex or `rgb()` outside the token block.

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

## How to verify

1. Dev server: `NODE_ENV=development npx next dev -p 3100` (this machine exports
   `NODE_ENV=production`).
2. Screenshots at 390x844, 1278x830 and 1440x900, first screen and full page (scroll through first so
   lazy photos load). Artifacts go in the admin repo's gitignored `.playwright-mcp/`, never in this repo.
3. Edges: logo left = headline left = section left at every width; no horizontal scroll at 390.
4. Reduced motion (everything still and visible) and scripts off (nothing stuck hidden).
5. Contrast: text ≥ 4.5:1 on its background; tap targets ≥ 44px on phones and tablets (`.tap` for a link in a list, `.btn-sm` and `.nav-link` are 44px, `.link` pads its hit area).
6. Build: `BUILD_DIR=.next-verify NODE_ENV=production npx next build`, then `rm -rf .next-verify`.
