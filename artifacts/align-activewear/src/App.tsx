import { type FormEvent, type ReactNode, createContext, useContext, useEffect, useMemo, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import type { User } from '@supabase/supabase-js';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown,
  Heart, Menu, Minus, Moon, Plus, Search, ShoppingBag, SlidersHorizontal, Sparkles, Sun, UserRound,
  X, Play, Volume2, VolumeX, Send, Trash2, Truck,
} from 'lucide-react';
import { Link, Route, Switch, useLocation, useParams, Router as WouterRouter } from 'wouter';
import { supabase } from '@/lib/supabase';
import {
  addCustomerCartLine, changeCustomerCartLine, getOrCreateOpenCart, loadCatalog,
  loadCustomerOrder, loadCustomerShoppingData, placeCustomerOrder, removeCustomerCartLine,
  setCustomerWishlist,
} from '@/lib/storefront-api';
import type { Line, OrderSnapshot, Product } from '@/lib/store-types';
const palette = [
  { name: 'Midnight Navy', ar: 'كحلي منتصف الليل', hex: '#14243D', key: 'navy' },
  { name: 'Baby Blue', ar: 'أزرق سماوي', hex: '#BFDDF2', key: 'blue' },
  { name: 'Deep Burgundy', ar: 'عنابي داكن', hex: '#702638', key: 'burgundy' },
  { name: 'Baby Pink', ar: 'وردي فاتح', hex: '#F1B8C8', key: 'pink' },
  { name: 'Soft Ivory', ar: 'عاجي ناعم', hex: '#F2F0E8', key: 'ivory' },
];

type AppState = {
  lang: 'en' | 'ar'; dark: boolean; cart: Line[]; wishlist: string[]; products: Product[];
  catalogLoading: boolean; catalogError: string | null; user: User | null; authLoading: boolean; shoppingLoading: boolean;
  setLang: (lang: 'en' | 'ar') => void; setDark: (dark: boolean) => void;
  toggleWish: (id: string) => Promise<void>; addLine: (line: Line) => Promise<void>; changeLine: (index: number, amount: number) => Promise<void>;
  removeLine: (index: number) => Promise<void>; clearCart: () => Promise<void>; openBag: () => void; openQuick: (product: Product, color?: string) => void; toast: (text: string) => void;
};
const AppContext = createContext<AppState | null>(null);
const useShop = () => {
  const value = useContext(AppContext);
  if (!value) throw new Error('ALIGN context is missing');
  return value;
};
const money = (price: number) => `KWD ${price.toFixed(2)}`;
const saved = <T,>(key: string, fallback: T): T => {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
};
const tr = (lang: 'en' | 'ar', en: string, ar: string) => lang === 'ar' ? ar : en;
const imageFiles: Record<string, Record<string, string>> = {
  p1: { 'Midnight Navy': 'sculpt-legging-navy', 'Baby Blue': 'sculpt-legging-blue', 'Deep Burgundy': 'sculpt-legging-burgundy', 'Baby Pink': 'sculpt-legging-pink' },
  p2: { 'Midnight Navy': 'sculpt-bra-navy', 'Baby Blue': 'sculpt-bra-blue', 'Deep Burgundy': 'sculpt-bra-burgundy', 'Baby Pink': 'sculpt-bra-pink' },
  p3: { 'Midnight Navy': 'contour-jacket-navy', 'Baby Blue': 'contour-jacket-blue', 'Deep Burgundy': 'contour-jacket-burgundy', 'Baby Pink': 'contour-jacket-pink' },
  p4: { 'Midnight Navy': 'second-skin-tee-navy', 'Baby Blue': 'second-skin-tee-blue', 'Deep Burgundy': 'second-skin-tee-burgundy', 'Baby Pink': 'second-skin-tee-pink', 'Soft Ivory': 'second-skin-tee-ivory' },
  p5: { 'Midnight Navy': 'sculpt-flare-navy', 'Baby Blue': 'sculpt-flare-blue', 'Deep Burgundy': 'sculpt-flare-burgundy', 'Baby Pink': 'sculpt-flare-pink' },
  p6: { 'Midnight Navy': 'form-jumpsuit-navy', 'Baby Blue': 'form-jumpsuit-blue', 'Deep Burgundy': 'form-jumpsuit-burgundy', 'Baby Pink': 'form-jumpsuit-pink' },
  p7: { 'Midnight Navy': 'form-tee-navy', 'Baby Blue': 'form-tee-blue', 'Deep Burgundy': 'form-tee-burgundy', 'Baby Pink': 'form-tee-pink' },
  p8: { 'Midnight Navy': 'second-skin-long-sleeve-navy', 'Baby Blue': 'second-skin-long-sleeve-blue', 'Deep Burgundy': 'second-skin-long-sleeve-burgundy', 'Baby Pink': 'second-skin-long-sleeve-pink' },
  p9: { 'Midnight Navy': 'motion-short-navy', 'Baby Blue': 'motion-short-blue', 'Deep Burgundy': 'motion-short-burgundy', 'Baby Pink': 'motion-short-pink' },
  p10: { 'Midnight Navy': 'contour-zip-navy', 'Baby Blue': 'contour-zip-blue', 'Deep Burgundy': 'contour-zip-burgundy', 'Baby Pink': 'contour-zip-pink' },
  p11: { 'Midnight Navy': 'sculpt-tank-navy', 'Baby Blue': 'sculpt-tank-blue', 'Deep Burgundy': 'sculpt-tank-burgundy', 'Baby Pink': 'sculpt-tank-pink' },
  p12: { 'Midnight Navy': 'everyday-jogger-navy', 'Baby Blue': 'everyday-jogger-blue', 'Deep Burgundy': 'everyday-jogger-burgundy', 'Baby Pink': 'everyday-jogger-pink' },
  p13: { 'Midnight Navy': 'everyday-hoodie-navy', 'Baby Blue': 'everyday-hoodie-blue', 'Deep Burgundy': 'everyday-hoodie-burgundy', 'Baby Pink': 'everyday-hoodie-pink' },
};
const defaultColorNames = ['Midnight Navy', 'Baby Blue', 'Deep Burgundy'];
const defaultColorFor = (product: Product) => { const pick = defaultColorNames[(Number(product.id.slice(1)) - 1) % defaultColorNames.length]; return pick && product.colors.includes(pick) ? pick : product.colors[0] ?? palette[0].name; };
const alpineCatalogDir = '/images/alpine-catalog';
const specialCatalogFiles: Record<string, Record<string, string>> = { p14: { 'Deep Burgundy': 'alpine-quarter-zip-burgundy' } };
const alpineDetailImages: Record<string, string> = {
  'p14:Deep Burgundy': '/images/alpine/alpine-quarter-zip-detail.jpg',
};
const imageFor = (product: Product, color = defaultColorFor(product)) => {
  if (product.colorImages[color]) return product.colorImages[color];
  const files = specialCatalogFiles[product.id] ?? imageFiles[product.id] ?? {};
  const safeColor = product.colors.includes(color) && files[color] ? color : product.colors.find((c) => files[c]) ?? color;
  return `${alpineCatalogDir}/${files[safeColor] ?? files[Object.keys(files)[0]]}.jpg`;
};
const detailImageFor = (product: Product, color = defaultColorFor(product)) => alpineDetailImages[`${product.id}:${color}`] || imageFor(product, color);
const collectionBannerImages: Record<string, string> = {
  women: '/images/alpine/alpine-hero-wide.jpg',
  men: '/images/alpine/alpine-men-campaign.jpg',
  unisex: '/images/alpine-catalog/everyday-jogger-navy.jpg',
  'new-arrivals': '/images/alpine/alpine-quarter-zip-detail.jpg',
  bestsellers: '/images/alpine/alpine-hero-mobile.jpg',
};
const collectionBannerLabels: Record<string, { en: string; ar: string }> = {
  women: { en: 'FORM & FUNCTION · 01', ar: 'أناقة وأداء · 01' },
  men: { en: 'MOVE FREELY · 02', ar: 'تحرك بحرية · 02' },
  unisex: { en: 'EVERYDAY, ELEVATED · 03', ar: 'كل يوم، بأسلوب أرقى · 03' },
  'new-arrivals': { en: 'FRESH FROM THE SNOWLINE', ar: 'وصل حديثاً من خط الثلج' },
  bestsellers: { en: 'THE PIECES YOU COME BACK TO', ar: 'قطعك المفضلة دائماً' },
};

