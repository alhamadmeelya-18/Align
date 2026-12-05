import { Link } from 'wouter';
import { BackButton, PageHead } from '@/components/primitives';
import { ProductCard } from '@/components/product-card';
import { bySlug, useStore } from '@/lib/store';
import { useMeta } from '@/lib/site';

export default function WishlistPage() {
  const { wishlist } = useStore();
  useMeta('Wishlist', 'Pieces you have saved from the ALIGN winter edit.');
  const items = wishlist.map(bySlug).filter((p): p is NonNullable<typeof p> => !!p);
  return (
    <div>
      <div className="mx-auto max-w-[1440px] px-5 md:px-10"><BackButton fallback="/" /></div>
      <PageHead eyebrow={`${items.length} saved`} title="Wishlist" />
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {items.length === 0 ? (
          <div className="border border-dashed border-[#C5C8CC] bg-[#E9E3D9]/40 px-8 py-20 text-center">
            <p className="font-display text-3xl">Nothing saved yet.</p>
            <p className="mx-auto mt-3 max-w-sm text-sm text-foreground/70">Tap the heart on any piece to keep it here. Your list stays on this device.</p>
            <Link href="/collection/women" className="mt-8 inline-flex h-12 items-center bg-[#252729] px-8 text-[12px] uppercase tracking-[0.2em] text-[#F7F6F2]">Browse the edit</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5">
            {items.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
