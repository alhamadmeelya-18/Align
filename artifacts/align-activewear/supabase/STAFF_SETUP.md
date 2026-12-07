# ALIGN staff setup

Run this from the Supabase SQL Editor as a project owner after the staff member has created and confirmed an ALIGN account. Replace the email placeholder with that account's email. The insert is a no-op if the account is not found.

```sql
insert into public.align_staff (user_id, role)
select id, 'catalog_admin'
from auth.users
where lower(email) = lower('replace-with-catalog-admin-email')
on conflict (user_id, role) do nothing;

insert into public.align_staff (user_id, role)
select id, 'inventory_manager'
from auth.users
where lower(email) = lower('replace-with-inventory-manager-email')
on conflict (user_id, role) do nothing;
```

One account may have both roles. `catalog_admin` can manage categories, products, variants, and images. `inventory_manager` can manage variant stock. Customers cannot grant roles to themselves.

Before accepting orders, set real `quantity_on_hand` values for the desired variants in `public.variant_inventory`. New variants start at zero because no source inventory counts were present in the connected project.