function App() {
  const [lang, setLangState] = useState<'en' | 'ar'>(() => saved('align-language', 'en'));
  const [dark, setDarkState] = useState(() => saved('align-theme', false));
  const [cart, setCart] = useState<Line[]>(() => saved('align-cart', []));
  const [wishlist, setWishlist] = useState<string[]>(() => saved('align-wishlist', []));
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [shoppingLoading, setShoppingLoading] = useState(false);
  const [activeCartId, setActiveCartId] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [quick, setQuick] = useState<{ product: Product; color: string } | null>(null);
  const [notice, setNotice] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => {
    let current = true;
    loadCatalog().then((loaded) => { if (current) { setProducts(loaded); setCatalogError(null); } })
      .catch((error: unknown) => { if (current) setCatalogError(error instanceof Error ? error.message : 'The ALIGN catalog could not be loaded.'); })
      .finally(() => { if (current) setCatalogLoading(false); });
    return () => { current = false; };
  }, []);
  useEffect(() => {
    let current = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!current) return;
      if (error) setNotice(error.message);
      setUser(data.session?.user ?? null);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      setAuthLoading(false);
      setShoppingLoading(Boolean(nextUser));
      if (!nextUser) {
        setActiveCartId(null);
        setCart(saved('align-cart', []));
        setWishlist(saved('align-wishlist', []));
      }
    });
    return () => { current = false; subscription.unsubscribe(); };
  }, []);
  useEffect(() => {
    if (authLoading || catalogLoading) return;
    if (!user) {
      setActiveCartId(null);
      setCart(saved('align-cart', []));
      setWishlist(saved('align-wishlist', []));
      setShoppingLoading(false);
      return;
    }
    let current = true;
    setShoppingLoading(true);
    loadCustomerShoppingData(user.id, saved('align-cart', []), saved('align-wishlist', []))
      .then((data) => {
        if (!current) return;
        setActiveCartId(data.cartId);
        setCart(data.cart);
        setWishlist(data.wishlist);
        localStorage.removeItem('align-cart');
        localStorage.removeItem('align-wishlist');
      })
      .catch((error: unknown) => setNotice(error instanceof Error ? error.message : 'Your saved shopping data could not be loaded.'))
      .finally(() => { if (current) setShoppingLoading(false); });
    return () => { current = false; };
  }, [user?.id, authLoading, catalogLoading]);
  useEffect(() => { localStorage.setItem('align-language', JSON.stringify(lang)); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; }, [lang]);
  useEffect(() => { localStorage.setItem('align-theme', JSON.stringify(dark)); document.documentElement.classList.toggle('dark', dark); }, [dark]);
  useEffect(() => {
    if (!user && !authLoading && !shoppingLoading) {
      localStorage.setItem('align-cart', JSON.stringify(cart.map(({ cartItemId: _cartItemId, variantId: _variantId, ...line }) => line)));
      localStorage.setItem('align-wishlist', JSON.stringify(wishlist));
    }
  }, [cart, wishlist, user, authLoading, shoppingLoading]);
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(''), 2800); return () => window.clearTimeout(timer); }, [notice]);
  const contextError = (error: unknown) => setNotice(error instanceof Error ? error.message : tr(lang, 'That change could not be saved. Try again.', 'تعذر حفظ التغيير. حاول مرة أخرى.'));
  const value: AppState = {
    lang, dark, cart, wishlist, products, catalogLoading, catalogError, user, authLoading, shoppingLoading,
    setLang: setLangState, setDark: setDarkState,
    toggleWish: async (id) => {
      try {
        if (user) setWishlist(await setCustomerWishlist(user.id, id, wishlist.includes(id)));
        else setWishlist((old) => old.includes(id) ? old.filter((item) => item !== id) : [...old, id]);
        setNotice(wishlist.includes(id) ? tr(lang, 'Removed from wishlist', 'تمت الإزالة من المفضلة') : tr(lang, 'Saved to wishlist', 'أضيف إلى المفضلة'));
      } catch (error) { contextError(error); }
    },
    addLine: async (line) => {
      try {
        if (user) {
          const cartId = activeCartId || await getOrCreateOpenCart(user.id);
          setActiveCartId(cartId);
          setCart(await addCustomerCartLine(cartId, line));
        } else {
          setCart((old) => {
            const found = old.findIndex((x) => x.productId === line.productId && x.size === line.size && x.color === line.color);
            if (found < 0) return [...old, line];
            return old.map((x, i) => i === found ? { ...x, quantity: Math.min(10, x.quantity + line.quantity) } : x);
          });
        }
        setNotice(tr(lang, 'Added to your bag', 'أضيف إلى حقيبتك'));
      } catch (error) { contextError(error); }
    },
    changeLine: async (index, amount) => {
      const line = cart[index];
      if (!line) return;
      try {
        if (user && activeCartId) setCart(await changeCustomerCartLine(activeCartId, line, amount));
        else setCart((old) => old.map((item, i) => i === index ? { ...item, quantity: Math.min(10, Math.max(1, item.quantity + amount)) } : item));
      } catch (error) { contextError(error); }
    },
    removeLine: async (index) => {
      const line = cart[index];
      if (!line) return;
      try {
        if (user && activeCartId) setCart(await removeCustomerCartLine(activeCartId, line));
        else setCart((old) => old.filter((_, i) => i !== index));
      } catch (error) { contextError(error); }
    },
    clearCart: async () => {
      setCart([]);
      if (user) {
        try { setActiveCartId(await getOrCreateOpenCart(user.id)); }
        catch (error) { contextError(error); }
      }
    },
    openBag: () => setDrawer(true), openQuick: (product, color = defaultColorFor(product)) => setQuick({ product, color }), toast: setNotice,
  };
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <QueryClientProvider client={new QueryClient()}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <AppContext.Provider value={value}>
            <div className="app-frame">
              <Header onSearch={() => setSearchOpen(true)} bagCount={count} />
              <main><RoutedErrorBoundary><Switch>
                <Route path="/" component={HomePage} />
                <Route path="/collection/:collection" component={CollectionPage} />
                <Route path="/product/:slug" component={ProductPage} />
                <Route path="/bag" component={BagPage} />
                <Route path="/wishlist" component={WishlistPage} />
                <Route path="/account" component={AccountPage} />
                <Route path="/about" component={AboutPage} />
                <Route path="/checkout" component={CheckoutPage} />
                <Route path="/confirmation" component={ConfirmationPage} />
                <Route component={NotFound} />
              </Switch></RoutedErrorBoundary></main>
              <Footer />
              {drawer && <BagDrawer close={() => setDrawer(false)} />}
              {quick && <QuickAdd product={quick.product} initialColor={quick.color} close={() => setQuick(null)} />}
              {searchOpen && <SearchOverlay close={() => setSearchOpen(false)} />}
              <Assistant />
              {notice && <div role="status" className="toast-message"><Check size={15} />{notice}</div>}
            </div>
          </AppContext.Provider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function Header({ onSearch, bagCount }: { onSearch: () => void; bagCount: number }) {
  const { lang, setLang, dark, setDark, wishlist, openBag, user } = useShop();
  const [menu, setMenu] = useState(false);
  const links = [
    ['/collection/women', tr(lang, 'Women', 'نساء')],
    ['/collection/men', tr(lang, 'Men', 'رجال')],
    ['/collection/unisex', tr(lang, 'Unisex', 'للجميع')],
    ['/collection/new-arrivals', tr(lang, 'New arrivals', 'وصل حديثاً')],
    ['/collection/bestsellers', tr(lang, 'Bestsellers', 'الأكثر مبيعاً')],
  ];
  return <><div className="announcement">{tr(lang, 'Complimentary shipping on orders over KWD 120', 'شحن مجاني للطلبات التي تزيد عن 120 KWD')} <span>·</span> {tr(lang, 'Designed to move, wherever you are', 'مصممة للحركة، أينما كنت')}</div>
    <header className="site-header">
      <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMenu(!menu)}><Menu size={20} /></button>
      <Link href="/" className="wordmark logo">ALIGN</Link>
      <nav className={`main-nav ${menu ? 'is-open' : ''}`} aria-label="Main navigation">
        {links.map(([href, label]) => <Link key={href} href={href} onClick={() => setMenu(false)}>{label}</Link>)}
        <Link href="/about" onClick={() => setMenu(false)}>{tr(lang, 'Our story', 'قصتنا')}</Link>
      </nav>
      <div className="header-actions">
        <button className="icon-button" aria-label="Search products" onClick={onSearch}><Search size={19} /></button>
        <Link className="icon-button" href="/wishlist" aria-label="Wishlist"><Heart size={19} /><span className="count-dot">{wishlist.length}</span></Link>
        <Link className="icon-button" href="/account" aria-label={user ? 'Your ALIGN account' : 'Sign in to ALIGN'}><UserRound size={18} /></Link>
        <button className="icon-button" aria-label="Open shopping bag" onClick={openBag}><ShoppingBag size={19} /><span className="count-dot">{bagCount}</span></button>
        <button className="language-button" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} aria-label="Switch language">{lang === 'en' ? 'AR' : 'EN'}</button>
        <button className="icon-button theme-switch" aria-label="Toggle color theme" onClick={() => setDark(!dark)}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
      </div>
    </header>
  </>;
}

function Footer() {
  const { lang, setLang } = useShop();
  return <footer className="footer">
    <div className="footer-top"><div><Link href="/" className="wordmark footer-logo">ALIGN</Link><p>{tr(lang, 'Designed to flatter. Made to move. Winter 2026, from the snowline.', 'صُممت لتبرز جمالك، وصُنعت لتواكب حركتك. شتاء 2026، من خط الثلج.')}</p></div>
      <div className="footer-links"><strong>{tr(lang, 'Explore', 'اكتشف')}</strong><Link href="/collection/women">{tr(lang, 'Women', 'نساء')}</Link><Link href="/collection/men">{tr(lang, 'Men', 'رجال')}</Link><Link href="/collection/unisex">{tr(lang, 'Unisex', 'للجميع')}</Link></div>
      <div className="footer-links"><strong>{tr(lang, 'The details', 'التفاصيل')}</strong><Link href="/about">{tr(lang, 'About ALIGN', 'عن ALIGN')}</Link><a href="mailto:hello@alignwear.com">Contact us</a><Link href="/about#faq">FAQs</Link><Link href="/about#shipping">{tr(lang, 'Shipping & returns', 'الشحن والإرجاع')}</Link><Link href="/about#size">{tr(lang, 'Size guide', 'دليل المقاسات')}</Link><Link href="/about#privacy">Privacy & terms</Link></div>
      <Newsletter />
    </div><div className="footer-bottom"><span>© 2026 ALIGN Studio</span><span>{tr(lang, 'Made for the way you move.', 'صُنعت لتناسب حركتك.')}</span><button className="footer-language" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}>{lang === 'en' ? 'EN / AR' : 'AR / EN'}</button><div className="social-links"><a href="https://instagram.com" aria-label="Instagram">IG</a><a href="https://pinterest.com" aria-label="Pinterest">PI</a></div></div>
  </footer>;
}

function Newsletter() {
  const { lang, toast } = useShop();
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  return <form className="newsletter" onSubmit={(event) => { event.preventDefault(); if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) { toast(tr(lang, 'Enter a valid email address', 'يرجى إدخال بريد إلكتروني صالح')); return; } setDone(true); setEmail(''); }}>
    <strong>{tr(lang, 'A little ALIGN in your inbox.', 'قليل من ALIGN في بريدك.')}</strong><p>{tr(lang, 'New drops, considered edits and notes from the studio.', 'إصدارات جديدة وتنسيقات مختارة وأخبار من الاستوديو.')}</p>
    {done ? <div className="subscribed"><Check size={15} />{tr(lang, 'You’re on the list. Welcome.', 'تم تسجيلك. أهلاً بك.')}</div> : <div className="newsletter-input"><input aria-label="Email address" type="email" required placeholder={tr(lang, 'Your email address', 'بريدك الإلكتروني')} value={email} onChange={(event) => setEmail(event.target.value)} /><button aria-label="Subscribe"><ArrowRight size={18} /></button></div>}
  </form>;
}

function ProductCard({ product, initialColor }: { product: Product; initialColor?: string }) {
  const { lang, wishlist, toggleWish, openQuick } = useShop();
  const [color, setColor] = useState(() => initialColor ?? defaultColorFor(product));
  return <article className="product-card" data-testid={`card-product-${product.id}`}>
    <div className="product-image-wrap">
      <Link href={`/product/${product.slug}?color=${encodeURIComponent(color)}`} className="product-image-link"><img className="product-primary-image" src={imageFor(product, color)} alt={`${product.name} in ${color}`} loading="lazy" /><img className="product-alt-image" src={detailImageFor(product, color)} alt="" loading="lazy" /></Link>
      {product.flag && <span className="product-flag">{product.flag}</span>}
      <button className={`heart-button ${wishlist.includes(product.id) ? 'saved' : ''}`} aria-label={wishlist.includes(product.id) ? 'Remove from wishlist' : 'Add to wishlist'} onClick={() => toggleWish(product.id)}><Heart size={18} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} /></button>
      <button className="quick-button" onClick={() => openQuick(product, color)}>{tr(lang, 'Quick add', 'إضافة سريعة')} <Plus size={15} /></button>
    </div>
    <div className="product-meta"><Link href={`/product/${product.slug}?color=${encodeURIComponent(color)}`} className="product-name">{lang === 'ar' ? product.ar : product.name}</Link><span>{money(product.price)}</span></div>
     <div className="product-swatches" aria-label="Available colors">{product.colors.map((name) => <button key={name} type="button" title={name} aria-label={`${product.name} in ${name}`} aria-pressed={color === name} className={color === name ? 'selected' : ''} onClick={() => setColor(name)} style={{ backgroundColor: product.colorHexes[name] || palette.find((item) => item.name === name)?.hex }} />)}</div>
  </article>;
}

