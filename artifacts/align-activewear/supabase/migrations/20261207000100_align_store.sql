-- ALIGN catalog, customer-owned shopping data, and inventory-safe order foundation.
-- IDs for existing catalog products remain stable (p1, p2, …) for cart migration.
create extension if not exists pgcrypto;

create table if not exists public.categories (
  slug text primary key,
  name_en text not null,
  name_ar text not null,
  description_en text not null default '',
  description_ar text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  name_en text not null,
  name_ar text not null,
  description_en text not null default '',
  description_ar text not null default '',
  price numeric(10,3) not null check (price >= 0),
  fabric_en text not null default '',
  care_en text not null default '',
  status text not null default 'draft' check (status in ('draft','published','archived')),
  flag text check (flag in ('NEW','BESTSELLER')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_published_slug_idx on public.products(slug) where status='published';

create table if not exists public.product_categories (
  product_id text not null references public.products(id) on delete cascade,
  category_slug text not null references public.categories(slug) on delete cascade,
  primary key (product_id, category_slug)
);
create index if not exists product_categories_slug_idx on public.product_categories(category_slug, product_id);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  color_name text not null,
  color_hex text not null,
  size text not null,
  sku text not null unique,
  created_at timestamptz not null default now(),
  unique (product_id, color_name, size)
);
create index if not exists product_variants_product_idx on public.product_variants(product_id);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  color_name text,
  image_url text not null,
  alt_en text not null default '',
  alt_ar text not null default '',
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  unique (product_id, color_name, sort_order)
);
create index if not exists product_images_product_idx on public.product_images(product_id, sort_order);

create table if not exists public.variant_inventory (
  variant_id uuid primary key references public.product_variants(id) on delete cascade,
  quantity_on_hand integer not null default 0 check (quantity_on_hand >= 0),
  quantity_reserved integer not null default 0 check (quantity_reserved >= 0),
  updated_at timestamptz not null default now(),
  check (quantity_reserved <= quantity_on_hand)
);

create table if not exists public.customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  locale text not null default 'en' check (locale in ('en','ar')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.align_staff (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('catalog_admin','inventory_manager')),
  primary key (user_id, role),
  created_at timestamptz not null default now()
);

create table if not exists public.wishlists (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'open' check (status in ('open','converted','abandoned')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists carts_one_open_per_user on public.carts(user_id) where status='open';

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  quantity integer not null check (quantity between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (cart_id, variant_id)
);
create index if not exists cart_items_cart_idx on public.cart_items(cart_id);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  idempotency_key text not null,
  status text not null default 'pending_payment' check (status in ('pending_payment','paid','cancelled','fulfilled')),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','refunded')),
  currency text not null default 'KWD' check (currency='KWD'),
  subtotal numeric(10,3) not null check (subtotal >= 0),
  shipping_total numeric(10,3) not null default 0 check (shipping_total >= 0),
  discount_code text,
  discount_amount numeric(10,3) not null default 0 check (discount_amount >= 0),
  total numeric(10,3) not null check (total >= 0),
  shipping_address jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, idempotency_key)
);
create index if not exists orders_user_created_idx on public.orders(user_id, created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  product_id text not null,
  product_slug text not null,
  product_name_en text not null,
  product_name_ar text not null,
  color_name text not null,
  size text not null,
  quantity integer not null check (quantity between 1 and 10),
  unit_price numeric(10,3) not null check (unit_price >= 0),
  line_total numeric(10,3) not null check (line_total >= 0)
);
create index if not exists order_items_order_idx on public.order_items(order_id);

create or replace function public.is_align_staff()
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.align_staff where user_id = (select auth.uid()))
$$;
revoke all on function public.is_align_staff() from public;
grant execute on function public.is_align_staff() to authenticated;

