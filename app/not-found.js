import Link from 'next/link';
import Photo from '@/components/ui/Photo';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <section className="section" aria-labelledby="nf-title">
      <div className="container split split-wide">
        <div>
          <h1 id="nf-title" className="display turn rise">Page <em>not found</em></h1>
          <span className="rule" aria-hidden />
          <p className="lede mt-6">That address does not match a page on this site.</p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Link href="/booking" className="btn btn-primary">Book a detail</Link>
            <Link href="/" className="btn btn-outline">Back to home</Link>
          </div>
        </div>
        <figure>
          <Photo name="mercedes-exterior-03" sizes="(min-width: 1536px) 39rem, (min-width: 1280px) 32rem, (min-width: 960px) 26rem, 330px" />
          <figcaption>Mercedes-Benz S-Class, finished</figcaption>
        </figure>
      </div>
    </section>
  );
}