function ProductGrid({ items, initialColor }: { items: Product[]; initialColor?: string }) {
  const { lang, catalogLoading, catalogError } = useShop();
  if (catalogLoading) return <div className="empty-state" role="status">{tr(lang, 'Loading the ALIGN collection…', 'جارٍ تحميل مجموعة ALIGN...')}</div>;
  if (catalogError) return <div className="empty-state" role="alert">{tr(lang, 'The collection could not be loaded.', 'تعذر تحميل المجموعة.')}</div>;
  if (items.length === 0) return <div className="empty-state"><span className="empty-mark">A.</span><h3>{tr(lang, 'Nothing in this edit just yet.', 'لا توجد منتجات في هذا الاختيار حالياً.')}</h3><p>{tr(lang, 'Try widening your filters or explore the full collection.', 'جرّب توسيع خياراتك أو استكشف المجموعة كاملة.')}</p></div>;
  return <div className="product-grid">{items.map((item) => <ProductCard key={`${item.id}-${initialColor ?? 'default'}`} product={item} initialColor={initialColor} />)}</div>;
}

function HomePage() {
  const { lang, openQuick, products } = useShop();
  const [color, setColor] = useState('Midnight Navy');
  const bestsellers = products.filter((p) => p.flag === 'BESTSELLER').slice(0, 4);
  const colorProducts = products.filter((p) => p.colors.includes(color)).slice(0, 4);
  const alpineLook = [
    ['p4', 'Soft Ivory'], ['p8', 'Baby Blue'], ['p12', 'Midnight Navy'],
  ].flatMap(([id, lookColor]) => {
    const product = products.find((item) => item.id === id);
    return product ? [{ product, color: lookColor }] : [];
  });
  const mensLook = [
    ['p14', 'Deep Burgundy'], ['p12', 'Midnight Navy'],
  ].flatMap(([id, lookColor]) => {
    const product = products.find((item) => item.id === id);
    return product ? [{ product, color: lookColor }] : [];
  });
  return <div>
    <section className="hero alpine-hero">
      <picture className="hero-picture"><source media="(max-width: 767px)" srcSet="/images/alpine/alpine-hero-mobile.jpg" /><img className="hero-image" src="/images/alpine/alpine-hero-wide.jpg" alt="A model stretching in layered ivory, baby blue and navy activewear in a snowy alpine forest" /></picture>
      <div className="hero-shade" />
      <div className="hero-copy reveal"><p className="eyebrow">{tr(lang, 'A winter study in layers', 'تنسيق شتوي بطبقات ناعمة')}</p><h1 className="editorial">{tr(lang, 'The Alpine Edit', 'اختيارات الألب')}</h1><a className="button button-navy" href="#wear-the-look" data-testid="link-shop-the-edit">{tr(lang, 'Shop the edit', 'تسوقي الإطلالة')} <ArrowUpRight size={16} /></a></div>
      <div className="hero-index">01 <span>/</span> 03</div><div className="hero-caption">{tr(lang, 'Cold air. Soft layers. · ALIGN winter 2026', 'هواء بارد. طبقات ناعمة. · ALIGN شتاء 2026')}</div>
    </section>
    <section className="section alpine-look-section" id="wear-the-look">
      <SectionHead eyebrow={tr(lang, 'THE ALPINE EDIT · 01', 'اختيارات الألب · 01')} title={tr(lang, 'Wear the look.', 'ارتدي الإطلالة.')} />
      <div className="alpine-look-grid">{alpineLook.map(({ product, color: lookColor }, index) => <article className="alpine-look-card" key={product.id} data-testid={`card-alpine-look-${product.id}`}>
        <Link href={`/product/${product.slug}?color=${encodeURIComponent(lookColor)}`} className="alpine-look-image" data-testid={`link-alpine-image-${product.id}`}><img src={imageFor(product, lookColor)} alt={`${product.name} in ${lookColor}`} loading={index === 0 ? 'eager' : 'lazy'} /><span>0{index + 1} / {tr(lang, 'ALPINE LAYER', 'طبقة من اختيارات الألب')}</span></Link>
        <div className="alpine-look-meta"><Link href={`/product/${product.slug}?color=${encodeURIComponent(lookColor)}`}><strong>{lang === 'ar' ? product.ar : product.name}</strong><span>{tr(lang, lookColor, lookColor === 'Soft Ivory' ? 'عاجي ناعم' : lookColor === 'Baby Blue' ? 'أزرق سماوي' : 'كحلي منتصف الليل')}</span></Link><b>{money(product.price)}</b></div>
        <div className="alpine-card-actions"><Link href={`/product/${product.slug}?color=${encodeURIComponent(lookColor)}`} data-testid={`link-alpine-product-${product.id}`}>{tr(lang, 'View piece', 'عرض القطعة')} <ArrowUpRight size={14} /></Link><button data-testid={`button-alpine-quick-${product.id}`} onClick={() => openQuick(product, lookColor)}>{tr(lang, 'Quick add', 'إضافة سريعة')} <Plus size={14} /></button></div>
      </article>)}</div>
    </section>
    <section className="alpine-mens-campaign"><div className="alpine-mens-photo"><img src="/images/alpine/alpine-men-campaign.jpg" alt="Full-body winter campaign portrait in a burgundy quarter-zip and navy joggers" /><span>{tr(lang, 'THE WINTER ROTATION · 02', 'تشكيلة الشتاء · 02')}</span></div><div className="alpine-mens-copy"><p className="eyebrow">{tr(lang, 'FOR THE IN-BETWEEN', 'للحظات بين الحركة')}</p><h2 className="editorial">{tr(lang, 'Warmth, without the weight.', 'دفء بلا ثقل.')}</h2><p>{tr(lang, 'A soft quarter-zip, an easy jogger, and nowhere in particular to be. Made for the slow walk back through the pines.', 'سويتر ناعم بسحاب قصير وبنطال مريح، ومشوار بلا وجهة محددة. للعودة الهادئة بين أشجار الصنوبر.')}</p><div className="alpine-mens-shop">{mensLook.map(({ product, color: c }) => <div className="look-item" key={product.id} data-testid={`row-mens-look-${product.id}`}><Link href={`/product/${product.slug}?color=${encodeURIComponent(c)}`} data-testid={`link-mens-look-${product.id}`}>{lang === 'ar' ? product.ar : product.name}<small>{lang === 'ar' ? palette.find((x) => x.name === c)?.ar : c}</small><span>{money(product.price)}</span></Link><button type="button" data-testid={`button-mens-quick-${product.id}`} onClick={() => openQuick(product, c)}>{tr(lang, 'Quick add', 'إضافة سريعة')} <Plus size={13} /></button></div>)}</div><Link className="button button-navy" href="/product/alpine-quarter-zip?color=Deep%20Burgundy" data-testid="link-shop-quarter-zip">{tr(lang, 'Shop the quarter zip', 'تسوق السويتر بسحاب ربعي')} <ArrowUpRight size={16} /></Link><div className="fabric-detail"><img src="/images/alpine/alpine-quarter-zip-detail.jpg" alt="Close detail of the burgundy technical knit and quarter-zip fabric" /><span>{tr(lang, 'A closer look at the texture', 'نظرة أقرب إلى ملمس القماش')}</span></div></div></section>
    <div className="marquee-note"><span>FIT THAT FEELS LIKE YOU</span><i>·</i><span>MADE TO MOVE</span><i>·</i><span>FIT THAT FEELS LIKE YOU</span></div>
    <section className="section collection-section"><SectionHead eyebrow="THE ALIGN EDIT" title={tr(lang, 'Made for every version of you.', 'مصممة لكل نسخة منك.')} action={tr(lang, 'Explore all', 'استكشف الكل')} href="/collection/new-arrivals" />
      <div className="collection-tiles">
        <CollectionTile title={tr(lang, 'Women', 'نساء')} subtitle="01 — FORM & FUNCTION" href="/collection/women" image="/images/alpine/alpine-hero-mobile.jpg" />
        <CollectionTile title={tr(lang, 'Men', 'رجال')} subtitle="02 — MOVE FREELY" href="/collection/men" image="/images/alpine/alpine-men-campaign.jpg" />
        <CollectionTile title={tr(lang, 'Unisex', 'للجميع')} subtitle="03 — EVERYDAY, ELEVATED" href="/collection/unisex" image="/images/alpine-catalog/everyday-jogger-navy.jpg" />
      </div>
    </section>
    <section className="section bestseller-section"><SectionHead eyebrow="THE PIECES YOU COME BACK TO" title={tr(lang, 'The good things, on repeat.', 'قطعك المفضلة، دائماً.')} action={tr(lang, 'Shop bestsellers', 'تسوق الأكثر مبيعاً')} href="/collection/bestsellers" /><ProductGrid items={bestsellers} /></section>
     <section className="section color-section"><SectionHead eyebrow="A SHADE FOR EVERY MOOD" title={tr(lang, 'Find your colour.', 'اختر لونك.')} /><div className="color-picker">{palette.map((p) => <button key={p.name} className={`color-choice ${color === p.name ? 'active' : ''}`} onClick={() => setColor(p.name)}><span style={{ background: p.hex }} />{lang === 'ar' ? p.ar : p.name}<ArrowUpRight size={14} /></button>)}</div><ProductGrid items={colorProducts} initialColor={color} /></section>
    <VideoPoster />
    <section className="benefits"><Benefit title={tr(lang, 'Premium fabrics', 'أقمشة فاخرة')} copy={tr(lang, 'Soft to the touch. Built to last.', 'ناعمة الملمس. مصممة لتدوم.')} icon="01" /><Benefit title={tr(lang, 'Flattering fits', 'قصات جذابة')} copy={tr(lang, 'Thoughtful lines, made for you.', 'تفاصيل مدروسة، صُنعت لك.')} icon="02" /><Benefit title={tr(lang, 'Everyday comfort', 'راحة يومية')} copy={tr(lang, 'From first stretch to last stop.', 'من أول حركة إلى آخر محطة.')} icon="03" /><Benefit title={tr(lang, 'Worldwide shipping', 'شحن حول العالم')} copy={tr(lang, 'A good fit knows no borders.', 'الإطلالة المميزة بلا حدود.')} icon="04" /></section>
    <NewsletterBlock />
  </div>;
}

