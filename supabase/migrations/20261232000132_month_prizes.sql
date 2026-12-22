-- Monthly prizes on the General board: top three by XP earned in the calendar month (Lagos time). Course team excluded.
create table if not exists public.month_prizes (
  month date not null, place int not null check (place between 1 and 3), user_id uuid not null, xp int not null,
  days int not null, coins int not null, gems int not null, free_until timestamptz, created_at timestamptz not null default now(),
  primary key (month, place), unique (month, user_id));
alter table public.month_prizes enable row level security;

-- Free days won as a prize count like the free month, so every access check and payment already respects them.
create or replace function public._trial_end(p_user uuid) returns timestamptz language sql stable security definer set search_path to 'public' as $$
  select greatest(
    (select case when a.paywall_start is null then null else greatest(u.created_at, a.paywall_start) + interval '1 month' end
       from auth.users u, (select paywall_start from app_settings limit 1) a where u.id = p_user),
    (select max(free_until) from month_prizes where user_id = p_user)) $$;

create or replace function public._award_month(p_month date) returns int language plpgsql security definer set search_path to 'public' as $$
declare w record; d int; c int; g int; until_ts timestamptz; n int := 0;
  lo timestamptz := date_trunc('month', p_month)::timestamp at time zone 'Africa/Lagos';
  hi timestamptz := (date_trunc('month', p_month) + interval '1 month')::timestamp at time zone 'Africa/Lagos';
begin
  if hi > now() then return 0; end if;   -- only finished months
  if exists (select 1 from month_prizes where month = date_trunc('month', p_month)::date) then return 0; end if;
  for w in select e.user_id, sum(e.amount)::int xp, row_number() over (order by sum(e.amount) desc, max(e.created_at)) rk
      from xp_events e join profiles p on p.id = e.user_id
      where e.created_at >= lo and e.created_at < hi and p.status = 'active' and coalesce(p.show_on_general, true)
        and not exists (select 1 from user_roles r where r.user_id = e.user_id and r.role::text <> 'student')
      group by e.user_id having sum(e.amount) > 0 order by rk limit 3 loop
    d := (array[30, 20, 15])[w.rk]; c := (array[35, 20, 15])[w.rk]; g := (array[15, 7, 3])[w.rk]; until_ts := null;
    if exists (select 1 from subscriptions where user_id = w.user_id and period_end > now()) then
      update subscriptions set period_end = period_end + make_interval(days => d) where user_id = w.user_id;   -- paid time is pushed back, so renewal comes later
    else
      until_ts := greatest(now(), coalesce(_trial_end(w.user_id), now())) + make_interval(days => d);
    end if;
    insert into month_prizes(month, place, user_id, xp, days, coins, gems, free_until) values (date_trunc('month', p_month)::date, w.rk, w.user_id, w.xp, d, c, g, until_ts);
    insert into wallet(user_id) values (w.user_id) on conflict (user_id) do nothing;
    update wallet set gold = gold + c, gems = gems + g where user_id = w.user_id;
    insert into notifications(user_id, kind, title, body, link) values (w.user_id, 'shop', 'You finished ' || (array['first', 'second', 'third'])[w.rk] || ' last month',
      'Your prize: ' || d || ' free days, ' || c || ' coins and ' || g || ' diamonds.', '/plans');
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public._trial_end(uuid), public._award_month(date) from public, anon, authenticated;

-- 01:10 Lagos time on the 1st of every month, for the month that just ended.
select cron.schedule('month-prizes', '10 0 1 * *', $$select public._award_month((date_trunc('month', now() at time zone 'Africa/Lagos') - interval '1 day')::date)$$);
