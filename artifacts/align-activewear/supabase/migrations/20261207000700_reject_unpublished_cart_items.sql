-- Revalidate every product in the customer's cart at order insertion time.
-- Prevents a stale cart from silently omitting an unpublished item while
-- charging for the remaining published lines.
create or replace function private.validate_align_order_cart_products()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if exists (
    select 1
    from public.carts c
    join public.cart_items ci on ci.cart_id=c.id
    left join public.product_variants pv on pv.id=ci.variant_id
    left join public.products p on p.id=pv.product_id
    where c.user_id=new.user_id
      and c.status='open'
      and (p.id is null or p.status <> 'published')
  ) then
    raise exception 'One or more items in your cart are no longer available'
      using errcode='P0001';
  end if;
  return new;
end;
$$;
revoke all on function private.validate_align_order_cart_products() from public, anon, authenticated;

drop trigger if exists align_order_validate_cart_products on public.orders;
create trigger align_order_validate_cart_products
before insert on public.orders
for each row execute function private.validate_align_order_cart_products();