function SectionHead({ eyebrow, title, action, href }: { eyebrow: string; title: string; action?: string; href?: string }) {
  return <div className="section-head"><div><p className="eyebrow">{eyebrow}</p><h2 className="editorial">{title}</h2></div>{action && href && <Link className="text-link" href={href}>{action}<ArrowUpRight size={15} /></Link>}</div>;
}
function CollectionTile({ title, subtitle, href, image }: { title: string; subtitle: string; href: string; image: string }) {
  const category = href.split('/').pop() || 'collection';
  return <Link href={href} className={`collection-tile collection-tile-${category}`}><img src={image} alt={`${title} ALIGN activewear collection`} loading="lazy" /><span className="tile-overline">{subtitle}</span><span className="tile-title editorial">{title}</span><span className="tile-arrow"><ArrowUpRight size={18} /></span></Link>;
}
function Benefit({ title, copy, icon }: { title: string; copy: string; icon: string }) {
  return <div className="benefit"><span>{icon}</span><h3>{title}</h3><p>{copy}</p></div>;
}
function NewsletterBlock() {
  const { lang } = useShop();
  return <section className="newsletter-block"><p className="eyebrow">{tr(lang, 'NOTES FROM ALIGN', 'رسائل من ALIGN')}</p><h2 className="editorial">{tr(lang, 'Join the ALIGN community.', 'انضم إلى مجتمع ALIGN.')}</h2><p>{tr(lang, 'Exclusive updates, new collection launches and styling inspiration.', 'تحديثات حصرية وإطلاقات جديدة وإلهام للتنسيق.')}</p><Newsletter /></section>;
}
function VideoPoster() {
  const { lang } = useShop();
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  return <section className="video-section"><img src="/images/alpine/alpine-hero-wide.jpg" alt="Campaign video poster: ALIGN movement campaign" /><div className="video-overlay"><p className="eyebrow light">{tr(lang, 'THE ALIGN CAMPAIGN · 15 SEC', 'حملة ALIGN · 15 ثانية')}</p><h2 className="editorial">{tr(lang, 'Movement looks good on you.', 'الحركة تليق بك.')}</h2><p>{playing ? tr(lang, 'Campaign film coming soon — this is a preview poster.', 'الفيلم قريباً — هذه صورة معاينة للحملة.') : tr(lang, 'Our first campaign film is on its way.', 'فيلم حملتنا الأول قريباً.')}</p><div className="video-controls"><button aria-label={playing ? 'Pause campaign preview' : 'Play campaign preview'} onClick={() => setPlaying(!playing)}>{playing ? 'PAUSE PREVIEW' : <><Play size={16} fill="currentColor" /> PLAY PREVIEW</>}</button><button aria-label={muted ? 'Unmute' : 'Mute'} onClick={() => setMuted(!muted)}>{muted ? <VolumeX size={17} /> : <Volume2 size={17} />}</button></div><span className="video-replace">POSTER SLOT · REPLACEABLE WITH CAMPAIGN VIDEO</span></div></section>;
}

function CollectionPage() {
  const params = useParams<{ collection: string }>();
  const { lang, products, catalogLoading } = useShop();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [size, setSize] = useState('all');
  const [color, setColor] = useState('all');
  const [maxPrice, setMaxPrice] = useState(100);
  const [availability, setAvailability] = useState('all');
  const [sort, setSort] = useState('featured');
  const [filters, setFilters] = useState(false);
  const key = params.collection || 'women';
  const titleMap: Record<string, string> = { women: 'Women', men: 'Men', unisex: 'Unisex', 'new-arrivals': 'New arrivals', bestsellers: 'Bestsellers' };
  const bannerImage = collectionBannerImages[key] || collectionBannerImages.women;
  const bannerLabel = collectionBannerLabels[key] || collectionBannerLabels.women;
  const subset = useMemo(() => {
    let list = products.filter((p) => p.categories.includes(key));
    list = list.filter((p) => (category === 'all' || p.category === category) && (size === 'all' || p.sizes.includes(size)) && (color === 'all' || p.colors.includes(color)) && p.price <= maxPrice && (availability === 'all' || (availability === 'in-stock' ? Object.values(p.stock).some(Boolean) : !Object.values(p.stock).some(Boolean))) && `${p.name} ${p.ar} ${p.category} ${p.colors.join(' ')} ${palette.map((entry) => entry.ar).join(' ')}`.toLowerCase().includes(search.toLowerCase()));
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sort === 'newest') list.sort((a, b) => Number(b.flag === 'NEW') - Number(a.flag === 'NEW'));
    if (sort === 'bestsellers') list.sort((a, b) => Number(b.flag === 'BESTSELLER') - Number(a.flag === 'BESTSELLER'));
    return list;
  }, [products, key, category, size, color, maxPrice, search, sort, availability]);
  const clear = () => { setSearch(''); setCategory('all'); setSize('all'); setColor('all'); setMaxPrice(100); setAvailability('all'); };
  return <div className="page-wrap collection-page"><div className={`collection-intro collection-banner collection-banner-${key}`} style={{ backgroundImage: `linear-gradient(90deg, rgba(20,36,61,.86) 0%, rgba(20,36,61,.56) 48%, rgba(20,36,61,.14) 100%), url("${bannerImage}")` }}><div className="collection-banner-copy"><p className="eyebrow">THE ALIGN COLLECTION / 2026</p><h1 className="editorial">{tr(lang, titleMap[key] || 'The collection', key === 'women' ? 'نساء' : key === 'men' ? 'رجال' : key === 'unisex' ? 'للجميع' : key === 'new-arrivals' ? 'وصل حديثاً' : 'الأكثر مبيعاً')}</h1><p>{tr(lang, 'Pieces designed to make movement feel like your own.', 'قطع صُممت لتجعل الحركة جزءاً منك.')}</p></div><span className="collection-banner-note">{tr(lang, bannerLabel.en, bannerLabel.ar)}</span></div>
      <div className="collection-toolbar"><span>{catalogLoading ? '—' : subset.length} {tr(lang, 'pieces', 'قطع')}</span><div className="toolbar-controls"><label className="search-inline"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={tr(lang, 'Search this collection', 'ابحث في المجموعة')} /></label><button className="filter-toggle" onClick={() => setFilters(!filters)}><SlidersHorizontal size={16} />{tr(lang, 'Filters', 'تصفية')}</button><label className="sort-select">{tr(lang, 'Sort by', 'ترتيب')} <select value={sort} onChange={(e) => setSort(e.target.value)}><option value="featured">{tr(lang, 'Featured', 'مختارة')}</option><option value="newest">{tr(lang, 'Newest', 'الأحدث')}</option><option value="price-asc">{tr(lang, 'Price: low to high', 'السعر: من الأقل للأعلى')}</option><option value="price-desc">{tr(lang, 'Price: high to low', 'السعر: من الأعلى للأقل')}</option><option value="bestsellers">{tr(lang, 'Bestsellers', 'الأكثر مبيعاً')}</option></select></label></div></div>
       <div className="collection-layout">{filters && <aside className="filters-panel"><div className="filter-head"><strong>{tr(lang, 'Refine', 'تصفية النتائج')}</strong><button onClick={clear}>{tr(lang, 'Clear all', 'مسح الكل')}</button></div><label>{tr(lang, 'Category', 'الفئة')}<select value={category} onChange={(e) => setCategory(e.target.value)}><option value="all">{tr(lang, 'All categories', 'كل الفئات')}</option><option value="women">{tr(lang, 'Women', 'نساء')}</option><option value="men">{tr(lang, 'Men', 'رجال')}</option><option value="unisex">{tr(lang, 'Unisex', 'للجميع')}</option></select></label><label>{tr(lang, 'Size', 'المقاس')}<select value={size} onChange={(e) => setSize(e.target.value)}><option value="all">{tr(lang, 'All sizes', 'كل المقاسات')}</option>{['XS','S','M','L','XL','XXL'].map((s) => <option key={s}>{s}</option>)}</select></label><label>{tr(lang, 'Color', 'اللون')}<select value={color} onChange={(e) => setColor(e.target.value)}><option value="all">{tr(lang, 'All colours', 'كل الألوان')}</option>{palette.map((p) => <option key={p.name} value={p.name}>{lang === 'ar' ? p.ar : p.name}</option>)}</select></label><label>{tr(lang, 'Maximum price', 'السعر الأقصى')} <span>KWD {maxPrice}</span><input type="range" min="25" max="100" step="1" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} /></label><label>{tr(lang, 'Availability', 'التوفر')}<select value={availability} onChange={(e) => setAvailability(e.target.value)}><option value="all">{tr(lang, 'Any availability', 'كل حالات التوفر')}</option><option value="in-stock">{tr(lang, 'In stock', 'متوفر')}</option><option value="sold-out">{tr(lang, 'Sold out', 'نفد من المخزون')}</option></select></label><p className="availability-note"><Check size={14} /> {tr(lang, 'Availability reflects live stock by size and colour.', 'يعكس التوفر المخزون الفعلي حسب المقاس واللون.')}</p></aside>}<ProductGrid items={subset} /></div>
  </div>;
}

