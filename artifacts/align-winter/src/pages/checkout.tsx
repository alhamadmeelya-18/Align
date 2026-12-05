import { useState, type FormEvent } from 'react';
import { Link } from 'wouter';
import { Lock, Info } from 'lucide-react';
import { BackButton, Photo } from '@/components/primitives';
import { Summary, FREE_SHIP, SHIP_FEE } from '@/pages/bag';
import { bySlug, useStore } from '@/lib/store';
import { money } from '@/data/products';
import { useMeta } from '@/lib/site';

const field = 'h-12 w-full border border-[#C5C8CC] bg-[#F7F6F2] px-3 text-sm outline-none focus:border-[#252729]';

export default function CheckoutPage() {
  const { bag, subtotal } = useStore();
  useMeta('Checkout', 'ALIGN checkout. Online payments are not yet configured.');
  const [reviewed, setReviewed] = useState(false);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIP ? 0 : SHIP_FEE;

  const submit = (e: FormEvent) => { e.preventDefault(); setReviewed(true); };

  return (
    <div className="mx-auto max-w-[1440px] px-5 md:px-10">
      <BackButton fallback="/bag" label="Back to bag" />
      <h1 className="mt-4 font-display text-5xl md:text-6xl">Checkout</h1>
      <div role="status" className="mt-6 flex gap-3 border border-[#263B35]/30 bg-[#C9DCEC]/50 p-4 text-sm" data-testid="status-payments">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#263B35]" />
        <p><strong className="font-semibold">Payments are not configured.</strong> This checkout is a preview of the ordering flow. No card will be charged and no order will be placed.</p>
      </div>

      {bag.length === 0 ? (
        <div className="mt-10 border border-dashed border-[#C5C8CC] px-8 py-16 text-center">
          <p className="font-display text-3xl">Nothing to check out.</p>
          <Link href="/collection/women" className="mt-6 inline-flex h-12 items-center bg-[#252729] px-8 text-[12px] uppercase tracking-[0.2em] text-[#F7F6F2]">Shop the edit</Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
          <form onSubmit={submit} className="space-y-10">
            <fieldset className="space-y-4">
              <legend className="mb-4 flex items-center gap-3 font-display text-2xl"><span className="eyebrow text-[#263B35]">01</span> Contact</legend>
              <label className="block text-xs text-foreground/70">Email<input required type="email" autoComplete="email" className={`${field} mt-1`} data-testid="input-email" /></label>
              <label className="block text-xs text-foreground/70">Phone<input required type="tel" autoComplete="tel" className={`${field} mt-1`} data-testid="input-phone" /></label>
            </fieldset>
            <fieldset className="grid gap-4 md:grid-cols-2">
              <legend className="mb-4 flex items-center gap-3 font-display text-2xl"><span className="eyebrow text-[#263B35]">02</span> Delivery</legend>
              <label className="block text-xs text-foreground/70">First name<input required autoComplete="given-name" className={`${field} mt-1`} /></label>
              <label className="block text-xs text-foreground/70">Last name<input required autoComplete="family-name" className={`${field} mt-1`} /></label>
              <label className="block text-xs text-foreground/70 md:col-span-2">Area, block, street<input required autoComplete="address-line1" className={`${field} mt-1`} /></label>
              <label className="block text-xs text-foreground/70">House / building<input required autoComplete="address-line2" className={`${field} mt-1`} /></label>
              <label className="block text-xs text-foreground/70">Country
                <select className={`${field} mt-1`} defaultValue="Kuwait"><option>Kuwait</option></select>
              </label>
            </fieldset>
            <fieldset>
              <legend className="mb-4 flex items-center gap-3 font-display text-2xl"><span className="eyebrow text-[#263B35]">03</span> Payment</legend>
              <div className="flex items-center gap-3 border border-dashed border-[#C5C8CC] bg-[#E9E3D9]/40 p-5 text-sm text-foreground/75">
                <Lock className="h-4 w-4 shrink-0" /> Card, KNET and Apple Pay will appear here once a payment provider is connected.
              </div>
            </fieldset>
            <button type="submit" className="h-12 w-full bg-[#252729] text-[12px] uppercase tracking-[0.2em] text-[#F7F6F2] hover:bg-[#263B35]" data-testid="button-review-order">Review order</button>
            {reviewed && (
              <div role="alert" className="border border-[#252729] p-5 text-sm" data-testid="status-review">
                <p className="font-display text-xl">Details look good.</p>
                <p className="mt-1 text-foreground/75">We cannot place this order because online payments are not configured yet. Your bag has been kept exactly as it is. Nothing was charged.</p>
              </div>
            )}
          </form>
          <div className="space-y-6">
            <ul className="space-y-3">
              {bag.map((l) => {
                const p = bySlug(l.slug)!;
                const v = p.variants.find((x) => x.name === l.color) ?? p.variants[0];
                return (
                  <li key={`${l.slug}${l.size}${l.color}`} className="flex items-center gap-3 text-sm">
                    <Photo src={v.image} alt="" className="aspect-square w-16 shrink-0 bg-[#EFEDE7]" />
                    <div className="flex-1"><p className="font-display text-lg leading-tight">{p.name}</p><p className="text-xs text-foreground/60">{l.color} · {l.size} · Qty {l.qty}</p></div>
                    <span className="tabular-nums">{money(p.price * l.qty)}</span>
                  </li>
                );
              })}
            </ul>
            <Summary subtotal={subtotal} shipping={shipping} />
          </div>
        </div>
      )}
    </div>
  );
}
