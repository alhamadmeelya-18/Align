import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft } from 'lucide-react';
import { canGoBackInApp } from '@/lib/nav-history';
import { cn } from '@/lib/utils';

export function Wordmark({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span className={cn('inline-flex items-baseline gap-[0.18em] font-display leading-none', light ? 'text-[#F7F6F2]' : 'text-foreground', className)}>
      <span style={{ letterSpacing: '0.34em', fontWeight: 500 }}>ALIGN</span>
      <span aria-hidden className="inline-block h-[0.32em] w-[0.32em] -translate-y-[0.05em] rounded-full bg-[#C9DCEC]" />
    </span>
  );
}

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setIn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setIn(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn('reveal', inView && 'in', className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** Image with a clearly labeled placeholder while missing / failed. */
export function Photo({
  src,
  alt,
  className,
  imgClassName,
  eager,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}) {
  const [state, setState] = useState<'loading' | 'ok' | 'err'>('loading');
  useEffect(() => setState('loading'), [src]);
  return (
    <div className={cn('relative overflow-hidden ph', className)}>
      {state !== 'ok' && (
        <div className="absolute inset-0 flex items-end p-4">
          {state === 'err' && (
            <span className="eyebrow text-[10px] text-foreground/60">Image placeholder · photography in progress</span>
          )}
          {state === 'loading' && <div className="absolute inset-0 animate-pulse bg-[#C9DCEC]/20" />}
        </div>
      )}
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setState('ok')}
        onError={() => setState('err')}
        className={cn(
          'h-full w-full object-cover transition-opacity duration-700',
          state === 'ok' ? 'opacity-100' : 'opacity-0',
          imgClassName,
        )}
      />
    </div>
  );
}

export function BackButton({ fallback, label = 'Back', className }: { fallback: string; label?: string; className?: string }) {
  const [, navigate] = useLocation();
  return (
    <button
      type="button"
      data-testid="button-back"
      onClick={() => (canGoBackInApp() ? window.history.back() : navigate(fallback, { replace: true }))}
      className={cn(
        'group inline-flex min-h-11 items-center gap-2 pr-3 text-[13px] font-medium tracking-wide text-foreground/80 transition-colors hover:text-foreground',
        className,
      )}
    >
      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden />
      {label}
    </button>
  );
}

export function PageHead({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="mx-auto max-w-[1440px] px-5 pb-8 pt-4 md:px-10 md:pb-12">
      {eyebrow && <p className="eyebrow mb-4 text-[#263B35]">{eyebrow}</p>}
      <h1 className="font-display text-5xl md:text-7xl">{title}</h1>
      {children}
    </header>
  );
}
