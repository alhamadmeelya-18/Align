import { Link } from 'wouter';
import { Minus, Plus, X } from 'lucide-react';
import { BackButton, PageHead, Photo } from '@/components/primitives';
import { bySlug, useStore } from '@/lib/store';
import { money } from '@/data/products';
import { useMeta } from '@/lib/site';

export const FREE_SHIP = 40;
export const SHIP_FEE = 2.5;

export default function BagPage() {
  const { bag, setQty, removeLine, updateLine, subtotal, toggleWish, isWished } = useStore();
  useMeta('Shopping bag', 'Review the pieces in your ALIGN bag.');
  const shipping = subtotal === 0 || subtotal >= FREE_SHIP ? 0 : SHIP_FEE;

  return (
    <div>
      <div className="mx-auto max-w-[1440px] px-5 md:px-10"><BackButton fallback="/collection/women" label="Continue shopping" /></div>
      <PageHead eyebrow="Your selection" title="Shopping bag" />
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {bag.length === 0 ? (
          <div className="border border-dashed border-[#C5C8CC] bg-[#E9E3D9]/40 px-8 py-20 text-center">
            <p className="font-display text-3xl">Your bag is empty.</p>
            <p className="mx-auto mt-3 max-w-sm text-sm text-foreground/70">It is cold outside. Start with something warm.</p>
            <Link href="/collection/ski" className="mt-8 inline-flex h-12 items-center bg-[#252729] px-8 text-[12px] uppercase tracking-[0.2em] text-[#F7F6F2]">Shop ski collection</Link>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
            <ul className="divide-y divide-[#C5C8CC]/60 border-y border-[#C5C8CC]/60">
              {bag.map((l, i) => {
                const p = bySlug(l.slug)!;
                const v = p.variants.find((x) => x.name === l.color) ?? p.variants[0];
                return (
                  <li key={`${l.slug}-${l.size}-${l.color}`} className="flex gap-4 py-6 md:gap-6" data-testid={`row-bag-${i}`}>
                    <Link href={`/product/${p.slug}`} className="w-28 shrink-0 md:w-40" aria-label={p.name}><Photo src={v.image} alt="" className="aspect-square bg-[#EFEDE7]" /></Link>
                    <div className="flex flex-1 flex-col">
                      <div className="flex justify-between gap-3">
                        <div>
                          <Link href={`/product/${p.slug}`} className="font-display text-2xl leading-tight hover:underline">{p.name}</Link>
                          <p className="mt-1 text-sm text-foreground/60">{money(p.price)} each</p>
                        </div>
                        <button onClick={() => removeLine(i)} aria-label={`Remove ${p.name}`} className="flex h-11 w-11 shrink-0 items-center justify-center hover:bg-[#E9E3D9]" data-testid={`button-remove-${i}`}><X className="h-4 w-4" /></button>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <label className="text-xs text-foreground/60">Colour
                          <select value={l.color} onChange={(e) => updateLine(i, { color: e.target.value })} className="mt-1 block h-11 border border-[#C5C8CC] bg-transparent px-2 text-sm text-foreground">
                            {p.variants.map((x) => <option key={x.name}>{x.name}</option>)}
                          </select>
                        </label>
                        <label className="text-xs text-foreground/60">Size
                          <select value={l.size} onChange={(e) => updateLine(i, { size: e.target.value })} className="mt-1 block h-11 border border-[#C5C8CC] bg-transparent px-2 text-sm text-foreground">
                            {p.sizes.map((x) => <option key={x}>{x}</option>)}
                          </select>
                        </label>
                        <div className="text-xs text-foreground/60">Quantity
                          <div className="mt-1 flex items-center border border-[#C5C8CC] text-foreground">
                            <button aria-label="Decrease quantity" onClick={() => setQty(i, l.qty - 1)} className="flex h-10 w-10 items-center justify-center"><Minus className="h-3.5 w-3.5" /></button>
                            <span className="w-6 text-center text-sm tabular-nums">{l.qty}</span>
                            <button aria-label="Increase quantity" onClick={() => setQty(i, l.qty + 1)} className="flex h-10 w-10 items-center justify-center"><Plus className="h-3.5 w-3.5" /></button>
                          </div>
                        </div>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-4">
                        <button onClick={() => toggleWish(p.slug)} className="min-h-10 text-xs underline underline-offset-4">{isWished(p.slug) ? 'Saved to wishlist' : 'Save to wishlist'}</button>
                        <p className="tabular-nums">{money(p.price * l.qty)}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <Summary subtotal={subtotal} shipping={shipping} cta />
          </div>
        )}
      </div>
    </div>
  );
}

export function Summary({ subtotal, shipping, cta }: { subtotal: number; shipping: number; cta?: boolean }) {
  return (
    <aside className="h-fit bg-[#E9E3D9] p-7 lg:sticky lg:top-[124px]" aria-label="Order summary">
      <h2 className="mb-6 font-display text-3xl">Summary</h2>
      <dl className="space-y-3 text-sm">
        <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums" data-testid="text-subtotal">{money(subtotal)}</dd></div>
        <div className="flex justify-between"><dt>Delivery estimate (Kuwait)</dt><dd className="tabular-nums">{shipping ? money(shipping) : 'Complimentary'}</dd></div>
        <div className="flex justify-between border-t border-[#252729]/15 pt-3 text-base font-medium"><dt>Total</dt><dd className="tabular-nums" data-testid="text-total">{money(subtotal + shipping)}</dd></div>
      </dl>
      {subtotal > 0 && subtotal < FREE_SHIP && <p className="mt-4 text-xs text-foreground/70">Add {money(FREE_SHIP - subtotal)} more for complimentary delivery.</p>}
      <p className="mt-4 text-xs text-foreground/60">Illustrative delivery estimate. Final shipping terms will be confirmed before live ordering.</p>
      {cta && <Link href="/checkout" className="mt-6 flex h-12 items-center justify-center bg-[#252729] text-[12px] uppercase tracking-[0.2em] text-[#F7F6F2] hover:bg-[#263B35]" data-testid="button-checkout">Proceed to checkout</Link>}
    </aside>
  );
}
