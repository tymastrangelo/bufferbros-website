import Link from 'next/link';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <section className="section min-h-[70svh]">
      <div className="container">
        <h1 className="display">Page not found</h1>
        <p className="lede mt-5">That address does not match a page on this site.</p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <Link href="/booking" className="btn btn-primary">Book a detail</Link>
          <Link href="/" className="btn btn-outline">Back to home</Link>
        </div>
      </div>
    </section>
  );
}
