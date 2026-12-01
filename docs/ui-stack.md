# UI stack (installed Dec 2026)

One package per job. All are client-side libraries: put `'use client'` at the top of any file that imports them.
Versions: motion 14.14.0, radix-ui 1.8.1, react-compare-slider 4.0.0, yet-another-react-lightbox 3.33.1, react-fast-marquee 1.6.5.

## Motion: `motion`
```jsx
'use client';
import { motion, MotionConfig } from 'motion/react';
// wrap a section once: <MotionConfig reducedMotion="user"> ... </MotionConfig>
<motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.5, ease: 'easeOut' }}>
```
Gotcha: `reducedMotion="user"` disables transform animations for users who ask; keep it. Import from `motion/react`, not `framer-motion`. Existing `components/Reveal.jsx` is CSS-only and can coexist.

## Before/after: `react-compare-slider`
```jsx
'use client';
import { ReactCompareSlider, ReactCompareSliderImage } from 'react-compare-slider';
<ReactCompareSlider
  itemOne={<ReactCompareSliderImage src="/work/a-before.jpg" alt="Before" />}
  itemTwo={<ReactCompareSliderImage src="/work/a-after.jpg" alt="After" />} />
```
Handle is keyboard operable (arrow keys), pointer/touch capable. Give the wrapper an explicit `aspectRatio` style to avoid layout shift. Verified to server-render under React 19.

## Gallery carousel + lightbox: `yet-another-react-lightbox` (one package for both)
```jsx
'use client';
import Lightbox from 'yet-another-react-lightbox';
import Inline from 'yet-another-react-lightbox/plugins/inline';   // carousel in the page
import Video from 'yet-another-react-lightbox/plugins/video';     // mp4 slides
import 'yet-another-react-lightbox/styles.css';
// inline swipe carousel:
<Lightbox plugins={[Inline]} inline={{ style: { aspectRatio: '16/9' } }} open slides={slides} />
// full-screen viewer, opened by a thumbnail click:
<Lightbox open={open} close={() => setOpen(false)} index={i} slides={slides} />
```
Slides: `{ src, alt, width, height }`. Swipe, arrows, Esc and focus trap are built in. SSR renders nothing until open (portal), so the inline carousel should have a fixed-height wrapper. Rejected embla as a second package: the Inline plugin covers it.

## Reviews wall: `react-fast-marquee`
```jsx
'use client';
import Marquee from 'react-fast-marquee';
<Marquee speed={25} pauseOnHover gradient={false} play={!reduceMotion}>
  {reviews.map((r) => <ReviewCard key={r.id} {...r} />)}
</Marquee>
```
Gotchas: it renders nothing on the server (the strip appears after hydration, so reserve its height). It does not read `prefers-reduced-motion`: pass `play={!useReducedMotion()}` (from `motion/react`) or render a static grid instead. Last published mid-2024; if it ever breaks, a 6-line CSS keyframe marquee replaces it.

## Dialog / sheet / tabs / accordion / tooltip: `radix-ui`
```jsx
'use client';
import { Accordion, Dialog, Tabs, Tooltip } from 'radix-ui';
<Accordion.Root type="single" collapsible>
  <Accordion.Item value="q1"><Accordion.Header><Accordion.Trigger>Question</Accordion.Trigger></Accordion.Header>
  <Accordion.Content>Answer</Accordion.Content></Accordion.Item>
</Accordion.Root>
```
Unstyled and accessible (focus trap, aria, roving tabindex). A "sheet" is `Dialog.Content` styled as a side/bottom panel. Wrap tooltips in one `<Tooltip.Provider>`. Style with Tailwind classes and `data-[state=open]:` variants; animate content with `data-[state=open]:animate-*` keyframes you add to `globals.css`. `Accordion.Content` exposes `--radix-accordion-content-height` for height animation.
shadcn/ui was tried and rejected, see below.

## Smooth scrolling: not installed
Native scroll kept. `lenis` (1.3.30) is light but hijacks wheel scroll, fights anchor links/sticky bars and needs its own reduced-motion guard. Add only if Tyler wants it.

## Images on Cloudflare Workers
`next/image` only optimizes on OpenNext if you either add an `images` binding named `IMAGES` in `wrangler.jsonc`, or set `images.loader: 'custom'` with a `loaderFile` that builds `/cdn-cgi/image/...` URLs. Both use Cloudflare Images transformations: free plan 5,000 unique transformations/month (over that returns errors, no charge), paid $0.50 per 1,000. With neither configured, nothing is resized. Free alternative: plain `<img>` with `srcSet`/`sizes` pointing at pre-sized files in `public/`, plus `loading="lazy"` and `width`/`height`. Ref: https://opennext.js.org/cloudflare/howtos/image

## Not installed
shadcn/ui (CLI v4.23 generated broken files here, see report: wrong `cn` package, hard-coded `oklch` class names, missing button/cva deps), `clsx` + `tailwind-merge`, `tw-animate-css`, `embla-carousel-react`, Magic UI / Aceternity (copy-in, would duplicate motion).
