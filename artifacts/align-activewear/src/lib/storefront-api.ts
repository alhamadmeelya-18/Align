import { supabase } from './supabase';
import type { Line, OrderSnapshot, Product } from './store-types';

type ProductRow = {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  price: string | number;
  flag: 'NEW' | 'BESTSELLER' | null;
  fabric_en: string;
  care_en: string;
};

type CategoryRow = { product_id: string; category_slug: string };
type VariantRow = { id: string; product_id: string; color_name: string; color_hex: string; size: string };
type ImageRow = { product_id: string; color_name: string | null; image_url: string; sort_order: number };
type AvailabilityRow = { variant_id: string; in_stock: boolean };

function fail(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

export async function loadCatalog(): Promise<Product[]> {
  const [productsResult, categoriesResult, variantsResult, imagesResult, availabilityResult] = await Promise.all([
    supabase.from('products').select('id,slug,name_en,name_ar,description_en,description_ar,price,flag,fabric_en,care_en').eq('status', 'published').order('created_at'),
    supabase.from('product_categories').select('product_id,category_slug'),
    supabase.from('product_variants').select('id,product_id,color_name,color_hex,size').order('created_at'),
    supabase.from('product_images').select('product_id,color_name,image_url,sort_order').order('sort_order'),
    supabase.from('inventory_availability').select('variant_id,in_stock'),
  ]);
  fail(productsResult.error);
  fail(categoriesResult.error);
  fail(variantsResult.error);
  fail(imagesResult.error);
  fail(availabilityResult.error);

  const productRows = (productsResult.data || []) as ProductRow[];
  const productIds = new Set(productRows.map((product) => product.id));
  const categoriesByProduct = new Map<string, string[]>();
  for (const row of (categoriesResult.data || []) as CategoryRow[]) {
    if (!productIds.has(row.product_id)) continue;
    categoriesByProduct.set(row.product_id, [...(categoriesByProduct.get(row.product_id) || []), row.category_slug]);
  }
  const variantsByProduct = new Map<string, VariantRow[]>();
  for (const row of (variantsResult.data || []) as VariantRow[]) {
    if (!productIds.has(row.product_id)) continue;
    variantsByProduct.set(row.product_id, [...(variantsByProduct.get(row.product_id) || []), row]);
  }
  const imagesByProduct = new Map<string, ImageRow[]>();
  for (const row of (imagesResult.data || []) as ImageRow[]) {
    if (!productIds.has(row.product_id)) continue;
    imagesByProduct.set(row.product_id, [...(imagesByProduct.get(row.product_id) || []), row]);
  }
  const available = new Map(((availabilityResult.data || []) as AvailabilityRow[]).map((row) => [row.variant_id, row.in_stock]));

  return productRows.map((row) => {
    const variants = variantsByProduct.get(row.id) || [];
    const images = imagesByProduct.get(row.id) || [];
    const colorHexes: Record<string, string> = {};
    const colorImages: Record<string, string> = {};
    const stock: Record<string, boolean> = {};
    for (const variant of variants) {
      colorHexes[variant.color_name] = variant.color_hex;
      stock[`${variant.color_name}|${variant.size}`] = available.get(variant.id) ?? false;
    }
    for (const image of images) {
      if (image.color_name && !colorImages[image.color_name]) colorImages[image.color_name] = image.image_url;
    }
    const categories = categoriesByProduct.get(row.id) || [];
    const category = (categories.find((item) => item === 'women' || item === 'men' || item === 'unisex') || 'women') as Product['category'];
    const colorOrder = ['Midnight Navy', 'Baby Blue', 'Deep Burgundy', 'Baby Pink', 'Soft Ivory'];
    const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    const colors = [...new Set(variants.map((variant) => variant.color_name))]
      .sort((a, b) => colorOrder.indexOf(a) - colorOrder.indexOf(b));
    const sizes = [...new Set(variants.map((variant) => variant.size))]
      .sort((a, b) => sizeOrder.indexOf(a) - sizeOrder.indexOf(b));
    return {
      id: row.id,
      slug: row.slug,
      name: row.name_en,
      ar: row.name_ar,
      description: row.description_en,
      arDescription: row.description_ar,
      price: Number(row.price),
      category,
      categories,
      colors,
      colorHexes,
      colorImages,
      stock,
      sizes,
      image: images[0]?.image_url || '',
      flag: row.flag || undefined,
      fabric: row.fabric_en,
      care: row.care_en,
    };
  });
}

export async function getOrCreateOpenCart(userId: string): Promise<string> {
  const current = await supabase.from('carts').select('id').eq('user_id', userId).eq('status', 'open').maybeSingle();
  fail(current.error);
  if (current.data?.id) return current.data.id as string;

  const created = await supabase.from('carts').insert({ user_id: userId }).select('id').single();
  if (created.error?.code === '23505') {
    const retry = await supabase.from('carts').select('id').eq('user_id', userId).eq('status', 'open').single();
    fail(retry.error);
    if (!retry.data) throw new Error('Your active shopping bag could not be created.');
    return retry.data.id as string;
  }
  fail(created.error);
  if (!created.data) throw new Error('Your active shopping bag could not be created.');
  return created.data.id as string;
}

async function loadCartLines(cartId: string): Promise<Line[]> {
  const items = await supabase.from('cart_items').select('id,variant_id,quantity').eq('cart_id', cartId);
  fail(items.error);
  const rows = (items.data || []) as Array<{ id: string; variant_id: string; quantity: number }>;
  if (!rows.length) return [];
  const variants = await supabase.from('product_variants').select('id,product_id,color_name,size').in('id', rows.map((row) => row.variant_id));
  fail(variants.error);
  const byId = new Map(((variants.data || []) as Array<{ id: string; product_id: string; color_name: string; size: string }>).map((variant) => [variant.id, variant]));
  return rows.flatMap((row) => {
    const variant = byId.get(row.variant_id);
    return variant ? [{
      productId: variant.product_id,
      size: variant.size,
      color: variant.color_name,
      quantity: row.quantity,
      cartItemId: row.id,
      variantId: row.variant_id,
    }] : [];
  });
}

export async function loadCustomerShoppingData(
  userId: string,
  guestCart: Line[],
  guestWishlist: string[],
): Promise<{ cartId: string; cart: Line[]; wishlist: string[] }> {
  const cartId = await getOrCreateOpenCart(userId);
  if (guestCart.length) {
    const productIds = [...new Set(guestCart.map((line) => line.productId))];
    const variants = await supabase.from('product_variants').select('id,product_id,color_name,size').in('product_id', productIds);
    fail(variants.error);
    const matches = (variants.data || []) as VariantRow[];
    const current = await supabase.from('cart_items').select('id,variant_id,quantity').eq('cart_id', cartId);
    fail(current.error);
    const existing = new Map(((current.data || []) as Array<{ id: string; variant_id: string; quantity: number }>).map((item) => [item.variant_id, item]));
    for (const line of guestCart) {
      const variant = matches.find((item) => item.product_id === line.productId && item.color_name === line.color && item.size === line.size);
      if (!variant) continue;
      const old = existing.get(variant.id);
      const quantity = Math.min(10, (old?.quantity || 0) + line.quantity);
      const result = old
        ? await supabase.from('cart_items').update({ quantity, updated_at: new Date().toISOString() }).eq('id', old.id)
        : await supabase.from('cart_items').insert({ cart_id: cartId, variant_id: variant.id, quantity });
      fail(result.error);
    }
  }
  if (guestWishlist.length) {
    const wishResult = await supabase.from('wishlists').upsert(
      [...new Set(guestWishlist)].map((product_id) => ({ user_id: userId, product_id })),
      { onConflict: 'user_id,product_id', ignoreDuplicates: true },
    );
    fail(wishResult.error);
  }
  const [cart, wishlistResult] = await Promise.all([
    loadCartLines(cartId),
    supabase.from('wishlists').select('product_id').eq('user_id', userId),
  ]);
  fail(wishlistResult.error);
  return { cartId, cart, wishlist: ((wishlistResult.data || []) as Array<{ product_id: string }>).map((row) => row.product_id) };
}

export async function addCustomerCartLine(cartId: string, line: Line): Promise<Line[]> {
  const variant = await supabase.from('product_variants').select('id').eq('product_id', line.productId).eq('color_name', line.color).eq('size', line.size).single();
  fail(variant.error);
  if (!variant.data) throw new Error('The selected colour and size are not available.');
  const existing = await supabase.from('cart_items').select('id,quantity').eq('cart_id', cartId).eq('variant_id', variant.data.id).maybeSingle();
  fail(existing.error);
  const quantity = Math.min(10, (existing.data?.quantity || 0) + line.quantity);
  const result = existing.data
    ? await supabase.from('cart_items').update({ quantity, updated_at: new Date().toISOString() }).eq('id', existing.data.id)
    : await supabase.from('cart_items').insert({ cart_id: cartId, variant_id: variant.data.id, quantity });
  fail(result.error);
  return loadCartLines(cartId);
}

export async function changeCustomerCartLine(cartId: string, line: Line, amount: number): Promise<Line[]> {
  if (!line.cartItemId) return loadCartLines(cartId);
  const quantity = Math.min(10, Math.max(1, line.quantity + amount));
  const result = await supabase.from('cart_items').update({ quantity, updated_at: new Date().toISOString() }).eq('id', line.cartItemId);
  fail(result.error);
  return loadCartLines(cartId);
}

export async function removeCustomerCartLine(cartId: string, line: Line): Promise<Line[]> {
  if (!line.cartItemId) return loadCartLines(cartId);
  const result = await supabase.from('cart_items').delete().eq('id', line.cartItemId);
  fail(result.error);
  return loadCartLines(cartId);
}

export async function setCustomerWishlist(userId: string, productId: string, isSaved: boolean): Promise<string[]> {
  const result = isSaved
    ? await supabase.from('wishlists').delete().eq('user_id', userId).eq('product_id', productId)
    : await supabase.from('wishlists').upsert({ user_id: userId, product_id: productId }, { onConflict: 'user_id,product_id' });
  fail(result.error);
  const refreshed = await supabase.from('wishlists').select('product_id').eq('user_id', userId);
  fail(refreshed.error);
  return ((refreshed.data || []) as Array<{ product_id: string }>).map((row) => row.product_id);
}

export async function placeCustomerOrder(
  idempotencyKey: string,
  address: Record<string, string | null>,
): Promise<string> {
  const result = await supabase.rpc('place_align_order', {
    p_idempotency_key: idempotencyKey,
    p_shipping_address: address,
  });
  fail(result.error);
  return result.data as string;
}

export async function loadCustomerOrder(orderId: string): Promise<OrderSnapshot | null> {
  const orderResult = await supabase
    .from('orders')
    .select('id,status,payment_status,currency,subtotal,shipping_total,discount_amount,total,created_at')
    .eq('id', orderId)
    .maybeSingle();
  fail(orderResult.error);
  if (!orderResult.data) return null;
  const itemsResult = await supabase
    .from('order_items')
    .select('id,product_id,product_name_en,product_name_ar,color_name,size,quantity,unit_price,line_total')
    .eq('order_id', orderId);
  fail(itemsResult.error);
  return {
    ...(orderResult.data as Omit<OrderSnapshot, 'items'>),
    subtotal: Number(orderResult.data.subtotal),
    shipping_total: Number(orderResult.data.shipping_total),
    discount_amount: Number(orderResult.data.discount_amount),
    total: Number(orderResult.data.total),
    items: ((itemsResult.data || []) as OrderSnapshot['items']).map((item) => ({
      ...item,
      unit_price: Number(item.unit_price),
      line_total: Number(item.line_total),
    })),
  };
}
