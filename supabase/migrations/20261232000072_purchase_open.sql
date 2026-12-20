-- Purchases that may still be paid: pending, or expired/failed within the last day (the credit step accepts those). Server-only (secret-guarded).
create or replace function public.purchase_open(p_secret text, p_user uuid default null) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
begin
  perform _pay_guard(p_secret);
  return coalesce((select jsonb_agg(reference order by created_at) from (
    select reference, created_at from purchases
    where status in ('pending','expired','failed') and created_at > now() - interval '1 day' and created_at < now() - interval '20 seconds'
      and (p_user is null or user_id = p_user) order by created_at limit 50) x), '[]'::jsonb);
end $$;
revoke all on function public.purchase_open(text, uuid) from public, anon, authenticated;
grant execute on function public.purchase_open(text, uuid) to anon, authenticated;
