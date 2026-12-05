import { useState } from 'react';
import { Link } from 'wouter';
import { Heart, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Photo } from '@/components/primitives';
import { useStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';
import { money, type Product } from '@/data/products';
import { cn } from '@/lib/utils';

export function WishButton({ slug, name, className }: { slug: string; name: string; className?: string }) {
  const { isWished, toggleWish } = useStore();
  const on = isWished(slug);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWish(slug); }}
      className={cn('inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F7F6F2]/85 backdrop-blur transition-transform active:scale-90', className)}
      data-testid={`button-wish-${slug}`}
    >
      <Heart className={cn('h-[18px] w-[18px] transition-colors', on ? 'fill-[#263B35] text-[#263B35]' : 'text-[#252729]')} />
    </button>
  );
}

export function SizePicker({ sizes, value, onChange, idPrefix }: { sizes: string[]; value: string; onChange: (s: string) => void; idPrefix: string }) {
  return (
    <div role="radiogroup" aria-label="Size" className="flex flex-wrap gap-2">
      {sizes.map((s) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={value === s}
          onClick={() => onChange(s)}
          className={cn('h-11 min-w-12 border px-3 text-sm transition-colors', value === s ? 'border-[#252729] bg-[#252729] text-[#F7F6F2]' : 'border-[#C5C8CC] hover:border-[#252729]')}
          data-testid={`${idPrefix}-size-${s}`}
        >
          {s}
        </button>
      ))}
    </div>
  );
}

export function ColorPicker({ product, value, onChange, idPrefix }: { product: Product; value: string; onChange: (c: string) => void; idPrefix: string }) {
  return (
    <div role="radiogroup" aria-label="Colour" className="flex flex-wrap gap-2">
      {product.variants.map((v) => (
        <button
          key={v.name}
          type="button"
          role="radio"
          aria-checked={value === v.name}
          aria-label={v.name}
          title={v.name}
          onClick={() => onChange(v.name)}
          className={cn('flex h-11 w-11 items-center justify-center rounded-full border transition-colors', value === v.name ? 'border-[#252729]' : 'border-transparent hover:border-[#C5C8CC]')}
          data-testid={`${idPrefix}-color-${v.name.toLowerCase().replace(/\s+/g, '-')}`}
        >
          <span className="h-7 w-7 rounded-full ring-1 ring-black/10" style={{ background: v.hex }} />
        </button>
      ))}
    </div>
  );
}

function QuickAdd({ product, open, onOpenChange }: { product: Product; open: boolean; onOpenChange: (v: boolean) => void }) {
  const { addToBag, setBagOpen } = useStore();
  const { toast } = useToast();
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : '');
  const [color, setColor] = useState(product.variants[0]?.name ?? '');
  const v = product.variants.find((x) => x.name === color) ?? product.variants[0];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl gap-0 overflow-hidden rounded-none border-0 bg-[#F7F6F2] p-0 sm:grid sm:grid-cols-2">
        <Photo src={v.image} alt={`${product.name} in ${v.name}`} className="hidden aspect-square self-center sm:block" />
        <div className="flex flex-col gap-5 p-6 md:p-8">
          <div>
            <DialogTitle className="font-display text-3xl font-normal leading-tight">{product.name}</DialogTitle>
            <DialogDescription className="mt-1 text-base text-foreground tabular-nums">{money(product.price)}</DialogDescription>
          </div>
          <div>
            <p className="eyebrow mb-2">Colour · <span className="normal-case tracking-normal text-foreground/70">{color}</span></p>
            <ColorPicker product={product} value={color} onChange={setColor} idPrefix="quick" />
          </div>
          <div>
            <p className="eyebrow mb-2">Size</p>
            <SizePicker sizes={product.sizes} value={size} onChange={setSize} idPrefix="quick" />
          </div>
          <button
            disabled={!size}
            onClick={() => {
              addToBag({ slug: product.slug, size, color, qty: 1 });
              onOpenChange(false);
              toast({ title: 'Added to bag', description: `${product.name}, ${color}, ${size}` });
              setBagOpen(true);
            }}
            className="mt-auto h-12 bg-[#252729] text-[12px] uppercase tracking-[0.2em] text-[#F7F6F2] transition-colors hover:bg-[#263B35] disabled:cursor-not-allowed disabled:bg-[#C5C8CC] disabled:text-[#252729]"
            data-testid="button-quick-add-confirm"
          >
            {size ? 'Add to bag' : 'Select a size'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const [hover, setHover] = useState<number>(0);
  const [quick, setQuick] = useState(false);
  const img = product.variants[hover]?.image ?? product.variants[0]?.image;
  return (
    <article className="group relative" data-testid={`card-product-${product.slug}`}>
      <div className="relative">
      <Link href={`/product/${product.slug}`} className="block" aria-label={`${product.name}, ${money(product.price)}`}>
        <Photo src={img} alt={product.name} eager={priority} className="aspect-square bg-[#EFEDE7]" imgClassName="img-zoom" />
      </Link>
      <WishButton slug={product.slug} name={product.name} className="absolute right-2 top-2" />
      <button
        type="button"
        onClick={() => setQuick(true)}
        aria-label={`Quick add ${product.name}`}
        className="inline-flex h-11 w-full items-center justify-center gap-1.5 border-b border-[#C5C8CC]/60 bg-[#E9E3D9] px-3 text-[10px] uppercase tracking-[0.13em] transition-all md:absolute md:bottom-3 md:right-2 md:w-auto md:translate-y-2 md:rounded-full md:border-0 md:bg-[#F7F6F2]/90 md:px-4 md:opacity-0 md:backdrop-blur md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
        data-testid={`button-quick-${product.slug}`}
      >
        <Plus className="h-3.5 w-3.5" /> Quick add
      </button>
      </div>
      <div className="flex min-h-28 flex-col pt-3">
        <div className="flex flex-col items-start justify-between gap-1 sm:flex-row sm:gap-3">
          <Link href={`/product/${product.slug}`} className="font-display text-[19px] leading-tight hover:underline underline-offset-4">{product.name}</Link>
          <span className="shrink-0 pt-0.5 text-sm tabular-nums" data-testid={`text-price-${product.slug}`}>{money(product.price)}</span>
        </div>
        <div className="mt-1.5 flex items-center gap-1.5">
          {product.variants.map((v, i) => (
            <button key={v.name} type="button" aria-label={`Preview ${v.name}`} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onClick={() => setHover(i)} className="flex h-6 w-6 items-center justify-center">
              <span className={cn('h-3 w-3 rounded-full ring-1 ring-black/10', hover === i && 'ring-2 ring-[#252729] ring-offset-1')} style={{ background: v.hex }} />
            </button>
          ))}
          <span className="ml-1 text-xs capitalize text-foreground/60">{product.type}</span>
        </div>
      </div>
      {quick && <QuickAdd product={product} open={quick} onOpenChange={setQuick} />}
    </article>
  );
}