-- Customers receive an empty profile on account creation; no client-supplied user id.
create or replace function public.create_align_profile()
returns trigger language plpgsql security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.customer_profiles(user_id, display_name, locale)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name',''),
    case when new.raw_user_meta_data ->> 'locale' = 'ar' then 'ar' else 'en' end
  ) on conflict (user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists align_auth_user_profile on auth.users;
create trigger align_auth_user_profile after insert on auth.users
for each row execute function public.create_align_profile();

-- Customers can read availability without seeing exact on-hand quantities.
create or replace view public.inventory_availability as
select vi.variant_id, (vi.quantity_on_hand > vi.quantity_reserved) as in_stock
from public.variant_inventory vi;

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_categories enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.variant_inventory enable row level security;
alter table public.customer_profiles enable row level security;
alter table public.align_staff enable row level security;
alter table public.wishlists enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists categories_public_read on public.categories;
create policy categories_public_read on public.categories for select to anon, authenticated using (
  exists (select 1 from public.product_categories pc join public.products p on p.id=pc.product_id
          where pc.category_slug=categories.slug and p.status='published')
);
drop policy if exists categories_staff_manage on public.categories;
create policy categories_staff_manage on public.categories for all to authenticated using (public.is_align_staff()) with check (public.is_align_staff());

drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products for select to anon, authenticated using (status='published');
drop policy if exists products_staff_manage on public.products;
create policy products_staff_manage on public.products for all to authenticated using (public.is_align_staff()) with check (public.is_align_staff());

drop policy if exists product_categories_public_read on public.product_categories;
create policy product_categories_public_read on public.product_categories for select to anon, authenticated using (
  exists (select 1 from public.products p where p.id=product_categories.product_id and p.status='published')
);
drop policy if exists product_categories_staff_manage on public.product_categories;
create policy product_categories_staff_manage on public.product_categories for all to authenticated using (public.is_align_staff()) with check (public.is_align_staff());

drop policy if exists variants_public_read on public.product_variants;
create policy variants_public_read on public.product_variants for select to anon, authenticated using (
  exists (select 1 from public.products p where p.id=product_variants.product_id and p.status='published')
);
drop policy if exists variants_staff_manage on public.product_variants;
create policy variants_staff_manage on public.product_variants for all to authenticated using (public.is_align_staff()) with check (public.is_align_staff());

drop policy if exists images_public_read on public.product_images;
create policy images_public_read on public.product_images for select to anon, authenticated using (
  exists (select 1 from public.products p where p.id=product_images.product_id and p.status='published')
);
drop policy if exists images_staff_manage on public.product_images;
create policy images_staff_manage on public.product_images for all to authenticated using (public.is_align_staff()) with check (public.is_align_staff());

drop policy if exists inventory_staff_manage on public.variant_inventory;
create policy inventory_staff_manage on public.variant_inventory for all to authenticated using (public.is_align_staff()) with check (public.is_align_staff());

drop policy if exists profile_self_read on public.customer_profiles;
create policy profile_self_read on public.customer_profiles for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists profile_self_update on public.customer_profiles;
create policy profile_self_update on public.customer_profiles for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
drop policy if exists staff_self_read on public.align_staff;
create policy staff_self_read on public.align_staff for select to authenticated using (user_id=(select auth.uid()));

drop policy if exists wishlist_self_manage on public.wishlists;
create policy wishlist_self_manage on public.wishlists for all to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
drop policy if exists carts_self_manage on public.carts;
create policy carts_self_manage on public.carts for all to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
drop policy if exists cart_items_self_manage on public.cart_items;
create policy cart_items_self_manage on public.cart_items for all to authenticated using (
  exists (select 1 from public.carts c where c.id=cart_items.cart_id and c.user_id=(select auth.uid()))
) with check (
  exists (select 1 from public.carts c where c.id=cart_items.cart_id and c.user_id=(select auth.uid()))
);
drop policy if exists orders_self_read on public.orders;
create policy orders_self_read on public.orders for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists order_items_self_read on public.order_items;
create policy order_items_self_read on public.order_items for select to authenticated using (
  exists (select 1 from public.orders o where o.id=order_items.order_id and o.user_id=(select auth.uid()))
);

grant select on public.categories, public.products, public.product_categories, public.product_variants, public.product_images, public.inventory_availability to anon, authenticated;
grant select, update on public.customer_profiles to authenticated;
grant select on public.align_staff to authenticated;
grant select, insert, update, delete on public.wishlists, public.carts, public.cart_items to authenticated;
grant select on public.orders, public.order_items to authenticated;
grant select, insert, update, delete on public.variant_inventory to authenticated;
grant insert, update, delete on public.categories, public.products, public.product_categories, public.product_variants, public.product_images to authenticated;

-- One transaction per RPC call, serialized per user/idempotency key; inventory rows are locked
-- before checking and decrementing. No payment is taken or marked paid here.
create or replace function public.place_align_order(
  p_idempotency_key text,
  p_shipping_address jsonb default '{}'::jsonb
)
returns uuid
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := (select auth.uid());
  v_order uuid;
  v_cart uuid;
  v_subtotal numeric(10,3);
  v_shipping numeric(10,3);
  v_discount numeric(10,3);
begin
  if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
  if p_idempotency_key is null or length(p_idempotency_key) < 12 or length(p_idempotency_key) > 128 then
    raise exception 'A valid idempotency key is required' using errcode='22023';
  end if;
  if jsonb_typeof(coalesce(p_shipping_address,'{}'::jsonb)) <> 'object' then
    raise exception 'Shipping address must be an object' using errcode='22023';
  end if;
  if coalesce(length(trim(p_shipping_address->>'name')),0) not between 1 and 160
    or coalesce(length(trim(p_shipping_address->>'email')),0) not between 3 and 254
    or coalesce(length(trim(p_shipping_address->>'phone')),0) not between 3 and 40
    or coalesce(length(trim(p_shipping_address->>'address')),0) not between 1 and 240
    or coalesce(length(trim(p_shipping_address->>'city')),0) not between 1 and 120
    or coalesce(length(trim(p_shipping_address->>'postal')),0) not between 1 and 24
    or coalesce(p_shipping_address->>'country','') not in (
      'United States','United Kingdom','United Arab Emirates','Saudi Arabia',
      'Canada','Australia','France','Germany'
    ) then
    raise exception 'Complete and valid shipping details are required' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(v_user::text || ':' || p_idempotency_key, 0));
  select id into v_order from public.orders where user_id=v_user and idempotency_key=p_idempotency_key;
  if v_order is not null then return v_order; end if;
  select id into v_cart from public.carts where user_id=v_user and status='open' for update;
  if v_cart is null then raise exception 'No open cart' using errcode='P0002'; end if;

  perform vi.variant_id
  from public.cart_items ci
  join public.product_variants pv on pv.id=ci.variant_id
  join public.products p on p.id=pv.product_id and p.status='published'
  join public.variant_inventory vi on vi.variant_id=pv.id
  where ci.cart_id=v_cart
  order by vi.variant_id
  for update of vi;

  if not exists (select 1 from public.cart_items where cart_id=v_cart) then
    raise exception 'Your cart is empty' using errcode='P0002';
  end if;
  if exists (
    select 1 from public.cart_items ci
    join public.product_variants pv on pv.id=ci.variant_id
    join public.products p on p.id=pv.product_id and p.status='published'
    left join public.variant_inventory vi on vi.variant_id=pv.id
    where ci.cart_id=v_cart and (vi.variant_id is null or vi.quantity_on_hand-vi.quantity_reserved < ci.quantity)
  ) then raise exception 'One or more selected variants are out of stock' using errcode='P0001'; end if;

  select round(sum(p.price*ci.quantity),3) into v_subtotal
  from public.cart_items ci
  join public.product_variants pv on pv.id=ci.variant_id
  join public.products p on p.id=pv.product_id and p.status='published'
  where ci.cart_id=v_cart;
  if v_subtotal is null then raise exception 'Your cart has no published products' using errcode='P0001'; end if;
  v_shipping := case when v_subtotal > 120 then 0 else 8 end;
  if upper(coalesce(p_shipping_address->>'discount_code','')) in ('','NONE') then
    v_discount := 0;
  elsif upper(p_shipping_address->>'discount_code') = 'ALIGN10' then
    v_discount := round(v_subtotal * 0.10,3);
  else
    raise exception 'Discount code is not valid' using errcode='22023';
  end if;

  insert into public.orders(user_id,idempotency_key,status,payment_status,currency,subtotal,shipping_total,discount_code,discount_amount,total,shipping_address)
  values (v_user,p_idempotency_key,'pending_payment','pending','KWD',v_subtotal,v_shipping,nullif(upper(p_shipping_address->>'discount_code'),'NONE'),v_discount,v_subtotal+v_shipping-v_discount,p_shipping_address-'discount_code')
  returning id into v_order;

  insert into public.order_items(order_id,variant_id,product_id,product_slug,product_name_en,product_name_ar,color_name,size,quantity,unit_price,line_total)
  select v_order,pv.id,p.id,p.slug,p.name_en,p.name_ar,pv.color_name,pv.size,ci.quantity,p.price,round(p.price*ci.quantity,3)
  from public.cart_items ci
  join public.product_variants pv on pv.id=ci.variant_id
  join public.products p on p.id=pv.product_id and p.status='published'
  where ci.cart_id=v_cart;

  update public.variant_inventory vi set quantity_on_hand=vi.quantity_on_hand-ci.quantity, updated_at=now()
  from public.cart_items ci
  where ci.cart_id=v_cart and ci.variant_id=vi.variant_id;
  update public.carts set status='converted',updated_at=now() where id=v_cart;
  return v_order;
end;
$$;
revoke all on function public.place_align_order(text,jsonb) from public;
grant execute on function public.place_align_order(text,jsonb) to authenticated;
