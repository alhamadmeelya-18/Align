-- Split catalog and inventory permissions; customers may only shop published catalog records.
create or replace function public.has_align_role(p_role text)
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.align_staff
    where user_id = (select auth.uid()) and role = p_role
  )
$$;
revoke all on function public.has_align_role(text) from public;
grant execute on function public.has_align_role(text) to authenticated;

drop policy if exists categories_staff_manage on public.categories;
create policy categories_staff_manage on public.categories for all to authenticated
using (public.has_align_role('catalog_admin'))
with check (public.has_align_role('catalog_admin'));

drop policy if exists products_staff_manage on public.products;
create policy products_staff_manage on public.products for all to authenticated
using (public.has_align_role('catalog_admin'))
with check (public.has_align_role('catalog_admin'));

drop policy if exists product_categories_staff_manage on public.product_categories;
create policy product_categories_staff_manage on public.product_categories for all to authenticated
using (public.has_align_role('catalog_admin'))
with check (public.has_align_role('catalog_admin'));

drop policy if exists variants_staff_manage on public.product_variants;
create policy variants_staff_manage on public.product_variants for all to authenticated
using (public.has_align_role('catalog_admin'))
with check (public.has_align_role('catalog_admin'));

drop policy if exists images_staff_manage on public.product_images;
create policy images_staff_manage on public.product_images for all to authenticated
using (public.has_align_role('catalog_admin'))
with check (public.has_align_role('catalog_admin'));

drop policy if exists inventory_staff_manage on public.variant_inventory;
create policy inventory_staff_manage on public.variant_inventory for all to authenticated
using (public.has_align_role('inventory_manager'))
with check (public.has_align_role('inventory_manager'));

drop policy if exists wishlist_self_manage on public.wishlists;
create policy wishlist_self_manage on public.wishlists for all to authenticated
using (
  user_id=(select auth.uid())
  and exists (select 1 from public.products p where p.id=wishlists.product_id and p.status='published')
)
with check (
  user_id=(select auth.uid())
  and exists (select 1 from public.products p where p.id=wishlists.product_id and p.status='published')
);

drop policy if exists cart_items_self_manage on public.cart_items;
create policy cart_items_self_manage on public.cart_items for all to authenticated
using (
  exists (
    select 1 from public.carts c where c.id=cart_items.cart_id and c.user_id=(select auth.uid())
  )
  and exists (
    select 1 from public.product_variants v
    join public.products p on p.id=v.product_id
    where v.id=cart_items.variant_id and p.status='published'
  )
)
with check (
  exists (
    select 1 from public.carts c where c.id=cart_items.cart_id and c.user_id=(select auth.uid())
  )
  and exists (
    select 1 from public.product_variants v
    join public.products p on p.id=v.product_id
    where v.id=cart_items.variant_id and p.status='published'
  )
);
