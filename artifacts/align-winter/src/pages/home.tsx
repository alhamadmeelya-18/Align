import { Link } from 'wouter';
import { ArrowRight } from 'lucide-react';
import { Photo, Reveal } from '@/components/primitives';
import { ProductCard } from '@/components/product-card';
import { asset, products } from '@/data/products';
import { collections, useMeta, type CollectionKey } from '@/lib/site';

export default function Home() {
  useMeta('', 'ALIGN is accessible-premium winter activewear: fitted sets, ski layers and equipment for the move from alpine slope to après-ski.');
  const featured = products.filter((p) => p.categories.includes('women')).slice(0, 4);
  const cards: CollectionKey[] = ['women', 'men', 'ski'];
  const gear = products.filter((p) => p.categories.includes('equipment')).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative h-[100dvh] min-h-[620px] overflow-hidden bg-[#252729] text-[#F7F6F2]">
        <Photo src={asset('images/campaign-hero.jpg')} alt="Model in a fitted ALIGN winter set on a snowy alpine terrace" eager className="absolute inset-0 h-full bg-[#263B35]" imgClassName="slowzoom object-[74%_top]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#252729]/75 via-[#252729]/10 to-[#252729]/35" />
        <div className="relative mx-auto flex h-full max-w-[1440px] flex-col justify-end px-5 pb-14 md:px-10 md:pb-20">
          <p className="eyebrow rise mb-5 text-[#C9DCEC]" style={{ animationDelay: '200ms' }}>Winter 01 · Alpine to Après</p>
          <h1 className="rise font-display text-[clamp(3.4rem,10vw,9.5rem)] leading-[0.88]" style={{ animationDelay: '350ms' }}>
            Move with<br /><em className="font-light">the season.</em>
          </h1>
          <div className="rise mt-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between" style={{ animationDelay: '550ms' }}>
            <p className="max-w-sm text-[15px] leading-relaxed text-[#F7F6F2]/85">Close-cut activewear and quiet outerwear for the hours between first chair and the last table on the terrace.</p>
            <Link href="/collection/women" className="group inline-flex h-14 items-center justify-center gap-3 self-start bg-[#F7F6F2] px-10 text-[12px] font-semibold uppercase tracking-[0.24em] text-[#252729] transition-colors hover:bg-[#C9DCEC]" data-testid="button-shop-now">
              Shop now <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* Intro line */}
      <section className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 md:py-36">
        <Reveal>
          <p className="max-w-5xl font-display text-[clamp(2rem,4.4vw,4rem)] leading-[1.08]">
            Made for the cold, cut for the room you walk into after it. <span className="text-foreground/45">Fitted layers in snow, ice and forest tones, from the lift line to the fireplace.</span>
          </p>
        </Reveal>
      </section>

      {/* Collections */}
      <section aria-labelledby="shop-by" className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="mb-10 flex items-end justify-between">
          <h2 id="shop-by" className="font-display text-4xl md:text-5xl">Shop by collection</h2>
          <Link href="/search" className="link-line hidden text-[13px] md:inline">View everything</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-12 md:gap-6">
          {cards.map((c, i) => (
            <Reveal key={c} delay={i * 120} className={i === 0 ? 'md:col-span-6' : 'md:col-span-3'}>
              <Link href={`/collection/${c}`} className="group relative block overflow-hidden" data-testid={`card-collection-${c}`}>
                <Photo src={collections[c].image()} alt={`${collections[c].title} campaign`} className={i === 0 ? 'aspect-[4/5] md:aspect-[5/6]' : 'aspect-[4/5] md:aspect-[3/5]'} imgClassName="img-zoom" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#252729]/60 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-[#F7F6F2]">
                  <div>
                    <p className="eyebrow mb-2 text-[#C9DCEC]">{String(i + 1).padStart(2, '0')} · {collections[c].kicker}</p>
                    <h3 className="font-display text-4xl">{collections[c].title}</h3>
                  </div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#F7F6F2]/60 transition-colors group-hover:bg-[#F7F6F2] group-hover:text-[#252729]"><ArrowRight className="h-4 w-4" /></span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Editorial */}
      <section aria-labelledby="editorial" className="mt-28 bg-[#E9E3D9] md:mt-40">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-20 md:grid-cols-12 md:px-10 md:py-28">
          <Reveal className="md:col-span-7">
            <Photo src={asset('images/campaign-editorial.jpg')} alt="Alpine editorial: layered winter styling against a snowfield" className="aspect-[4/5] md:aspect-[6/5]" />
          </Reveal>
          <div className="md:col-span-5 md:pl-8">
            <Reveal>
              <p className="eyebrow mb-6 text-[#263B35]">The Winter Campaign</p>
              <h2 id="editorial" className="font-display text-5xl leading-[0.95] md:text-6xl">An alpine<br /><em>point of view.</em></h2>
              <p className="mt-8 max-w-md leading-relaxed text-foreground/75">Fitted sets beneath plush faux fur. Soft thermal layers worn as daywear. Relaxed silhouettes for the hours after the lifts close. A winter wardrobe in snow, ice, and forest, seen through a softly grainy editorial lens.</p>
              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#252729]/15 pt-6 text-sm">
                <div><p className="font-display text-3xl">01</p><p className="text-foreground/60">Winter chapter</p></div>
                <div><p className="font-display text-3xl">2026</p><p className="text-foreground/60">Established</p></div>
                <div><p className="font-display text-3xl">{products.length}</p><p className="text-foreground/60">Pieces</p></div>
              </div>
            </Reveal>
          </div>
        </div>
        <div className="mx-auto max-w-[1440px] px-5 pb-20 md:px-10 md:pb-28">
          <div className="mb-8 flex items-end justify-between">
            <h3 className="font-display text-3xl md:text-4xl">The winter wardrobe</h3>
            <Link href="/collection/women" className="link-line text-[13px]">Shop women</Link>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5">
            {featured.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </div>
      </section>

      {/* Equipment */}
      <section aria-labelledby="equip" className="relative overflow-hidden bg-[#263B35] text-[#F7F6F2]">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 md:grid-cols-2 md:px-10 md:py-28">
          <Reveal className="flex flex-col justify-between">
            <div>
              <p className="eyebrow mb-6 text-[#C9DCEC]">Ski Equipment</p>
              <h2 id="equip" className="font-display text-5xl leading-[0.95] md:text-7xl">The hardware,<br /><em>edited.</em></h2>
              <p className="mt-8 max-w-md leading-relaxed text-[#F7F6F2]/75">Skis, boards, boots, helmets and goggles chosen with the same eye as the clothing. Matte finishes, honest specs, nothing you would leave in the locker.</p>
            </div>
            <div className="mt-10 space-y-2">
              {gear.map((g) => (
                <Link key={g.slug} href={`/product/${g.slug}`} className="group flex min-h-12 items-center justify-between border-b border-[#F7F6F2]/15 py-3">
                  <span className="font-display text-xl">{g.name}</span>
                  <ArrowRight className="h-4 w-4 opacity-60 transition-transform group-hover:translate-x-1" />
                </Link>
              ))}
              <Link href="/collection/equipment" className="group mt-8 inline-flex h-14 items-center gap-3 bg-[#C9DCEC] px-10 text-[12px] font-semibold uppercase tracking-[0.24em] text-[#252729] transition-colors hover:bg-[#F7F6F2]" data-testid="button-shop-equipment">
                Shop equipment <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={150}>
            <Photo src={asset('images/campaign-equipment.jpg')} alt="ALIGN skis, helmet and goggles in the snow" className="aspect-[4/5] bg-[#252729]" />
          </Reveal>
        </div>
      </section>

      {/* Service strip */}
      <section className="mx-auto grid max-w-[1440px] gap-8 px-5 pt-24 md:grid-cols-3 md:px-10">
        {[
          ['/shipping', 'Considered delivery', 'Delivery estimates and returns information, in one place.'],
          ['/size-guide', 'Find your fit', 'Fitted means fitted. Our size guide tells you exactly how.'],
          ['/about', 'The ALIGN house', 'Why we design for the cold, and for after it.'],
        ].map(([h, t, d]) => (
          <Link key={h} href={h} className="group border-t border-[#252729] pt-5">
            <p className="flex items-center justify-between font-display text-2xl">{t}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></p>
            <p className="mt-2 text-sm text-foreground/65">{d}</p>
          </Link>
        ))}
      </section>
    </>
  );
}