function ProductPage() {
  const params = useParams<{ slug: string }>();
  const [, setLocation] = useLocation();
  const { lang, wishlist, toggleWish, addLine, toast, products, catalogLoading } = useShop();
  const product = products.find((p) => p.slug === params.slug);
  const [size, setSize] = useState('');
  const initialColor = new URLSearchParams(window.location.search).get('color');
  const [color, setColor] = useState(() => product?.colors.includes(initialColor || '') ? initialColor! : (product ? defaultColorFor(product) : palette[0].name));
  const [quantity, setQuantity] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [sizeGuide, setSizeGuide] = useState(false);
  useEffect(() => {
    if (product) setColor(product.colors.includes(initialColor || '') ? initialColor! : defaultColorFor(product));
  }, [product?.id, initialColor]);
  if (!product && catalogLoading) return <div className="page-wrap" role="status">{tr(lang, 'Loading product…', 'جارٍ تحميل المنتج...')}</div>;
  if (!product) return <NotFound />;
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const add = async (buy = false) => {
    if (!size) { toast(tr(lang, 'Choose a size to continue', 'اختر المقاس للمتابعة')); return; }
    if (!product.stock[`${color}|${size}`]) { toast(tr(lang, 'That colour and size are currently out of stock.', 'هذا اللون والمقاس غير متوفرين حالياً.')); return; }
    await addLine({ productId: product.id, size, color, quantity });
    if (buy) setLocation('/checkout');
  };
  return <div className="page-wrap product-detail"><div className={`detail-gallery ${zoom ? 'zoomed' : ''}`}><button className="zoom-toggle" aria-label={tr(lang, 'Zoom product image', 'تكبير صورة المنتج')} onClick={() => setZoom(!zoom)}>{zoom ? '−' : '+'}</button><img src={imageFor(product, color)} alt={`${product.name} in ${color}`} /><div className="gallery-index">01 / 02</div><div className="gallery-thumb"><img src={detailImageFor(product, color)} alt={`${product.name} in ${color}`} loading="lazy" /></div></div>
    <div className="detail-info"><p className="eyebrow">{product.category.toUpperCase()} / ALIGN FORM</p><h1 className="editorial">{lang === 'ar' ? product.ar : product.name}</h1><div className="detail-price">{money(product.price)}</div><p className="detail-description">{lang === 'ar' ? product.arDescription : product.description}</p>
       <div className="selector-group"><div className="selector-head"><strong>{tr(lang, 'Colour', 'اللون')}</strong><span>{lang === 'ar' ? palette.find((p) => p.name === color)?.ar : color}</span></div><div className="detail-colors">{product.colors.map((name) => { const shade = palette.find((p) => p.name === name); const colorHex = product.colorHexes[name] || shade?.hex || '#14243D'; return <button key={name} className={`color-swatch ${color === name ? 'selected' : ''}`} aria-label={lang === 'ar' ? shade?.ar || name : name} aria-pressed={color === name} onClick={() => setColor(name)} style={{ background: colorHex }} />; })}</div></div>
       <div className="selector-group"><div className="selector-head"><strong>{tr(lang, 'Size', 'المقاس')}</strong><button className="size-guide-link" onClick={() => setSizeGuide(true)}>{tr(lang, 'Size guide', 'دليل المقاسات')} <ArrowUpRight size={13} /></button></div><div className="size-options">{product.sizes.map((s) => <button key={s} className={size === s ? 'selected' : ''} aria-pressed={size === s} onClick={() => setSize(s)}>{s}</button>)}</div>{size && !product.stock[`${color}|${size}`] && <small className="stock-note">{tr(lang, 'This option is currently out of stock.', 'هذا الخيار غير متوفر حالياً.')}</small>}</div>
      <div className="qty-row"><strong>{tr(lang, 'Quantity', 'الكمية')}</strong><div className="quantity-control"><button aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={14} /></button><span>{quantity}</span><button aria-label="Increase quantity" onClick={() => setQuantity(quantity + 1)}><Plus size={14} /></button></div></div>
      <div className="detail-actions"><button className="button button-navy wide" onClick={() => add()}>{tr(lang, 'Add to bag', 'أضف إلى الحقيبة')} <ShoppingBag size={16} /></button><button className="buy-now" onClick={() => add(true)}>{tr(lang, 'Buy now', 'اشتر الآن')} <ArrowRight size={16} /></button><button className={`wish-detail ${wishlist.includes(product.id) ? 'saved' : ''}`} aria-label="Toggle wishlist" onClick={() => toggleWish(product.id)}><Heart size={19} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} /></button></div>
      <div className="shipping-note"><Truck size={17} /><span>{tr(lang, 'Complimentary shipping over KWD 120 · Easy 30-day returns', 'شحن مجاني للطلبات فوق 120 KWD · إرجاع خلال 30 يوماً')}</span></div>
      <details className="detail-accordion" open><summary>{tr(lang, 'Fabric & care', 'القماش والعناية')} <ChevronDown size={15} /></summary><p>{product.fabric}<br />{product.care}</p></details><details className="detail-accordion"><summary>{tr(lang, 'Shipping & returns', 'الشحن والإرجاع')} <ChevronDown size={15} /></summary><p>Complimentary worldwide shipping on orders over KWD 120. Easy returns within 30 days.</p></details>
    </div>
    {sizeGuide && <Modal close={() => setSizeGuide(false)} title={tr(lang, 'A guide to your fit', 'دليل المقاسات')}><p>{tr(lang, 'Our pieces are designed for a close, comfortable fit. If you prefer a little more ease, size up.', 'صُممت قطعنا بقصة مريحة وقريبة من الجسم. إذا كنت تفضل مساحة أكبر، اختر مقاساً أعلى.')}</p><div className="size-table">{['Size','Chest','Waist','Hip'].map((x) => <strong key={x}>{x}</strong>)}{[['XS','32–34″','24–26″','34–36″'],['S','34–36″','26–28″','36–38″'],['M','36–38″','28–30″','38–40″'],['L','38–41″','30–33″','40–43″'],['XL','41–44″','33–36″','43–46″']].flatMap((row) => row.map((val,i) => <span key={`${row[0]}-${i}`}>{val}</span>))}</div></Modal>}
    <section className="section related-section"><SectionHead eyebrow="MADE TO GO TOGETHER" title={tr(lang, 'The rest of your rotation.', 'أكمل تنسيقك.')} /><ProductGrid items={related} /></section>
  </div>;
}

function QuickAdd({ product, initialColor, close }: { product: Product; initialColor: string; close: () => void }) {
  const { lang, addLine, toast } = useShop();
  const [size, setSize] = useState('');
  const [color, setColor] = useState(initialColor);
  const [quantity, setQuantity] = useState(1);
  return <Modal close={close} title={tr(lang, 'Quick add', 'إضافة سريعة')}><div className="quick-product"><img src={imageFor(product, color)} alt={`${product.name} in ${color}`} /><div><strong>{lang === 'ar' ? product.ar : product.name}</strong><p>{money(product.price)}</p></div></div><div className="selector-group"><div className="selector-head"><strong>{tr(lang, 'Colour', 'اللون')}</strong><span>{lang === 'ar' ? palette.find((p) => p.name === color)?.ar : color}</span></div><div className="detail-colors">{product.colors.map((name) => { const shade = palette.find((p) => p.name === name); return <button key={name} className={`color-swatch ${color === name ? 'selected' : ''}`} aria-label={lang === 'ar' ? shade?.ar || name : name} aria-pressed={color === name} onClick={() => setColor(name)} style={{ background: product.colorHexes[name] || shade?.hex }} />; })}</div></div><div className="selector-group"><div className="selector-head"><strong>{tr(lang, 'Size', 'المقاس')}</strong></div><div className="size-options">{product.sizes.map((s) => <button key={s} className={size === s ? 'selected' : ''} aria-pressed={size === s} onClick={() => setSize(s)}>{s}</button>)}</div></div><div className="qty-row"><strong>{tr(lang, 'Quantity', 'الكمية')}</strong><div className="quantity-control"><button onClick={() => setQuantity(Math.max(1, quantity-1))} aria-label={tr(lang, 'Decrease quantity', 'تقليل الكمية')}><Minus size={14} /></button><span>{quantity}</span><button onClick={() => setQuantity(Math.min(10, quantity+1))} aria-label={tr(lang, 'Increase quantity', 'زيادة الكمية')}><Plus size={14} /></button></div></div><button className="button button-navy wide" onClick={() => { if (!size) { toast(tr(lang, 'Select a size to add this piece.', 'اختر المقاس لإضافة هذه القطعة.')); return; } if (!product.stock[`${color}|${size}`]) { toast(tr(lang, 'That option is currently out of stock.', 'هذا الخيار غير متوفر حالياً.')); return; } void addLine({ productId: product.id, size, color, quantity }); close(); }}>{tr(lang, 'Add to bag', 'أضف إلى الحقيبة')} — {money(product.price * quantity)}</button>{(!size || (size && !product.stock[`${color}|${size}`])) && <small className="validation-hint">{!size ? tr(lang, 'Select a size to add this piece.', 'اختر المقاس لإضافة هذه القطعة.') : tr(lang, 'This size is currently out of stock.', 'هذا المقاس غير متوفر حالياً.')}</small>}</Modal>;
}

function Modal({ close, title, children }: { close: () => void; title: string; children: ReactNode }) {
  useEffect(() => { const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, [close]);
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}><section className="modal-card" role="dialog" aria-modal="true" aria-label={title}><div className="modal-head"><h2>{title}</h2><button className="icon-button" onClick={close} aria-label="Close"><X size={19} /></button></div>{children}</section></div>;
}

function BagDrawer({ close }: { close: () => void }) {
  const { lang, cart, products, changeLine, removeLine } = useShop();
  const subtotal = cart.reduce((sum, line) => sum + (products.find((p) => p.id === line.productId)?.price || 0) * line.quantity, 0);
  return <div className="drawer-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}><aside className="bag-drawer" aria-label="Shopping bag"><div className="drawer-head"><div><p className="eyebrow">YOUR EDIT</p><h2>{tr(lang, 'Your bag', 'حقيبتك')} <span>({cart.reduce((s,x) => s + x.quantity, 0)})</span></h2></div><button className="icon-button" onClick={close} aria-label="Close bag"><X size={19} /></button></div>
    <CartLines cart={cart} changeLine={changeLine} removeLine={removeLine} />
    {cart.length ? <div className="drawer-footer"><div className="subtotal-row"><span>{tr(lang, 'Subtotal', 'المجموع الفرعي')}</span><strong>{money(subtotal)}</strong></div><p>{tr(lang, 'Shipping and taxes calculated at checkout.', 'يتم احتساب الشحن والضرائب عند الدفع.')}</p><Link href="/checkout" onClick={close} className="button button-navy wide">{tr(lang, 'Continue to checkout', 'تابع للدفع')} <ArrowRight size={16} /></Link><Link href="/bag" onClick={close} className="view-bag-link">{tr(lang, 'View bag', 'عرض الحقيبة')}</Link></div> : <div className="bag-empty"><ShoppingBag size={27} /><h3>{tr(lang, 'A little room for movement.', 'مساحة صغيرة للحركة.')}</h3><p>{tr(lang, 'Your bag is waiting for a favourite.', 'حقيبتك بانتظار قطعتك المفضلة.')}</p><Link href="/collection/new-arrivals" className="button button-navy" onClick={close}>{tr(lang, 'Explore new arrivals', 'اكتشف الجديد')}</Link></div>}
  </aside></div>;
}
function CartLines({ cart, changeLine, removeLine }: { cart: Line[]; changeLine: (i: number, a: number) => void; removeLine: (i: number) => void }) {
  const { lang, products, shoppingLoading } = useShop();
  if (shoppingLoading) return <div className="cart-line-empty" role="status">{tr(lang, 'Loading your saved bag…', 'جارٍ تحميل حقيبتك المحفوظة...')}</div>;
  if (!cart.length) return <div className="cart-line-empty" />;
  return <div className="cart-lines">{cart.map((line, index) => { const product = products.find((p) => p.id === line.productId); if (!product) return null; return <article className="cart-line" key={`${line.productId}-${line.size}-${line.color}`}><Link href={`/product/${product.slug}`}><img src={imageFor(product, line.color)} alt={`${product.name} in ${line.color}`} loading="lazy" /></Link><div className="cart-line-info"><Link href={`/product/${product.slug}`}>{lang === 'ar' ? product.ar : product.name}</Link><span>{lang === 'ar' ? palette.find((p) => p.name === line.color)?.ar : line.color} / {line.size}</span><strong>{money(product.price)}</strong><div className="quantity-control small"><button aria-label={tr(lang, 'Decrease quantity', 'تقليل الكمية')} onClick={() => changeLine(index, -1)}><Minus size={12} /></button><span>{line.quantity}</span><button aria-label={tr(lang, 'Increase quantity', 'زيادة الكمية')} onClick={() => changeLine(index, 1)}><Plus size={12} /></button></div></div><button className="remove-line" aria-label={tr(lang, 'Remove item', 'إزالة المنتج')} onClick={() => removeLine(index)}><Trash2 size={15} /></button></article>; })}</div>;
}

