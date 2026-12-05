import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'wouter';
import { Minus, Plus, Truck, RotateCcw, Ruler } from 'lucide-react';
import { Link } from 'wouter';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { BackButton, Photo } from '@/components/primitives';
import { ColorPicker, ProductCard, SizePicker, WishButton } from '@/components/product-card';
import { products, money } from '@/data/products';
import { bySlug, useStore } from '@/lib/store';
import { collections, useMeta } from '@/lib/site';
import { useToast } from '@/hooks/use-toast';
import NotFound from '@/pages/not-found';
import { cn } from '@/lib/utils';

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = bySlug(slug);
  useMeta(product?.name ?? 'Not found', product ? `${product.name}, ${money(product.price)}. ${product.description}` : 'This piece could not be found.');
  const { addToBag, setBagOpen } = useStore();
  const { toast } = useToast();
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [sizeError, setSizeError] = useState(false);

  useEffect(() => {
    if (!product) return;
    setColor(product.variants[0]?.name ?? '');
    setSize(product.sizes.length === 1 ? product.sizes[0] : '');
    setQty(1);
    setImg(0);
    setSizeError(false);
  }, [product]);

  const related = useMemo(() => {
    if (!product) return [];
    const score = (p: typeof product) => (p.type === product.type ? 2 : 0) + p.categories.filter((c) => product.categories.includes(c)).length;
    return products.filter((p) => p.slug !== product.slug).map((p) => [score(p), p] as const).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]).slice(0, 4).map(([, p]) => p);
  }, [product]);

  if (!product) return <NotFound />;
  const primary = product.categories[0];
  const gallery = product.variants;
  const current = gallery[img] ?? gallery[0];

  const add = () => {
    if (!size) { setSizeError(true); return; }
    addToBag({ slug: product.slug, size, color, qty });
    toast({ title: 'Added to bag', description: `${qty} x ${product.name}, ${color}, ${size}` });
    setBagOpen(true);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 md:px-10">
      <div className="flex items-center justify-between">
        <BackButton fallback={`/collection/${primary}`} />
        <nav aria-label="Breadcrumb" className="hidden text-[12px] text-foreground/60 md:block">
          <Link href="/" className="hover:text-foreground">Home</Link> / <Link href={`/collection/${primary}`} className="hover:text-foreground">{collections[primary].title}</Link> / <span className="text-foreground">{product.name}</span>
        </nav>
      </div>

      <div className="grid gap-10 pt-4 md:grid-cols-12 md:gap-14">
        <div className="md:col-span-7">
          <div className="relative">
            <Photo key={current.image} src={current.image} alt={`${product.name} in ${current.name}`} eager className="aspect-square bg-[#EFEDE7]" />
          </div>
          {gallery.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3 md:grid-cols-5">
              {gallery.map((v, i) => (
                <button key={v.name} onClick={() => { setImg(i); setColor(v.name); }} aria-label={`Show ${v.name}`} aria-pressed={i === img} className={cn('border-2 transition-colors', i === img ? 'border-[#252729]' : 'border-transparent')}>
                  <Photo src={v.image} alt="" className="aspect-square bg-[#EFEDE7]" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-5">
          <div className="md:sticky md:top-[124px]">
            <p className="eyebrow mb-3 capitalize text-[#263B35]">{product.type}</p>
            <div className="flex items-start justify-between gap-4">
              <h1 className="font-display text-4xl leading-[1] md:text-5xl" data-testid="text-product-name">{product.name}</h1>
              <WishButton slug={product.slug} name={product.name} className="shrink-0 border border-[#C5C8CC]" />
            </div>
            <p className="mt-4 text-lg tabular-nums" data-testid="text-product-price">{money(product.price)}</p>
            <p className="mt-6 leading-relaxed text-foreground/75">{product.description}</p>

            <div className="mt-8 space-y-7 border-t border-[#C5C8CC]/60 pt-7">
              <div>
                <p className="eyebrow mb-3">Colour · <span className="normal-case tracking-normal text-foreground/70">{color}</span></p>
                <ColorPicker product={product} value={color} onChange={(c) => { setColor(c); setImg(Math.max(0, gallery.findIndex((v) => v.name === c))); }} idPrefix="pdp" />
              </div>
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <p className="eyebrow">Size</p>
                  <Link href="/size-guide" className="inline-flex min-h-10 items-center gap-1.5 text-[12px] underline underline-offset-4"><Ruler className="h-3.5 w-3.5" /> Size guide</Link>
                </div>
                <SizePicker sizes={product.sizes} value={size} onChange={(s) => { setSize(s); setSizeError(false); }} idPrefix="pdp" />
                {sizeError && <p role="alert" className="mt-2 text-sm text-[hsl(4_58%_40%)]">Please choose a size.</p>}
              </div>
              <div className="flex gap-3">
                <div className="flex items-center border border-[#C5C8CC]">
                  <button aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-12 w-12 items-center justify-center" data-testid="button-qty-minus"><Minus className="h-4 w-4" /></button>
                  <span className="w-8 text-center tabular-nums" aria-live="polite" data-testid="text-qty">{qty}</span>
                  <button aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(10, q + 1))} className="flex h-12 w-12 items-center justify-center" data-testid="button-qty-plus"><Plus className="h-4 w-4" /></button>
                </div>
                <button onClick={add} className="h-12 flex-1 bg-[#252729] text-[12px] uppercase tracking-[0.22em] text-[#F7F6F2] transition-colors hover:bg-[#263B35] active:scale-[0.99]" data-testid="button-add-to-bag">
                  Add to bag · {money(product.price * qty)}
                </button>
              </div>
              <ul className="space-y-2 text-[13px] text-foreground/70">
                <li className="flex items-center gap-2"><Truck className="h-4 w-4" /> Delivery estimate shown in your bag</li>
                <li className="flex items-center gap-2"><RotateCcw className="h-4 w-4" /> Final returns terms will be confirmed before launch</li>
              </ul>
            </div>

            <Accordion type="multiple" defaultValue={['details']} className="mt-8 border-t border-[#C5C8CC]/60">
              <AccordionItem value="details" className="border-[#C5C8CC]/60">
                <AccordionTrigger className="font-display text-xl font-normal hover:no-underline">Details & materials</AccordionTrigger>
                <AccordionContent>
                  <ul className="list-disc space-y-1.5 pl-5 text-foreground/75">{product.details.map((d) => <li key={d}>{d}</li>)}</ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="ship" className="border-[#C5C8CC]/60">
                <AccordionTrigger className="font-display text-xl font-normal hover:no-underline">Delivery & returns</AccordionTrigger>
                <AccordionContent className="text-foreground/75">Kuwait delivery in 1 to 3 working days, GCC in 3 to 6. <Link href="/shipping" className="underline underline-offset-4">Full shipping policy</Link>.</AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-24 border-t border-[#C5C8CC]/60 pt-12">
          <h2 id="related" className="mb-8 font-display text-4xl">Wear it with</h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5">
            {related.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
