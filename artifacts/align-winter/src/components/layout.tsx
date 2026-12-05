import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { Heart, Menu, Search, ShoppingBag, X, Minus, Plus } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Wordmark, Photo } from '@/components/primitives';
import { useStore, bySlug } from '@/lib/store';
import { money } from '@/data/products';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/collection/women', label: 'Women' },
  { href: '/collection/men', label: 'Men' },
  { href: '/collection/ski', label: 'Ski Collection' },
  { href: '/collection/equipment', label: 'Ski Equipment' },
  { href: '/about', label: 'About ALIGN' },
];

function IconBtn({ label, children, onClick, href, testid, badge }: { label: string; children: ReactNode; onClick?: () => void; href?: string; testid: string; badge?: number }) {
  const cls = 'relative inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-[#E9E3D9]/70';
  const inner = (
    <>
      {children}
      {!!badge && (
        <span className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#263B35] px-1 text-[10px] font-semibold text-[#F7F6F2]" data-testid={`${testid}-count`}>
          {badge}
        </span>
      )}
    </>
  );
  return href ? (
    <Link href={href} aria-label={label} className={cls} data-testid={testid}>{inner}</Link>
  ) : (
    <button type="button" aria-label={label} onClick={onClick} className={cls} data-testid={testid}>{inner}</button>
  );
}

function Header() {
  const [loc, navigate] = useLocation();
  const { bagCount, wishlist, setBagOpen } = useStore();
  const [menu, setMenu] = useState(false);
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const overHero = loc === '/' && !scrolled;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setMenu(false); setSearching(false); }, [loc]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/search${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
    setQ('');
  };
  const active = (h: string) => (h === '/' ? loc === '/' : loc.startsWith(h));

  return (
    <header className={cn('fixed inset-x-0 top-0 z-40 transition-colors duration-500', overHero ? 'bg-transparent text-[#F7F6F2]' : 'border-b border-[#C5C8CC]/50 bg-[#F7F6F2]/92 text-foreground backdrop-blur-md')}>
      <div className="hidden border-b border-current/10 py-1.5 text-center text-[11px] tracking-[0.18em] uppercase md:block">
        ALIGN · Established 2026 · Alpine to Après
      </div>
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-2 px-3 md:h-[72px] md:px-8">
        <div className="flex flex-1 items-center lg:hidden">
          <IconBtn label="Open menu" onClick={() => setMenu(true)} testid="button-menu"><Menu className="h-5 w-5" /></IconBtn>
        </div>
        <Link href="/" aria-label="ALIGN home" data-testid="link-logo" className="flex items-center px-2 text-[22px] md:text-2xl">
          <Wordmark light={overHero} />
        </Link>
        <nav aria-label="Primary" className="hidden flex-1 items-center justify-center gap-7 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n.href) ? 'page' : undefined} className="link-line py-2 text-[13px] tracking-wide" data-testid={`link-nav-${n.label.toLowerCase().replace(/\s+/g, '-')}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-1 items-center justify-end lg:flex-none">
          <IconBtn label="Search" onClick={() => setSearching((s) => !s)} testid="button-search"><Search className="h-5 w-5" /></IconBtn>
          <IconBtn label={`Wishlist, ${wishlist.length} items`} href="/wishlist" testid="link-wishlist" badge={wishlist.length}><Heart className="h-5 w-5" /></IconBtn>
          <IconBtn label={`Shopping bag, ${bagCount} items`} onClick={() => setBagOpen(true)} testid="button-bag" badge={bagCount}><ShoppingBag className="h-5 w-5" /></IconBtn>
        </div>
      </div>
      {searching && (
        <form onSubmit={submit} role="search" className="border-t border-[#C5C8CC]/50 bg-[#F7F6F2] text-foreground rise" style={{ animationDuration: '.4s' }}>
          <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-5 py-4 md:px-8">
            <Search className="h-5 w-5 text-foreground/60" aria-hidden />
            <label htmlFor="global-search" className="sr-only">Search products</label>
            <input id="global-search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setSearching(false)} placeholder="Search jackets, base layers, goggles..." className="h-11 flex-1 bg-transparent font-display text-2xl outline-none placeholder:text-foreground/40" data-testid="input-search" />
            <button type="submit" className="eyebrow h-11 px-3" data-testid="button-search-submit">Search</button>
            <button type="button" aria-label="Close search" onClick={() => setSearching(false)} className="inline-flex h-11 w-11 items-center justify-center"><X className="h-5 w-5" /></button>
          </div>
        </form>
      )}
      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="left" className="w-[88vw] max-w-sm border-r-0 bg-[#F7F6F2] p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Site navigation</SheetDescription>
          <div className="flex h-full flex-col px-7 pb-8 pt-16">
            <Wordmark className="mb-10 text-2xl" />
            <nav aria-label="Mobile" className="flex flex-col">
              {NAV.map((n, i) => (
                <Link key={n.href} href={n.href} className="rise border-b border-[#C5C8CC]/60 py-4 font-display text-3xl" style={{ animationDelay: `${i * 50}ms` }} data-testid={`link-mobile-${n.label.toLowerCase().replace(/\s+/g, '-')}`}>
                  {n.label}
                </Link>
              ))}
              <Link href="/search" className="border-b border-[#C5C8CC]/60 py-4 font-display text-3xl">Search</Link>
              <Link href="/wishlist" className="border-b border-[#C5C8CC]/60 py-4 font-display text-3xl">Wishlist ({wishlist.length})</Link>
              <Link href="/bag" className="py-4 font-display text-3xl">Shopping Bag ({bagCount})</Link>
            </nav>
            <p className="mt-auto text-sm text-foreground/60">Summit to après. Kuwait City and beyond.</p>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}

