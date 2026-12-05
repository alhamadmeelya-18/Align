import { useMemo } from 'react';
import { Link, useParams } from 'wouter';
import { BackButton, Photo } from '@/components/primitives';
import { ShopGrid } from '@/components/shop-grid';
import { products } from '@/data/products';
import { collections, isCollection, useMeta, type CollectionKey } from '@/lib/site';
import NotFound from '@/pages/not-found';
import { cn } from '@/lib/utils';

export default function CollectionPage() {
  const { collection } = useParams<{ collection: string }>();
  const valid = isCollection(collection);
  const c = valid ? collections[collection] : null;
  useMeta(c?.title ?? 'Not found', c?.blurb ?? 'This collection does not exist.');
  const base = useMemo(() => (valid ? products.filter((p) => p.categories.includes(collection as CollectionKey)) : []), [collection, valid]);
  if (!c) return <NotFound />;

  return (
    <div>
      <section className="mx-auto max-w-[1440px] px-5 md:px-10">
        <BackButton fallback="/" className="mt-2" />
        <div className="grid items-end gap-8 pb-10 pt-4 md:grid-cols-12 md:pb-14">
          <div className="md:col-span-6">
            <p className="eyebrow mb-4 text-[#263B35]">{c.kicker}</p>
            <h1 className="font-display text-[clamp(3rem,8vw,7rem)] leading-[0.9]">{c.title}</h1>
            <p className="mt-6 max-w-md leading-relaxed text-foreground/75">{c.blurb}</p>
          </div>
          <div className="hidden md:col-span-6 md:block">
            <Photo src={c.image()} alt={`${c.title} campaign`} className="aspect-[16/9]" eager />
          </div>
        </div>
        <nav aria-label="Collections" className="-mx-5 mb-2 flex gap-2 overflow-x-auto px-5 pb-4 md:mx-0 md:px-0">
          {(Object.keys(collections) as CollectionKey[]).map((k) => (
            <Link key={k} href={`/collection/${k}`} aria-current={k === collection ? 'page' : undefined} className={cn('inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-[13px]', k === collection ? 'border-[#263B35] bg-[#263B35] text-[#F7F6F2]' : 'border-[#C5C8CC] hover:border-[#252729]')}>
              {collections[k].title}
            </Link>
          ))}
        </nav>
      </section>
      <ShopGrid key={collection} base={base} collection={collection as CollectionKey} />
    </div>
  );
}
