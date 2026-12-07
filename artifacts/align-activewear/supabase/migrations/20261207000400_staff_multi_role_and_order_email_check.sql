-- One staff account may hold both least-privilege roles.
alter table public.align_staff drop constraint if exists align_staff_pkey;
alter table public.align_staff add constraint align_staff_pkey primary key (user_id, role);

create or replace function public.validate_align_order_shipping()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if coalesce(new.shipping_address->>'email','') !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+[.][A-Z]{2,}$' then
    raise exception 'A valid email address is required' using errcode='22023';
  end if;
  return new;
end;
$$;
drop trigger if exists align_order_shipping_validate on public.orders;
create trigger align_order_shipping_validate before insert on public.orders
for each row execute function public.validate_align_order_shipping();
