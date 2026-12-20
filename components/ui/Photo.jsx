/* A job photo from public/work in a square-cornered frame of its own shape, graded like every
   photo on the site (--grade). Lazy by default; `priority` for the first screen. `ratio` crops the
   frame (e.g. "4 / 3") only while at least 85% of the photo stays visible; past that it keeps the
   photo's own shape. `scroll` adds the scale-in as it rises into view (ScrollPhoto).
   <Photo name="audi-foam-01" sizes="(min-width: 960px) 36rem, 330px" className="lift" /> */
import { entry, photo } from '@/lib/photos';
import ScrollPhoto from './ScrollPhoto';
import Pic from './Pic';

const MIN_VISIBLE = 0.85;

function frameRatio(m, ratio) {
  const own = m.width / m.height;
  if (!ratio) return own;
  const [w, h] = String(ratio).split('/').map(Number);
  const want = w / (h || 1);
  if (Math.min(want / own, own / want) >= MIN_VISIBLE) return want;
  if (process.env.NODE_ENV !== 'production') console.warn(`Photo ${m.file}: ratio ${ratio} would hide over 15%, using its own shape`);
  return own;
}

export default function Photo({ name, sizes = '(min-width: 960px) 36rem, 330px', ratio, priority = false, scroll = false, alt, className = '', style }) {
  const m = entry(name);
  const img = { ...photo(name, sizes), ...(alt != null ? { alt } : {}) };
  const frame = { aspectRatio: frameRatio(m, ratio), ...style };
  if (scroll) return <ScrollPhoto img={img} className={className} style={frame} />;
  return (
    <div className={`photo ${className}`} style={frame}>
      <Pic {...img} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" />
    </div>
  );
}
