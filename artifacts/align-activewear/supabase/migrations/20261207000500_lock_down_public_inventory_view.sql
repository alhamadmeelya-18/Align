-- Inventory availability is public, exact inventory counts are not. Make the
-- view SECURITY INVOKER and grant only its two projected columns to storefront roles.
alter table public.variant_inventory
  add column if not exists in_stock boolean
  generated always as (quantity_on_hand > quantity_reserved) stored;

drop policy if exists inventory_public_availability on public.variant_inventory;
create policy inventory_public_availability on public.variant_inventory for select to anon, authenticated
using (
  exists (
    select 1
    from public.product_variants v
    join public.products p on p.id=v.product_id
    where v.id=variant_inventory.variant_id and p.status='published'
  )
);

revoke select on public.variant_inventory from anon, authenticated;
grant select (variant_id, in_stock) on public.variant_inventory to anon, authenticated;

create or replace view public.inventory_availability
with (security_invoker=true)
as select vi.variant_id, vi.in_stock from public.variant_inventory vi;
grant select on public.inventory_availability to anon, authenticated;

-- Move SECURITY DEFINER helpers out of the exposed PostgREST schema.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.has_align_role(p_role text)
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.align_staff
    where user_id = (select auth.uid()) and role = p_role
  )
$$;
revoke all on function private.has_align_role(text) from public, anon;
grant execute on function private.has_align_role(text) to authenticated;

drop policy if exists categories_staff_manage on public.categories;
create policy categories_staff_manage on public.categories for all to authenticated
using (private.has_align_role('catalog_admin'))
with check (private.has_align_role('catalog_admin'));
drop policy if exists products_staff_manage on public.products;
create policy products_staff_manage on public.products for all to authenticated
using (private.has_align_role('catalog_admin'))
with check (private.has_align_role('catalog_admin'));
drop policy if exists product_categories_staff_manage on public.product_categories;
create policy product_categories_staff_manage on public.product_categories for all to authenticated
using (private.has_align_role('catalog_admin'))
with check (private.has_align_role('catalog_admin'));
drop policy if exists variants_staff_manage on public.product_variants;
create policy variants_staff_manage on public.product_variants for all to authenticated
using (private.has_align_role('catalog_admin'))
with check (private.has_align_role('catalog_admin'));
drop policy if exists images_staff_manage on public.product_images;
create policy images_staff_manage on public.product_images for all to authenticated
using (private.has_align_role('catalog_admin'))
with check (private.has_align_role('catalog_admin'));
drop policy if exists inventory_staff_manage on public.variant_inventory;
create policy inventory_staff_manage on public.variant_inventory for all to authenticated
using (private.has_align_role('inventory_manager'))
with check (private.has_align_role('inventory_manager'));

drop function if exists public.has_align_role(text);
drop function if exists public.is_align_staff();

-- This function is only invoked by the auth.users trigger, never through the API.
drop trigger if exists align_auth_user_profile on auth.users;
drop function if exists public.create_align_profile();
create or replace function private.create_align_profile()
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
revoke all on function private.create_align_profile() from public, anon, authenticated;
create trigger align_auth_user_profile after insert on auth.users
for each row execute function private.create_align_profile();
