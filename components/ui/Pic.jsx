/* A job photo as <picture>: AVIF first (about half the bytes), the JPEG from lib/photos.js as the fallback.
   <Pic {...photo(name, sizes)} loading="lazy" /> takes the same attributes as the <img> it replaces.
   For a <picture> with other children (motion.img, library images) use <AvifSource> directly. */
import { avifSet } from '@/lib/photos';

export function AvifSource({ srcSet, sizes, media }) {
  return <source type="image/avif" srcSet={avifSet(srcSet)} sizes={sizes} media={media} />;
}

export default function Pic({ srcSet, sizes, ...img }) {
  return (
    <picture>
      <AvifSource srcSet={srcSet} sizes={sizes} />
      <img srcSet={srcSet} sizes={sizes} {...img} />
    </picture>
  );
}
