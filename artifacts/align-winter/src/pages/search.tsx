import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useSearch } from 'wouter';
import { Search as SearchIcon } from 'lucide-react';
import { BackButton } from '@/components/primitives';
import { ShopGrid } from '@/components/shop-grid';
import { products } from '@/data/products';
import { useMeta } from '@/lib/site';

const SUGGEST = ['jacket', 'base layer', 'leggings', 'goggles', 'set', 'helmet'];

export default function SearchPage() {
  const search = useSearch();
  const [loc, navigate] = useLocation();
  const q = new URLSearchParams(search).get('q') ?? '';
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  useMeta(q ? `Search: ${q}` : 'Search', 'Search the full ALIGN winter edit by name, type, size, colour and price.');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams(search);
    text.trim() ? p.set('q', text.trim()) : p.delete('q');
    navigate(`${loc}?${p.toString()}`);
  };

  return (
    <div>
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <BackButton fallback="/" />
        <h1 className="mt-4 font-display text-5xl md:text-7xl">Search</h1>
        <form onSubmit={submit} role="search" className="mt-8 flex items-center gap-3 border-b border-[#252729] pb-2">
          <SearchIcon className="h-5 w-5 text-foreground/60" aria-hidden />
          <label htmlFor="search-page" className="sr-only">Search products</label>
          <input id="search-page" value={text} onChange={(e) => setText(e.target.value)} placeholder="What are you packing?" className="h-14 flex-1 bg-transparent font-display text-3xl outline-none placeholder:text-foreground/35" data-testid="input-search-page" />
          <button type="submit" className="eyebrow h-11 px-2">Search</button>
        </form>
        <div className="mb-10 mt-4 flex flex-wrap gap-2">
          {SUGGEST.map((s) => (
            <button key={s} onClick={() => navigate(`/search?q=${encodeURIComponent(s)}`)} className="min-h-10 rounded-full bg-[#E9E3D9] px-4 text-[13px] hover:bg-[#C9DCEC]">{s}</button>
          ))}
        </div>
      </div>
      <ShopGrid base={products} showCategory />
    </div>
  );
}