function BagPage() {
  const { lang, cart, products, changeLine, removeLine, toast, shoppingLoading, user } = useShop();
  const [discount, setDiscount] = useState('');
  const [applied, setApplied] = useState(false);
  const subtotal = cart.reduce((sum, line) => sum + (products.find((p) => p.id === line.productId)?.price || 0) * line.quantity, 0);
  const discountAmount = applied ? subtotal * .1 : 0;
  return <div className="page-wrap bag-page"><div className="page-title-row"><div><p className="eyebrow">{tr(lang, 'YOUR ALPINE EDIT', 'اختيارك من الألب')}</p><h1 className="editorial">{tr(lang, 'Your bag', 'حقيبتك')}</h1></div><Link className="text-link" href="/collection/new-arrivals">{tr(lang, 'Continue shopping', 'متابعة التسوق')} <ArrowRight size={16} /></Link></div>
     {shoppingLoading ? <div className="empty-state" role="status">{tr(lang, 'Loading your saved bag…', 'جارٍ تحميل حقيبتك المحفوظة...')}</div> : !cart.length ? <div className="empty-state bag-page-empty"><span className="empty-mark">A.</span><h3>{tr(lang, 'Your next favourite is out there.', 'قطعتك المفضلة التالية بانتظارك.')}</h3><p>{tr(lang, 'There’s nothing in your bag yet.', 'لا توجد منتجات في حقيبتك حتى الآن.')}</p><Link className="button button-navy" href="/collection/new-arrivals">{tr(lang, 'Explore the collection', 'اكتشف المجموعة')}</Link></div> : <div className="bag-layout"><div><CartLines cart={cart} changeLine={changeLine} removeLine={removeLine} /></div><aside className="order-summary"><h2>{tr(lang, 'Order summary', 'ملخص الطلب')}</h2><div className="discount-entry"><input placeholder={tr(lang, 'Demo code: ALIGN10', 'رمز تجريبي: ALIGN10')} value={discount} onChange={(e) => setDiscount(e.target.value)} /><button onClick={() => { if (discount.toUpperCase() === 'ALIGN10') setApplied(true); else toast(tr(lang, 'Use code ALIGN10 for 10% off', 'استخدم الرمز ALIGN10 لخصم 10٪')); }}>{tr(lang, 'Apply', 'تطبيق')}</button></div>{applied && <p className="discount-success"><Check size={13} /> ALIGN10 applied · 10% off</p>}<div className="summary-row"><span>{tr(lang, 'Subtotal', 'المجموع الفرعي')}</span><span>{money(subtotal)}</span></div><div className="summary-row"><span>{tr(lang, 'Shipping', 'الشحن')}</span><span>{subtotal > 120 ? 'Complimentary' : 'KWD 8.00'}</span></div>{applied && <div className="summary-row discount"><span>ALIGN10</span><span>−{money(discountAmount)}</span></div>}<div className="summary-total"><span>{tr(lang, 'Estimated total', 'الإجمالي التقديري')}</span><strong>{money(subtotal - discountAmount + (subtotal > 120 ? 0 : 8))}</strong></div><p className="summary-tax">{tr(lang, 'Taxes calculated at checkout.', 'يتم احتساب الضرائب عند الدفع.')}</p>{!user && <p className="summary-tax">{tr(lang, 'Sign in at checkout to save your order securely.', 'سجّل الدخول عند الدفع لحفظ طلبك بأمان.')}</p>}<Link className="button button-navy wide" href="/checkout">{tr(lang, 'Continue to checkout', 'تابع للدفع')} <ArrowRight size={16} /></Link><p className="demo-note">ORDER SAVED · PAYMENT NOT CONNECTED</p></aside></div>}
  </div>;
}

function WishlistPage() {
  const { lang, wishlist, products, shoppingLoading, user } = useShop();
  const items = products.filter((p) => wishlist.includes(p.id));
  if (shoppingLoading) return <div className="page-wrap wishlist-page" role="status">{tr(lang, 'Loading your saved pieces…', 'جارٍ تحميل قطعك المحفوظة...')}</div>;
  return <div className="page-wrap wishlist-page"><div className="collection-intro"><p className="eyebrow">{tr(lang, 'SAVED FOR THE SNOWLINE', 'محفوظ لموسم الثلج')}</p><h1 className="editorial">{tr(lang, 'Your wishlist.', 'قائمة أمنياتك.')}</h1><p>{shoppingLoading ? tr(lang, 'Loading your saved pieces…', 'جارٍ تحميل قطعك المحفوظة...') : user ? tr(lang, 'Saved to your ALIGN account.', 'محفوظة في حساب ALIGN.') : tr(lang, 'The pieces you’ve got your eye on.', 'القطع التي لفتت انتباهك.')}</p></div><ProductGrid items={items} /></div>;
}

function AccountPage() {
  const { lang, user, authLoading } = useShop();
  const [, setLocation] = useLocation();
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const returnToCheckout = new URLSearchParams(window.location.search).get('return') === 'checkout';
  useEffect(() => {
    if (user && returnToCheckout) setLocation('/checkout');
  }, [user?.id, returnToCheckout]);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setError('');
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') || '').trim();
    const password = String(data.get('password') || '');
    try {
      if (mode === 'sign-up') {
        const result = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: new URL(`account${returnToCheckout ? '?return=checkout' : ''}`, `${window.location.origin}${import.meta.env.BASE_URL}`).toString(),
            data: { display_name: String(data.get('name') || '').trim(), locale: lang },
          },
        });
        if (result.error) throw result.error;
        if (result.data.session) setLocation(returnToCheckout ? '/checkout' : '/');
        else setMessage(tr(lang, 'Check your email to confirm your account, then sign in.', 'تحقق من بريدك لتأكيد الحساب، ثم سجّل الدخول.'));
      } else {
        const result = await supabase.auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;
        setLocation(returnToCheckout ? '/checkout' : '/');
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : tr(lang, 'Your account request could not be completed.', 'تعذر إكمال طلب الحساب.'));
    } finally {
      setBusy(false);
    }
  };
  const signOut = async () => {
    setBusy(true);
    const result = await supabase.auth.signOut();
    if (result.error) setError(result.error.message);
    setBusy(false);
  };
  if (authLoading) return <div className="page-wrap" role="status">{tr(lang, 'Loading your account…', 'جارٍ تحميل حسابك...')}</div>;
  return <div className="page-wrap account-page">
    <div className="collection-intro"><p className="eyebrow">{tr(lang, 'YOUR ALIGN ACCOUNT', 'حساب ALIGN الخاص بك')}</p><h1 className="editorial">{user ? tr(lang, 'Welcome back.', 'أهلاً بعودتك.') : tr(lang, 'Your account.', 'حسابك.')}</h1><p>{user ? tr(lang, 'Your wishlist and shopping bag are saved to your account.', 'قائمة أمنياتك وحقيبتك محفوظتان في حسابك.') : tr(lang, 'Sign in to keep your bag, wishlist and orders with you.', 'سجّل الدخول للاحتفاظ بحقيبتك ومفضلتك وطلباتك.')}</p></div>
    {user ? <section className="account-card"><p className="eyebrow">{tr(lang, 'SIGNED IN', 'تم تسجيل الدخول')}</p><strong data-testid="text-account-email">{user.email}</strong><p>{tr(lang, 'Your account is protected by Supabase Auth.', 'حسابك محمي عبر Supabase Auth.')}</p><button className="button button-navy" type="button" onClick={signOut} disabled={busy}>{tr(lang, 'Sign out', 'تسجيل الخروج')}</button>{error && <p className="account-error" role="alert">{error}</p>}</section> : <div className="account-layout">
      <section className="account-card">
        <div className="account-tabs"><button className={mode === 'sign-in' ? 'active' : ''} type="button" onClick={() => { setMode('sign-in'); setError(''); setMessage(''); }}>{tr(lang, 'Sign in', 'تسجيل الدخول')}</button><button className={mode === 'sign-up' ? 'active' : ''} type="button" onClick={() => { setMode('sign-up'); setError(''); setMessage(''); }}>{tr(lang, 'Create account', 'إنشاء حساب')}</button></div>
        <form className="checkout-form account-form" onSubmit={submit}>
          {mode === 'sign-up' && <label>{tr(lang, 'Full name', 'الاسم الكامل')}<input name="name" autoComplete="name" required maxLength={160} data-testid="input-account-name" /></label>}
          <label>{tr(lang, 'Email address', 'البريد الإلكتروني')}<input type="email" name="email" autoComplete="email" required maxLength={254} data-testid="input-account-email" /></label>
          <label>{tr(lang, 'Password', 'كلمة المرور')}<input type="password" name="password" autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} required minLength={8} data-testid="input-account-password" /></label>
          {error && <p className="account-error" role="alert">{error}</p>}
          {message && <p className="account-message" role="status">{message}</p>}
          <button className="button button-navy wide" type="submit" disabled={busy} data-testid="button-account-submit">{busy ? tr(lang, 'Please wait…', 'يرجى الانتظار...') : mode === 'sign-up' ? tr(lang, 'Create account', 'إنشاء حساب') : tr(lang, 'Sign in', 'تسجيل الدخول')}</button>
        </form>
        <p className="account-note">{tr(lang, 'Your bag and wishlist can be transferred from this device after sign-in.', 'يمكن نقل حقيبتك ومفضلتك من هذا الجهاز بعد تسجيل الدخول.')}</p>
      </section>
    </div>}
  </div>;
}

