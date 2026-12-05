import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { products, type Product } from '@/data/products';

export type BagLine = { slug: string; size: string; color: string; qty: number };

const BAG_KEY = 'align-winter-bag';
const WISH_KEY = 'align-winter-wishlist';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

type StoreCtx = {
  bag: BagLine[];
  wishlist: string[];
  bagCount: number;
  subtotal: number;
  addToBag: (line: BagLine) => void;
  setQty: (index: number, qty: number) => void;
  updateLine: (index: number, patch: Partial<BagLine>) => void;
  removeLine: (index: number) => void;
  clearBag: () => void;
  toggleWish: (slug: string) => void;
  isWished: (slug: string) => boolean;
  bagOpen: boolean;
  setBagOpen: (v: boolean) => void;
};

const Ctx = createContext<StoreCtx | null>(null);

export const bySlug = (slug: string): Product | undefined => products.find((p) => p.slug === slug);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [bag, setBag] = useState<BagLine[]>(() =>
    load<BagLine[]>(BAG_KEY, []).filter((l) => bySlug(l.slug)),
  );
  const [wishlist, setWish] = useState<string[]>(() => load<string[]>(WISH_KEY, []).filter((s) => bySlug(s)));
  const [bagOpen, setBagOpen] = useState(false);

  useEffect(() => localStorage.setItem(BAG_KEY, JSON.stringify(bag)), [bag]);
  useEffect(() => localStorage.setItem(WISH_KEY, JSON.stringify(wishlist)), [wishlist]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === BAG_KEY) setBag(load(BAG_KEY, []));
      if (e.key === WISH_KEY) setWish(load(WISH_KEY, []));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addToBag = useCallback((line: BagLine) => {
    setBag((b) => {
      const i = b.findIndex((l) => l.slug === line.slug && l.size === line.size && l.color === line.color);
      if (i >= 0) return b.map((l, j) => (j === i ? { ...l, qty: Math.min(10, l.qty + line.qty) } : l));
      return [...b, line];
    });
  }, []);

  const setQty = useCallback(
    (index: number, qty: number) =>
      setBag((b) => (qty < 1 ? b.filter((_, j) => j !== index) : b.map((l, j) => (j === index ? { ...l, qty: Math.min(10, qty) } : l)))),
    [],
  );
  const updateLine = useCallback((index: number, patch: Partial<BagLine>) => {
    setBag((b) => {
      const next = b.map((l, j) => (j === index ? { ...l, ...patch } : l));
      // merge duplicates created by variant change
      const merged: BagLine[] = [];
      next.forEach((l) => {
        const m = merged.find((x) => x.slug === l.slug && x.size === l.size && x.color === l.color);
        if (m) m.qty = Math.min(10, m.qty + l.qty);
        else merged.push({ ...l });
      });
      return merged;
    });
  }, []);
  const removeLine = useCallback((index: number) => setBag((b) => b.filter((_, j) => j !== index)), []);
  const clearBag = useCallback(() => setBag([]), []);
  const toggleWish = useCallback(
    (slug: string) => setWish((w) => (w.includes(slug) ? w.filter((s) => s !== slug) : [...w, slug])),
    [],
  );

  const value = useMemo<StoreCtx>(() => {
    const subtotal = bag.reduce((s, l) => s + (bySlug(l.slug)?.price ?? 0) * l.qty, 0);
    return {
      bag,
      wishlist,
      bagCount: bag.reduce((s, l) => s + l.qty, 0),
      subtotal,
      addToBag,
      setQty,
      updateLine,
      removeLine,
      clearBag,
      toggleWish,
      isWished: (s) => wishlist.includes(s),
      bagOpen,
      setBagOpen,
    };
  }, [bag, wishlist, bagOpen, addToBag, setQty, updateLine, removeLine, clearBag, toggleWish]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useStore outside provider');
  return c;
}
