-- XP per calendar month for the signed-in learner (drives the monthly badges).
create or replace function public.my_month_xp() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('ym', ym, 'xp', xp) order by ym), '[]'::jsonb) from (
    select to_char(created_at at time zone 'Africa/Lagos', 'YYYY-MM') ym, sum(amount)::int xp from xp_events where user_id = auth.uid() group by 1) t;
$$;
grant execute on function public.my_month_xp() to authenticated;
