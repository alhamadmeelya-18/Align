import { useEffect } from 'react';
import { asset } from '@/data/products';

export type CollectionKey = 'women' | 'men' | 'ski' | 'equipment';

export const collections: Record<
  CollectionKey,
  { title: string; nav: string; kicker: string; blurb: string; image: () => string }
> = {
  women: {
    title: 'Women',
    nav: 'Women',
    kicker: 'Fitted for the cold',
    blurb: 'Sculpted sets, long-sleeve layers and après pieces cut close to the body, built to warm up on the lift and stay sharp at the table.',
    image: () => asset('images/campaign-women.jpg'),
  },
  men: {
    title: 'Men',
    nav: 'Men',
    kicker: 'Quiet performance',
    blurb: 'Training layers, brushed fleece and clean-lined outerwear for early tracks, long transfers and the walk back to the chalet.',
    image: () => asset('images/campaign-men.jpg'),
  },
  ski: {
    title: 'Ski Collection',
    nav: 'Ski Collection',
    kicker: 'From first chair',
    blurb: 'Insulated jackets, shell pants, suits and base layers for women and men, tuned for warmth without the bulk.',
    image: () => asset('images/campaign-ski.jpg'),
  },
  equipment: {
    title: 'Ski Equipment',
    nav: 'Ski Equipment',
    kicker: 'The hardware',
    blurb: 'Skis, boards, boots, helmets, goggles and protection, edited down to what we would pack ourselves.',
    image: () => asset('images/campaign-equipment.jpg'),
  },
};

export const isCollection = (c: string | undefined): c is CollectionKey => !!c && c in collections;

export function useMeta(title: string, description: string) {
  useEffect(() => {
    document.title = title ? `${title} | ALIGN` : 'ALIGN | Winter Activewear';
    let m = document.querySelector('meta[name="description"]');
    if (!m) {
      m = document.createElement('meta');
      m.setAttribute('name', 'description');
      document.head.appendChild(m);
    }
    m.setAttribute('content', description);
  }, [title, description]);
}
