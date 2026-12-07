export type Product = {
  id: string;
  slug: string;
  name: string;
  ar: string;
  description: string;
  arDescription: string;
  price: number;
  category: 'women' | 'men' | 'unisex';
  categories: string[];
  colors: string[];
  colorHexes: Record<string, string>;
  colorImages: Record<string, string>;
  stock: Record<string, boolean>;
  sizes: string[];
  image: string;
  flag?: 'NEW' | 'BESTSELLER';
  fabric: string;
  care: string;
};

export type Line = {
  productId: string;
  size: string;
  color: string;
  quantity: number;
  cartItemId?: string;
  variantId?: string;
};

export type OrderSnapshot = {
  id: string;
  status: 'pending_payment' | 'paid' | 'cancelled' | 'fulfilled';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  currency: 'KWD';
  subtotal: number;
  shipping_total: number;
  discount_amount: number;
  total: number;
  created_at: string;
  items: Array<{
    id: string;
    product_id: string;
    product_name_en: string;
    product_name_ar: string;
    color_name: string;
    size: string;
    quantity: number;
    unit_price: number;
    line_total: number;
  }>;
};
