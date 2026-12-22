-- Plan payments that were started but not yet credited, so they can be checked again without a webhook.
create or replace function public.sub_open(p_secret text, p_user uuid) returns setof text language plpgsql security definer set search_path to 'public' as $$
begin
  perform _pay_guard(p_secret);
  return query select reference from sub_payments where status <> 'completed' and created_at > now() - interval '3 days' and (p_user is null or user_id = p_user) order by created_at desc limit case when p_user is null then 40 else 5 end;
end $$;