function CheckoutPage() {
  const { lang, cart, products, toast, clearCart, user, authLoading, shoppingLoading } = useShop();
  const [discount, setDiscount] = useState('');
  const [applied, setApplied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const subtotal = cart.reduce((sum, line) => sum + (products.find((p) => p.id === line.productId)?.price || 0) * line.quantity, 0);
  const total = Math.max(0, subtotal + (subtotal > 120 ? 0 : 8) - (applied ? subtotal * .1 : 0));
  const [, setLocation] = useLocation();
  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity() || !user) return;
    setSubmitting(true);
    const data = new FormData(form);
    const idempotencyKey = sessionStorage.getItem('align-checkout-idempotency') || crypto.randomUUID();
    sessionStorage.setItem('align-checkout-idempotency', idempotencyKey);
    try {
      const orderId = await placeCustomerOrder(idempotencyKey, {
        name: String(data.get('name') || ''),
        email: String(data.get('email') || ''),
        phone: String(data.get('phone') || ''),
        country: String(data.get('country') || ''),
        address: String(data.get('address') || ''),
        city: String(data.get('city') || ''),
        postal: String(data.get('postal') || ''),
        discount_code: applied ? 'ALIGN10' : null,
      });
      sessionStorage.removeItem('align-checkout-idempotency');
      sessionStorage.setItem('align-last-order-id', orderId);
      await clearCart();
      setLocation('/confirmation');
    } catch (error) {
      toast(error instanceof Error ? error.message : tr(lang, 'Your order could not be saved. Try again.', 'تعذر حفظ طلبك. حاول مرة أخرى.'));
    } finally {
      setSubmitting(false);
    }
  };
  return <div className="page-wrap checkout-page"><div className="collection-intro checkout-intro"><p className="eyebrow">ALIGN · SECURE ORDER</p><h1 className="editorial">{tr(lang, 'Checkout.', 'إتمام الطلب.')}</h1><p>{tr(lang, 'Your order is saved securely. Payments are not connected yet, so nothing will be charged.', 'يُحفظ طلبك بأمان. لم يتم ربط الدفع بعد، لذلك لن يتم تحصيل أي مبلغ.')}</p></div>
    {authLoading || shoppingLoading ? <div className="empty-state" role="status">{tr(lang, 'Preparing your checkout…', 'جارٍ تجهيز الدفع...')}</div> : !user ? <div className="empty-state"><UserRound size={26} /><h3>{tr(lang, 'Sign in to place your order.', 'سجّل الدخول لإتمام طلبك.')}</h3><p>{tr(lang, 'Your saved cart will be ready when you return.', 'ستبقى حقيبتك المحفوظة جاهزة عند عودتك.')}</p><Link className="button button-navy" href="/account?return=checkout">{tr(lang, 'Sign in or create an account', 'سجّل الدخول أو أنشئ حساباً')}</Link></div> : !cart.length ? <div className="empty-state"><ShoppingBag size={26} /><h3>{tr(lang, 'Your bag is empty.', 'حقيبتك فارغة.')}</h3><Link className="button button-navy" href="/collection/new-arrivals">{tr(lang, 'Find your fit', 'اكتشف ما يناسبك')}</Link></div> : <form className="checkout-layout" onSubmit={submitOrder}>
      <div className="checkout-form"><section className="form-section"><h2>01 <span>{tr(lang, 'Contact', 'التواصل')}</span></h2><label>{tr(lang, 'Full name', 'الاسم الكامل')}<input name="name" required maxLength={160} autoComplete="name" /></label><label>{tr(lang, 'Email address', 'البريد الإلكتروني')}<input name="email" type="email" required maxLength={254} autoComplete="email" defaultValue={user.email || ''} /></label><label>{tr(lang, 'Phone number', 'رقم الهاتف')}<input name="phone" type="tel" required maxLength={40} autoComplete="tel" /></label></section>
        <section className="form-section"><h2>02 <span>{tr(lang, 'Shipping address', 'عنوان الشحن')}</span></h2><label>{tr(lang, 'Country / region', 'الدولة / المنطقة')}<select name="country" required defaultValue=""><option value="" disabled>{tr(lang, 'Select country', 'اختر الدولة')}</option>{['United States','United Kingdom','United Arab Emirates','Saudi Arabia','Canada','Australia','France','Germany'].map((x) => <option key={x}>{x}</option>)}</select></label><label>{tr(lang, 'Address', 'العنوان')}<input name="address" required maxLength={240} autoComplete="street-address" /></label><div className="form-split"><label>{tr(lang, 'City', 'المدينة')}<input name="city" required maxLength={120} autoComplete="address-level2" /></label><label>{tr(lang, 'Postal code', 'الرمز البريدي')}<input name="postal" required maxLength={24} autoComplete="postal-code" /></label></div></section>
        <section className="form-section"><h2>03 <span>{tr(lang, 'Shipping method', 'طريقة الشحن')}</span></h2><div className="shipping-option"><input type="radio" name="shipping" defaultChecked /><span><strong>{tr(lang, 'Standard delivery', 'التوصيل العادي')}</strong><small>{tr(lang, '4–7 business days', '٤–٧ أيام عمل')}</small></span><b>{subtotal > 120 ? 'FREE' : 'KWD 8.00'}</b></div></section>
        <section className="form-section"><h2>04 <span>{tr(lang, 'Payment status', 'حالة الدفع')}</span></h2><div className="demo-payment"><Check size={16} /><span><strong>{tr(lang, 'Payment is not connected.', 'لم يتم ربط الدفع بعد.')}</strong><small>{tr(lang, 'This saves a pending order only; no payment will be taken.', 'سيُحفظ الطلب بحالة معلّقة فقط، ولن يتم تحصيل أي مبلغ.')}</small></span></div></section>
       </div><aside className="order-summary checkout-summary"><h2>{tr(lang, 'Your order', 'طلبك')} <span>{cart.reduce((s,x) => s + x.quantity, 0)} {tr(lang, 'items', 'قطع')}</span></h2><div className="checkout-items">{cart.map((line, i) => { const p = products.find((x) => x.id === line.productId); return p ? <div className="checkout-item" key={`${line.productId}-${i}`}><img src={imageFor(p, line.color)} alt={`${p.name} in ${line.color}`} /><div><strong>{lang === 'ar' ? p.ar : p.name}</strong><small>{line.color} · {line.size} · Qty {line.quantity}</small></div><span>{money(p.price * line.quantity)}</span></div> : null; })}</div><div className="discount-entry"><input placeholder="ALIGN10" value={discount} onChange={(e) => setDiscount(e.target.value)} /><button type="button" onClick={() => { if (discount.trim().toUpperCase() === 'ALIGN10') setApplied(true); else toast(tr(lang, 'Try the ALIGN10 code.', 'جرّب رمز ALIGN10.')); }}>{tr(lang, 'Apply', 'تطبيق')}</button></div>{applied && <p className="discount-success"><Check size={13} /> 10% discount applied</p>}<div className="summary-row"><span>{tr(lang, 'Subtotal', 'المجموع الفرعي')}</span><span>{money(subtotal)}</span></div><div className="summary-row"><span>{tr(lang, 'Shipping', 'الشحن')}</span><span>{subtotal > 120 ? 'Free' : 'KWD 8.00'}</span></div>{applied && <div className="summary-row discount"><span>ALIGN10</span><span>−{money(subtotal * .1)}</span></div>}<div className="summary-total"><span>{tr(lang, 'Total', 'الإجمالي')}</span><strong>{money(total)}</strong></div><button className="button button-navy wide" type="submit" disabled={submitting}>{submitting ? tr(lang, 'Saving order…', 'جارٍ حفظ الطلب...') : tr(lang, 'Save order · payment pending', 'حفظ الطلب · الدفع معلّق')} <ArrowRight size={16} /></button><p className="demo-note">NO PAYMENT TAKEN · ORDER STATUS: PENDING</p></aside>
    </form>}
  </div>;
}