export function BagDrawer() {
  const { bag, bagOpen, setBagOpen, setQty, removeLine, subtotal, bagCount } = useStore();
  const [, navigate] = useLocation();
  const go = (h: string) => { setBagOpen(false); navigate(h); };
  return (
    <Sheet open={bagOpen} onOpenChange={setBagOpen}>
      <SheetContent side="right" className="flex w-full flex-col border-l-0 bg-[#F7F6F2] p-0 sm:max-w-md">
        <div className="border-b border-[#C5C8CC]/60 px-6 py-5">
          <SheetTitle className="font-display text-3xl font-normal">Your bag</SheetTitle>
          <SheetDescription className="text-sm text-foreground/60">{bagCount} {bagCount === 1 ? 'piece' : 'pieces'}</SheetDescription>
        </div>
        {bag.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <p className="font-display text-2xl">Nothing packed yet.</p>
            <p className="text-sm text-foreground/60">Start with a base layer. Everything else follows.</p>
            <button onClick={() => go('/collection/women')} className="h-12 bg-[#252729] px-8 text-[12px] uppercase tracking-[0.2em] text-[#F7F6F2]">Shop the season</button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-[#C5C8CC]/50 overflow-y-auto px-6">
              {bag.map((l, i) => {
                const p = bySlug(l.slug)!;
                const v = p.variants.find((x) => x.name === l.color) ?? p.variants[0];
                return (
                  <li key={`${l.slug}-${l.size}-${l.color}`} className="flex gap-4 py-5" data-testid={`row-drawer-${i}`}>
                    <button onClick={() => go(`/product/${p.slug}`)} className="w-20 shrink-0" aria-label={`View ${p.name}`}>
                      <Photo src={v.image} alt="" className="aspect-square" />
                    </button>
                    <div className="flex flex-1 flex-col">
                      <div className="flex justify-between gap-2">
                        <p className="font-display text-lg leading-tight">{p.name}</p>
                        <p className="text-sm tabular-nums">{money(p.price * l.qty)}</p>
                      </div>
                      <p className="mt-1 text-xs text-foreground/60">{l.color} · {l.size}</p>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center border border-[#C5C8CC]">
                          <button aria-label="Decrease quantity" onClick={() => setQty(i, l.qty - 1)} className="flex h-10 w-10 items-center justify-center"><Minus className="h-3.5 w-3.5" /></button>
                          <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">{l.qty}</span>
                          <button aria-label="Increase quantity" onClick={() => setQty(i, l.qty + 1)} className="flex h-10 w-10 items-center justify-center"><Plus className="h-3.5 w-3.5" /></button>
                        </div>
                        <button onClick={() => removeLine(i)} className="min-h-10 text-xs underline underline-offset-4 text-foreground/70 hover:text-foreground">Remove</button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="space-y-3 border-t border-[#C5C8CC]/60 bg-[#E9E3D9]/50 px-6 py-6">
              <div className="flex justify-between text-sm"><span>Subtotal</span><span className="tabular-nums" data-testid="text-drawer-subtotal">{money(subtotal)}</span></div>
              <button onClick={() => go('/checkout')} className="h-12 w-full bg-[#252729] text-[12px] uppercase tracking-[0.2em] text-[#F7F6F2] transition-colors hover:bg-[#263B35]" data-testid="button-drawer-checkout">Checkout</button>
              <button onClick={() => go('/bag')} className="h-12 w-full border border-[#252729] text-[12px] uppercase tracking-[0.2em]" data-testid="button-drawer-bag">View bag</button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Footer() {
  const cols = [
    { h: 'Shop', l: [['/collection/women', 'Women'], ['/collection/men', 'Men'], ['/collection/ski', 'Ski Collection'], ['/collection/equipment', 'Ski Equipment'], ['/search', 'Search all']] },
    { h: 'Client care', l: [['/shipping', 'Shipping & returns'], ['/size-guide', 'Size guide'], ['/bag', 'Shopping bag'], ['/wishlist', 'Wishlist']] },
    { h: 'House', l: [['/about', 'About ALIGN'], ['/privacy', 'Privacy']] },
  ];
  return (
    <footer className="mt-24 bg-[#263B35] text-[#F7F6F2]">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-10 md:py-20">
        <div>
          <Wordmark light className="text-3xl" />
          <p className="mt-6 max-w-xs font-display text-2xl italic leading-snug text-[#E9E3D9]">Dressed for the descent, and everything after.</p>
        </div>
        {cols.map((c) => (
          <div key={c.h}>
            <p className="eyebrow mb-5 text-[#C9DCEC]">{c.h}</p>
            <ul className="space-y-1">
              {c.l.map(([h, t]) => (
                <li key={h}><Link href={h} className="link-line inline-block py-1.5 text-sm text-[#F7F6F2]/85 hover:text-[#F7F6F2]">{t}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 border-t border-[#F7F6F2]/15 px-5 py-6 text-xs text-[#F7F6F2]/60 md:flex-row md:px-10">
        <span>ALIGN Winter Atelier · Prices in KWD</span>
        <span>Season 01 · Alpine to Après</span>
      </div>
    </footer>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  return (
    <div className="grain flex min-h-[100dvh] flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[#252729] focus:px-4 focus:py-2 focus:text-[#F7F6F2]">Skip to content</a>
      <Header />
      <main id="main" className={cn('flex-1', loc === '/' ? '' : 'pt-16 md:pt-[104px]')}>{children}</main>
      <Footer />
      <BagDrawer />
    </div>
  );
}
