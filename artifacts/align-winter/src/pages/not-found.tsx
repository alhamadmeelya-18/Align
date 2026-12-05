import { Link } from 'wouter';
import { useMeta } from '@/lib/site';

export default function NotFound() {
  useMeta('Page not found', 'This page could not be found.');
  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-[1440px] flex-col items-start justify-center px-5 py-20 md:px-10">
      <p className="eyebrow mb-4 text-[#263B35]">404</p>
      <h1 className="font-display text-6xl md:text-8xl">Off piste.</h1>
      <p className="mt-4 max-w-md text-foreground/70">The page you were looking for has drifted under fresh snow.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="inline-flex h-12 items-center bg-[#252729] px-8 text-[12px] uppercase tracking-[0.2em] text-[#F7F6F2]">Return home</Link>
        <Link href="/search" className="inline-flex h-12 items-center border border-[#252729] px-8 text-[12px] uppercase tracking-[0.2em]">Search</Link>
      </div>
    </div>
  );
}