function ConfirmationPage() {
  const { lang, user } = useShop();
  const [order, setOrder] = useState<OrderSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const orderId = sessionStorage.getItem('align-last-order-id');
    if (!user || !orderId) { setLoading(false); return; }
    let current = true;
    loadCustomerOrder(orderId).then((result) => { if (current) setOrder(result); })
      .catch((reason: unknown) => { if (current) setError(reason instanceof Error ? reason.message : 'Order details could not be loaded.'); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [user?.id]);
  if (loading) return <div className="page-wrap" role="status">{tr(lang, 'Loading your order…', 'جارٍ تحميل طلبك...')}</div>;
  return <div className="page-wrap confirmation-page"><div className="confirmation-mark"><Check size={28} /></div><p className="eyebrow">{tr(lang, 'ALIGN / ORDER SAVED · WINTER 2026', 'ALIGN / تم حفظ الطلب · شتاء 2026')}</p><h1 className="editorial">{order ? tr(lang, 'Your order is saved.', 'تم حفظ طلبك.') : tr(lang, 'Order details unavailable.', 'تفاصيل الطلب غير متاحة.')}</h1><p>{order ? tr(lang, 'No payment was taken. Payment is still pending until a payment provider is connected.', 'لم يتم تحصيل أي مبلغ. يظل الدفع معلّقاً حتى ربط مزود الدفع.') : error || tr(lang, 'Sign in with the account that placed the order to view its details.', 'سجّل الدخول بالحساب الذي أنشأ الطلب لعرض التفاصيل.')}</p>{order && <div className="confirmation-card"><div><span>{tr(lang, 'Order number', 'رقم الطلب')}</span><strong>AL-{order.id.slice(0, 8).toUpperCase()}</strong></div><div><span>{tr(lang, 'Payment status', 'حالة الدفع')}</span><strong>{tr(lang, 'Pending · unpaid', 'معلّق · غير مدفوع')}</strong></div><div><span>{tr(lang, 'Total', 'الإجمالي')}</span><strong>{money(order.total)}</strong></div><div className="confirmation-items">{order.items.map((item) => <div key={item.id}><span>{lang === 'ar' ? item.product_name_ar : item.product_name_en} · {item.color_name} · {item.size} · {item.quantity}</span><b>{money(item.line_total)}</b></div>)}</div><p className="demo-note">ORDER SAVED · PAYMENT NOT CONNECTED · NOT PAID</p></div>}<Link className="button button-navy" href="/collection/new-arrivals">{tr(lang, 'Back to the collection', 'العودة إلى المجموعة')} <ArrowRight size={16} /></Link></div>;
}

function AboutPage() {
  const { lang } = useShop();
  return <div className="about-page"><section className="about-hero"><img src="/images/alpine/alpine-hero-wide.jpg" alt="ALIGN movement campaign" /><div><p className="eyebrow light">{tr(lang, 'A NOTE FROM THE ALPINE EDIT', 'رسالة من اختيارات الألب')}</p><h1 className="editorial">{tr(lang, 'Move in your own direction.', 'تحرك بطريقتك الخاصة.')}</h1></div></section><section className="about-story"><p className="eyebrow">OUR POINT OF VIEW</p><h2 className="editorial">{tr(lang, 'Good activewear should feel like it already knows you.', 'يجب أن تشعرك الملابس الرياضية الجيدة بأنها تعرفك.')}</h2><div><p>{tr(lang, 'ALIGN is a contemporary activewear brand designed to complement every body. Combining flattering silhouettes, premium fabrics and effortless comfort, we create elevated essentials that transition seamlessly from workouts to everyday life.', 'ALIGN علامة ملابس رياضية معاصرة صُممت لتناسب كل الأجسام. نجمع بين القصات الجذابة والأقمشة الفاخرة والراحة اليومية لنصنع أساسيات أنيقة تنتقل بسلاسة من التمرين إلى الحياة اليومية.')}</p><p>{tr(lang, 'We believe confidence begins with feeling comfortable in what you wear. Every piece is designed with intention, balancing functionality, quality and timeless style.', 'نؤمن أن الثقة تبدأ بالشعور بالراحة فيما ترتديه. صُممت كل قطعة بعناية لتوازن بين العملية والجودة والأناقة الخالدة.')}</p></div></section><section className="about-values"><p className="eyebrow light">WHAT WE BELIEVE</p><h2 className="editorial">{tr(lang, 'The feeling comes first.', 'الإحساس يأتي أولاً.')}</h2><div className="values-grid"><Benefit title={tr(lang, 'Confidence in every movement', 'ثقة في كل حركة')} copy="" icon="01" /><Benefit title={tr(lang, 'Comfort without compromise', 'راحة بلا تنازل')} copy="" icon="02" /><Benefit title={tr(lang, 'Thoughtfully designed fits', 'قصات مدروسة')} copy="" icon="03" /><Benefit title={tr(lang, 'Elevated everyday essentials', 'أساسيات يومية راقية')} copy="" icon="04" /></div></section><section className="about-last"><p className="eyebrow">FIND YOUR ALIGN</p><h2 className="editorial">{tr(lang, 'The best version is the one that feels like you.', 'أفضل إطلالة هي التي تشبهك.')}</h2><Link className="button button-navy" href="/collection/women">{tr(lang, 'Explore ALIGN', 'اكتشف ALIGN')} <ArrowUpRight size={15} /></Link></section><section className="about-details"><details id="faq"><summary>FAQs <ChevronDown size={15} /></summary><p>Need a hand finding your fit? Open the ALIGN Assistant or email hello@alignwear.com. We’re happy to help.</p></details><details id="shipping"><summary>{tr(lang, 'Shipping & returns', 'الشحن والإرجاع')} <ChevronDown size={15} /></summary><p>Complimentary worldwide shipping on orders over KWD 120. Most orders arrive in 4–7 business days. Return unworn pieces within 30 days.</p></details><details id="size"><summary>{tr(lang, 'Size guide', 'دليل المقاسات')} <ChevronDown size={15} /></summary><p>Women’s styles run XS–XL. Men’s and unisex styles run XS–XXL. For a more relaxed fit, size up.</p></details><details id="privacy"><summary>Privacy & terms</summary><p>{tr(lang, 'Customer profiles, bags and wishlists are protected by account-level access. Order addresses are saved with the order. Payments are not connected, so orders remain pending and unpaid.', 'تُحمى الملفات الشخصية والحقائب وقوائم الأمنيات بصلاحيات الحساب. تُحفظ عناوين الشحن مع الطلب. الدفع غير متصل، لذا تبقى الطلبات معلّقة وغير مدفوعة.')}</p></details></section></div>;
}

function SearchOverlay({ close }: { close: () => void }) {
  const { lang, products, catalogLoading, catalogError } = useShop();
  const [query, setQuery] = useState('');
  const results = products.filter((p) => `${p.name} ${p.ar} ${p.category} ${p.colors.join(' ')}`.toLowerCase().includes(query.toLowerCase())).slice(0, 6);
  const resultColor = palette.find((entry) => query.toLowerCase().includes(entry.name.toLowerCase()) || query.toLowerCase().includes(entry.key))?.name;
  useEffect(() => { const listener = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); }; window.addEventListener('keydown', listener); return () => window.removeEventListener('keydown', listener); }, [close]);
  return <div className="modal-backdrop search-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}><section className="search-panel" role="dialog" aria-label="Product search"><div className="search-top"><Search size={20} /><input autoFocus aria-label="Search products" placeholder={tr(lang, 'Search pieces, colours, categories…', 'ابحث عن القطع أو الألوان أو الفئات...')} value={query} onChange={(e) => setQuery(e.target.value)} /><button className="icon-button" aria-label="Close search" onClick={close}><X size={19} /></button></div><div className="search-content"><p className="eyebrow">{catalogLoading ? tr(lang, 'LOADING CATALOG', 'جارٍ تحميل المنتجات') : query ? `${results.length} ${tr(lang, 'MATCHING PIECES', 'قطع مطابقة')}` : tr(lang, 'A GOOD PLACE TO START', 'بداية جيدة')}</p>{catalogError ? <p role="alert">{tr(lang, 'The catalog could not be loaded.', 'تعذر تحميل المنتجات.')}</p> : query ? results.length ? results.map((p) => { const color = resultColor ?? defaultColorFor(p); return <Link href={`/product/${p.slug}?color=${encodeURIComponent(color)}`} onClick={close} className="search-result" key={p.id}><img src={imageFor(p, color)} alt={`${p.name} in ${color}`} /><span>{lang === 'ar' ? p.ar : p.name}<small>{p.category} · {money(p.price)}</small></span><ArrowUpRight size={16} /></Link>; }) : <div className="search-empty"><h3>{tr(lang, 'No pieces found.', 'لم يتم العثور على قطع.')}</h3><p>{tr(lang, 'Try “navy”, “legging” or “tee”.', 'جرّب البحث عن كحلي أو ليغينغ أو تيشيرت.')}</p><div>{products.slice(0, 3).map((p) => <Link key={p.id} href={`/product/${p.slug}`} onClick={close}>{p.name}</Link>)}</div></div> : <div className="search-suggestions">{['leggings','navy','everyday','new arrivals'].map((word) => <button key={word} onClick={() => setQuery(word)}>{word} <ArrowUpRight size={13} /></button>)}</div>}</div></section></div>;
}

function Assistant() {
  const { lang, products } = useShop();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ from: 'assistant' | 'you'; text: string; ids?: string[] }[]>([]);
  const prompts = lang === 'ar' ? ['ساعدني في اختيار المقاس', 'نسق لي إطلالة متناسقة', 'اعرض ملابس باللون الأزرق السماوي', 'اقترح إطلالة بأقل من 100 KWD'] : ['Help me find my perfect fit.', 'Build me a matching outfit.', 'Show me baby blue activewear.', 'Recommend an outfit under KWD 100.'];
  const respond = (text: string) => {
    const lower = text.toLowerCase();
    let matches = products.filter((p) => lower.includes('pink') || lower.includes('وردي') ? p.colors.includes('Baby Pink') : lower.includes('blue') || lower.includes('سماوي') ? p.colors.includes('Baby Blue') : lower.includes('men') || lower.includes('رجال') ? p.category === 'men' : lower.includes('under') || lower.includes('100') || lower.includes('أقل') ? p.price < 55 : lower.includes('everyday') || lower.includes('يومي') ? p.category === 'unisex' : p.flag === 'BESTSELLER');
    if (lower.includes('outfit') || lower.includes('matching') || lower.includes('إطلالة')) matches = products.slice(0, 2);
    const textReply = !products.length ? tr(lang, 'The catalog is temporarily unavailable. Please try again shortly.', 'المجموعة غير متاحة مؤقتاً. يرجى المحاولة بعد قليل.') : lower.includes('size') || lower.includes('مقاس') ? tr(lang, 'Our pieces have a close, comfortable fit. Between sizes? We suggest sizing up. Most women’s styles run XS–XL; men’s and unisex styles XS–XXL.', 'قصاتنا قريبة ومريحة. إذا كنت بين مقاسين، ننصح بالمقاس الأكبر. مقاسات النساء XS–XL والرجال والقطع المشتركة XS–XXL.') : lower.includes('shipping') || lower.includes('شحن') ? tr(lang, 'We offer complimentary shipping on orders over KWD 120, with easy 30-day returns.', 'نوفر شحناً مجانياً للطلبات فوق 120 KWD وإرجاعاً سهلاً خلال 30 يوماً.') : tr(lang, 'Here are a few ALIGN pieces from our catalog that might feel right for you.', 'إليك بعض قطع ALIGN من مجموعتنا التي قد تناسبك.');
    setMessages((old) => [...old, { from: 'you', text }, { from: 'assistant', text: textReply, ids: matches.slice(0, 3).map((p) => p.id) }]);
    setInput('');
  };
  return <><button className="assistant-launch" onClick={() => setOpen(!open)} aria-label={open ? 'Close ALIGN Assistant' : 'Open ALIGN Assistant'}>{open ? <X size={19} /> : <><Sparkles size={17} /><span>ALIGN Assistant</span></>}</button>{open && <section className="assistant-panel" aria-label="ALIGN Assistant demo"><header><div className="assistant-icon"><Sparkles size={16} /></div><div><strong>ALIGN Assistant</strong><small>Catalog demo · no AI service connected</small></div><button aria-label="Close assistant" onClick={() => setOpen(false)}><X size={17} /></button></header><div className="assistant-messages"><div className="assistant-intro"><span className="eyebrow">HERE TO HELP</span><p>{tr(lang, 'Tell me what you’re looking for. I’ll find a fit from the ALIGN catalog.', 'أخبرني عمّا تبحث عنه وسأقترح لك قطعاً من مجموعة ALIGN.')}</p></div>{messages.map((m, i) => <div className={`chat-message ${m.from}`} key={i}><p>{m.text}</p>{m.ids?.map((id) => { const p = products.find((x) => x.id === id); return p ? <Link key={id} href={`/product/${p.slug}`} onClick={() => setOpen(false)}>{p.name} · {money(p.price)} <ArrowUpRight size={12} /></Link> : null; })}</div>)}{!messages.length && <div className="assistant-prompts">{prompts.map((p) => <button key={p} onClick={() => respond(p)}>{p}<ArrowRight size={13} /></button>)}</div>}</div><form className="assistant-input" onSubmit={(e) => { e.preventDefault(); if (input.trim()) respond(input); }}><input value={input} onChange={(e) => setInput(e.target.value)} placeholder={tr(lang, 'Ask ALIGN Assistant…', 'اسأل مساعد ALIGN...')} /><button aria-label="Send message" disabled={!input.trim()}><Send size={16} /></button></form></section>}</>;
}

function NotFound() {
  const { lang } = useShop();
  return <div className="page-wrap not-found"><p className="eyebrow">404 / OUT OF ALIGNMENT</p><h1 className="editorial">{tr(lang, 'This page wandered off.', 'هذه الصفحة غير متاحة.')}</h1><Link className="button button-navy" href="/">{tr(lang, 'Return home', 'العودة للرئيسية')} <ArrowLeft size={15} /></Link></div>;
}

export default App;
