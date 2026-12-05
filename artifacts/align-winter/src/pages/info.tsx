import { type ReactNode } from 'react';
import { Link } from 'wouter';
import { BackButton, Photo, Reveal } from '@/components/primitives';
import { asset } from '@/data/products';
import { useMeta } from '@/lib/site';

function InfoLayout({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-[1440px] px-5 md:px-10">
      <BackButton fallback="/" />
      <div className="grid gap-10 pt-6 md:grid-cols-12">
        <header className="md:col-span-4">
          <p className="eyebrow mb-4 text-[#263B35]">{eyebrow}</p>
          <h1 className="font-display text-5xl leading-[0.95] md:text-6xl">{title}</h1>
        </header>
        <div className="max-w-2xl space-y-6 leading-relaxed text-foreground/80 md:col-span-7 md:col-start-6 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:text-foreground">{children}</div>
      </div>
    </div>
  );
}

export function AboutPage() {
  useMeta('About ALIGN', 'ALIGN designs accessible-premium winter activewear for travellers moving from alpine slopes to après-ski.');
  return (
    <div>
      <div className="mx-auto max-w-[1440px] px-5 md:px-10"><BackButton fallback="/" /></div>
      <section className="mx-auto max-w-[1440px] px-5 pb-16 pt-6 md:px-10">
        <p className="eyebrow mb-5 text-[#263B35]">About ALIGN</p>
        <h1 className="max-w-5xl font-display text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.92]">We dress the journey, <em>not just the run.</em></h1>
      </section>
      <Photo src={asset('images/campaign-editorial.jpg')} alt="ALIGN winter campaign in the mountains" className="mx-auto aspect-[16/9] max-w-[1440px] md:aspect-[21/9]" />
      <section className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 md:grid-cols-12 md:px-10">
        <Reveal className="md:col-span-5"><p className="font-display text-3xl leading-snug md:text-4xl">Established in 2026. An alpine wardrobe for the journey between movement, mountain air, and the hours after.</p></Reveal>
        <Reveal className="space-y-5 leading-relaxed text-foreground/80 md:col-span-6 md:col-start-7">
          <p>We make fitted activewear and winter layers for people who travel to the cold. Sets that sit close and move well, base layers you would wear on their own, and outerwear quiet enough for the terrace.</p>
          <p>Our point of view is accessible premium: considered silhouettes, tactile layers, and a coordinated wardrobe. Clothing and equipment are presented separately, with clear prices and product details to help you make your selection.</p>
          <p>Our palette comes from the place: snow, ice, silver light and the deep green of the pines at the tree line.</p>
          <Link href="/collection/women" className="inline-flex h-12 items-center bg-[#252729] px-8 text-[12px] uppercase tracking-[0.2em] text-[#F7F6F2]">Shop the season</Link>
        </Reveal>
      </section>
    </div>
  );
}

export function ShippingPage() {
  useMeta('Shipping & returns', 'Delivery and returns information for the ALIGN checkout preview.');
  return (
    <InfoLayout eyebrow="Client care" title="Shipping & returns">
      <p>All prices are in Kuwaiti dinar (KWD). This is a shopping preview: payments and live order fulfillment are not connected.</p>
      <h2>Delivery</h2>
      <ul className="list-disc space-y-2 pl-5">
        <li>The checkout preview uses an illustrative Kuwait delivery estimate of KWD 2.500, waived from KWD 40.000.</li>
        <li>Delivery regions, final rates, and delivery times will be confirmed before live ordering is enabled.</li>
        <li>Oversized equipment may require separate handling. No delivery commitment is made in this preview.</li>
      </ul>
      <h2>Returns</h2>
      <p>The returns policy has not been finalized. Return windows, product exclusions, and refund arrangements will be published before live ordering becomes available.</p>
      <h2>Exchanges</h2>
      <p>Check the <Link href="/size-guide" className="underline underline-offset-4">size guide</Link> and product measurements before selecting a size. Exchange terms will be confirmed before launch.</p>
    </InfoLayout>
  );
}

const ROWS = [
  ['XS', '76 to 81', '60 to 64', '86 to 90'],
  ['S', '82 to 87', '65 to 69', '91 to 95'],
  ['M', '88 to 93', '70 to 75', '96 to 101'],
  ['L', '94 to 100', '76 to 82', '102 to 107'],
  ['XL', '101 to 108', '83 to 90', '108 to 114'],
];

export function SizeGuidePage() {
  useMeta('Size guide', 'ALIGN body measurements for apparel, plus guidance for boots, helmets and skis.');
  return (
    <InfoLayout eyebrow="Fit" title="Size guide">
      <p>ALIGN sets are cut close to the body. If you are between sizes and prefer room for layering, size up. Measurements in centimetres.</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-sm">
          <caption className="sr-only">Apparel body measurements</caption>
          <thead><tr className="border-b border-[#252729]">{['Size', 'Chest / bust', 'Waist', 'Hip'].map((h) => <th key={h} scope="col" className="py-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-[#C5C8CC]/60">{r.map((c, i) => <td key={i} className="py-3 tabular-nums">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <h2>Equipment</h2>
      <ul className="list-disc space-y-2 pl-5">
        <li>Boots use mondopoint (foot length in cm). Measure standing, heel against a wall.</li>
        <li>Helmets: S 52 to 55 cm, M 55 to 58 cm, L 58 to 61 cm head circumference. Confirm fit and applicable certification before use.</li>
        <li>Skis: roughly chin to nose height for all-mountain, shorter for learning.</li>
      </ul>
    </InfoLayout>
  );
}

export function PrivacyPage() {
  useMeta('Privacy', 'How ALIGN handles your information.');
  return (
    <InfoLayout eyebrow="House" title="Privacy">
      <p>This store does not create accounts and does not send your details to a server. Your bag and wishlist are saved only in your browser's local storage on this device.</p>
      <h2>What we store</h2>
      <p>The pieces in your bag (with size, colour and quantity) and your saved wishlist. Clearing your browser data removes them.</p>
      <h2>Checkout</h2>
      <p>Payments are not configured. Details typed into checkout are not transmitted or stored.</p>
      <h2>Contact</h2>
      <p>A customer-care contact will be published before live ordering is enabled. No unverified contact address is used in this preview.</p>
    </InfoLayout>
  );
}
