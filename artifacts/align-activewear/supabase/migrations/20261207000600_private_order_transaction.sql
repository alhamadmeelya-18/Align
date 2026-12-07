-- Keep the transactional implementation out of PostgREST's exposed schema.
-- The public RPC is SECURITY INVOKER; it forwards only to this authenticated,
-- SECURITY DEFINER transaction function, which derives the user from auth.uid().
alter function public.place_align_order(text, jsonb) set schema private;
revoke all on function private.place_align_order(text, jsonb) from public, anon;
grant execute on function private.place_align_order(text, jsonb) to authenticated;

create or replace function public.place_align_order(
  p_idempotency_key text,
  p_shipping_address jsonb default '{}'::jsonb
)
returns uuid
language sql
security invoker
set search_path = public, private, pg_temp
as $$
  select private.place_align_order(p_idempotency_key, p_shipping_address)
$$;
revoke all on function public.place_align_order(text, jsonb) from public, anon;
grant execute on function public.place_align_order(text, jsonb) to authenticated;
