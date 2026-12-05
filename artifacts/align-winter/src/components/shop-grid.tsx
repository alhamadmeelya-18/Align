import { useMemo, useState } from 'react';
import { useLocation, useSearch } from 'wouter';
import { SlidersHorizontal, X } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { ProductCard } from '@/components/product-card';
import { products, money, type Product } from '@/data/products';
import { collections, type CollectionKey } from '@/lib/site';
import { cn } from '@/lib/utils';

const SORTS = [
  ['featured', 'Featured'],
  ['price-asc', 'Price, low to high'],
  ['price-desc', 'Price, high to low'],
  ['name', 'Name, A to Z'],
] as const;

const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];
const sizeRank = (s: string) => {
  const i = SIZE_ORDER.indexOf(s);
  return i >= 0 ? i : 100 + (parseFloat(s) || 0);
};

function toggleList(list: string[], v: string) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

export function ShopGrid({ base, collection, showCategory }: { base: Product[]; collection?: CollectionKey; showCategory?: boolean }) {
  const search = useSearch();
  const [loc, navigate] = useLocation();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const [open, setOpen] = useState(false);

  const q = params.get('q') ?? '';
  const cats = params.getAll('cat');
  const types = params.getAll('type');
  const sizes = params.getAll('size');
  const colors = params.getAll('color');
  const min = params.get('min') ?? '';
  const max = params.get('max') ?? '';
  const sort = params.get('sort') ?? 'featured';

  const update = (fn: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(search);
    fn(next);
    const s = next.toString();
    navigate(`${loc}${s ? `?${s}` : ''}`, { replace: true });
  };
  const setList = (key: string, values: string[]) => update((p) => { p.delete(key); values.forEach((v) => p.append(key, v)); });
  const setOne = (key: string, v: string) => update((p) => (v ? p.set(key, v) : p.delete(key)));

  const facets = useMemo(() => {
    const t = new Set<string>(), s = new Set<string>(), c = new Map<string, string>();
    base.forEach((p) => { t.add(p.type); p.sizes.forEach((x) => s.add(x)); p.variants.forEach((v) => c.set(v.name, v.hex)); });
    return { types: [...t].sort(), sizes: [...s].sort((a, b) => sizeRank(a) - sizeRank(b)), colors: [...c.entries()] };
  }, [base]);

  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    let r = base.filter((p) => {
      if (words.length) {
        const hay = [p.name, p.type, p.description, ...p.categories, ...p.variants.map((v) => v.name), ...p.details].join(' ').toLowerCase();
        if (!words.every((w) => hay.includes(w))) return false;
      }
      if (cats.length && !cats.some((c) => p.categories.includes(c as CollectionKey))) return false;
      if (types.length && !types.includes(p.type)) return false;
      if (sizes.length && !p.sizes.some((s) => sizes.includes(s))) return false;
      if (colors.length && !p.variants.some((v) => colors.includes(v.name))) return false;
      if (min && p.price < Number(min)) return false;
      if (max && p.price > Number(max)) return false;
      return true;
    });
    if (sort === 'price-asc') r = [...r].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') r = [...r].sort((a, b) => b.price - a.price);
    if (sort === 'name') r = [...r].sort((a, b) => a.name.localeCompare(b.name));
    return r;
  }, [base, q, cats.join(), types.join(), sizes.join(), colors.join(), min, max, sort]);

  const activeCount = cats.length + types.length + sizes.length + colors.length + (min ? 1 : 0) + (max ? 1 : 0);
  const clearAll = () => update((p) => ['cat', 'type', 'size', 'color', 'min', 'max'].forEach((k) => p.delete(k)));

  const chip = (on: boolean) => cn('min-h-10 border px-3 text-[13px] capitalize transition-colors', on ? 'border-[#252729] bg-[#252729] text-[#F7F6F2]' : 'border-[#C5C8CC] hover:border-[#252729]');

  const panel = (
    <div className="space-y-8">
      {showCategory && (
        <fieldset>
          <legend className="eyebrow mb-3">Collection</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(collections) as CollectionKey[]).map((c) => (
              <button key={c} type="button" aria-pressed={cats.includes(c)} onClick={() => setList('cat', toggleList(cats, c))} className={chip(cats.includes(c))} data-testid={`filter-cat-${c}`}>{collections[c].title}</button>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="eyebrow mb-3">Type</legend>
        <div className="flex flex-wrap gap-2">
          {facets.types.map((t) => (
            <button key={t} type="button" aria-pressed={types.includes(t)} onClick={() => setList('type', toggleList(types, t))} className={chip(types.includes(t))} data-testid={`filter-type-${t}`}>{t}</button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-3">Size</legend>
        <div className="flex flex-wrap gap-2">
          {facets.sizes.map((s) => (
            <button key={s} type="button" aria-pressed={sizes.includes(s)} onClick={() => setList('size', toggleList(sizes, s))} className={cn(chip(sizes.includes(s)), 'min-w-11')} data-testid={`filter-size-${s}`}>{s}</button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-3">Colour</legend>
        <div className="flex flex-wrap gap-1">
          {facets.colors.map(([n, hex]) => (
            <button key={n} type="button" aria-pressed={colors.includes(n)} onClick={() => setList('color', toggleList(colors, n))} className={cn('flex min-h-10 items-center gap-2 rounded-full border px-3 text-[13px]', colors.includes(n) ? 'border-[#252729]' : 'border-transparent hover:border-[#C5C8CC]')} data-testid={`filter-color-${n}`}>
              <span className="h-4 w-4 rounded-full ring-1 ring-black/10" style={{ background: hex }} />{n}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-3">Price (KWD)</legend>
        <div className="flex items-center gap-3">
          <label className="sr-only" htmlFor="pmin">Minimum price</label>
          <input id="pmin" type="number" min={0} inputMode="decimal" placeholder="Min" value={min} onChange={(e) => setOne('min', e.target.value)} className="h-11 w-full border border-[#C5C8CC] bg-transparent px-3 text-sm" data-testid="input-price-min" />
          <span aria-hidden>to</span>
          <label className="sr-only" htmlFor="pmax">Maximum price</label>
          <input id="pmax" type="number" min={0} inputMode="decimal" placeholder="Max" value={max} onChange={(e) => setOne('max', e.target.value)} className="h-11 w-full border border-[#C5C8CC] bg-transparent px-3 text-sm" data-testid="input-price-max" />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {[[0, 25], [25, 60], [60, 150], [150, 0]].map(([a, b]) => (
            <button key={`${a}-${b}`} type="button" onClick={() => update((p) => { a ? p.set('min', String(a)) : p.delete('min'); b ? p.set('max', String(b)) : p.delete('max'); })} className="min-h-10 border border-[#C5C8CC] px-3 text-[12px] hover:border-[#252729]">
              {b ? (a ? `${a} to ${b}` : `Under ${b}`) : `${a} and above`}
            </button>
          ))}
        </div>
      </fieldset>
      {activeCount > 0 && <button type="button" onClick={clearAll} className="min-h-11 text-sm underline underline-offset-4" data-testid="button-clear-filters">Clear all filters</button>}
    </div>
  );

  return (
    <section className="mx-auto max-w-[1440px] px-5 md:px-10">
      <div className="sticky top-16 z-20 -mx-5 mb-6 flex items-center justify-between gap-3 border-y border-[#C5C8CC]/50 bg-[#F7F6F2]/95 px-5 py-2 backdrop-blur md:top-[104px] md:-mx-10 md:px-10">
        <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-11 items-center gap-2 text-[13px] lg:hidden" data-testid="button-open-filters">
          <SlidersHorizontal className="h-4 w-4" /> Filter{activeCount ? ` (${activeCount})` : ''}
        </button>
        <p className="hidden text-[13px] text-foreground/70 lg:block" aria-live="polite" data-testid="text-result-count">{results.length} {results.length === 1 ? 'piece' : 'pieces'}</p>
        <label className="flex items-center gap-2 text-[13px]">
          <span className="text-foreground/70">Sort</span>
          <select value={sort} onChange={(e) => setOne('sort', e.target.value === 'featured' ? '' : e.target.value)} className="h-11 cursor-pointer bg-transparent pr-1 font-medium outline-none" data-testid="select-sort">
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      </div>

      {activeCount > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {[...cats.map((v) => ['cat', v, collections[v as CollectionKey]?.title ?? v]), ...types.map((v) => ['type', v, v]), ...sizes.map((v) => ['size', v, `Size ${v}`]), ...colors.map((v) => ['color', v, v])].map(([k, v, l]) => (
            <button key={`${k}${v}`} onClick={() => setList(k, params.getAll(k).filter((x) => x !== v))} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#C9DCEC]/60 px-3 text-[12px] capitalize" aria-label={`Remove filter ${l}`}>
              {l}<X className="h-3 w-3" />
            </button>
          ))}
          {(min || max) && <button onClick={() => update((p) => { p.delete('min'); p.delete('max'); })} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#C9DCEC]/60 px-3 text-[12px]" aria-label="Remove price filter">{money(Number(min || 0))} to {max ? money(Number(max)) : 'any'}<X className="h-3 w-3" /></button>}
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block" aria-label="Filters"><div className="sticky top-[180px]">{panel}</div></aside>
        <div>
          {results.length === 0 ? (
            <div className="flex flex-col items-start gap-4 border border-dashed border-[#C5C8CC] bg-[#E9E3D9]/40 px-8 py-16">
              <p className="font-display text-3xl">Nothing matches, yet.</p>
              <p className="max-w-md text-sm text-foreground/70">{q ? `We could not find "${q}" with these filters.` : 'Try loosening a filter or two.'} Our full winter edit is {products.length} pieces deep.</p>
              {activeCount > 0 && <button onClick={clearAll} className="h-11 bg-[#252729] px-6 text-[12px] uppercase tracking-[0.2em] text-[#F7F6F2]">Clear filters</button>}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 md:gap-y-12">
              {results.map((p, i) => <ProductCard key={p.slug} product={p} priority={i < 3} />)}
            </div>
          )}
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="max-h-[88dvh] overflow-y-auto rounded-t-2xl border-0 bg-[#F7F6F2] px-6 pb-28 pt-8">
          <SheetTitle className="mb-1 font-display text-3xl font-normal">Filter</SheetTitle>
          <SheetDescription className="mb-6 text-sm text-foreground/60">{collection ? collections[collection].title : 'All pieces'}</SheetDescription>
          {panel}
          <div className="fixed inset-x-0 bottom-0 border-t border-[#C5C8CC]/60 bg-[#F7F6F2] p-4">
            <button onClick={() => setOpen(false)} className="h-12 w-full bg-[#252729] text-[12px] uppercase tracking-[0.2em] text-[#F7F6F2]" data-testid="button-apply-filters">Show {results.length} pieces</button>
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
}
