-- Second pays N500 and third N800 for a month (no mystery box). Someone already paying that little gets the free days.
create or replace function public._award_month(p_month date) returns int language plpgsql security definer set search_path to 'public' as $$
declare w record; d int; c int; g int; deal int; rw text; until_ts timestamptz; n int := 0;
  lo timestamptz := date_trunc('month', p_month)::timestamp at time zone 'Africa/Lagos';
  hi timestamptz := (date_trunc('month', p_month) + interval '1 month')::timestamp at time zone 'Africa/Lagos';
begin
  if hi > now() then return 0; end if;
  if exists (select 1 from month_prizes where month = date_trunc('month', p_month)::date) then return 0; end if;
  for w in select r.user_id, r.xp, row_number() over (order by r.score desc, r.xp desc, r.secs asc nulls last) rk
      from _ranks(lo, hi) r join profiles p on p.id = r.user_id
      where p.status = 'active' and coalesce(p.show_on_general, true)
        and not exists (select 1 from user_roles u where u.user_id = r.user_id and u.role::text <> 'student')
      order by rk limit 3 loop
    d := (array[30, 20, 15])[w.rk]; c := (array[35, 20, 15])[w.rk]; g := (array[15, 7, 3])[w.rk]; deal := (array[null, 500, 800])[w.rk];
    rw := case when deal is not null and deal < _plan_naira('bronze', _class_rate(w.user_id)) then 'discount' else 'days' end;
    until_ts := null;
    if rw = 'days' then
      if exists (select 1 from subscriptions where user_id = w.user_id and period_end > now()) then
        update subscriptions set period_end = period_end + make_interval(days => d) where user_id = w.user_id;
      else until_ts := greatest(now(), coalesce(_trial_end(w.user_id), now())) + make_interval(days => d); end if;
    end if;
    insert into month_prizes(month, place, user_id, xp, days, coins, gems, free_until, reward, discount_naira)
      values (date_trunc('month', p_month)::date, w.rk, w.user_id, w.xp, d, c, g, until_ts, rw, case when rw = 'discount' then deal end);
    insert into wallet(user_id) values (w.user_id) on conflict (user_id) do nothing;
    update wallet set gold = gold + c, gems = gems + g where user_id = w.user_id;
    insert into notifications(user_id, kind, title, body, link) values (w.user_id, 'shop', 'You finished ' || (array['first', 'second', 'third'])[w.rk] || ' last month',
      'Your prize: ' || case when rw = 'discount' then 'a month for N' || deal else d || ' free days' end || ', ' || c || ' coins and ' || g || ' diamonds.', '/winners');
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public._award_month(date) from public, anon, authenticated;
revoke all on function public.open_prize_box(date) from public, anon, authenticated;

create or replace function public.my_deal() returns int language sql stable security definer set search_path to 'public' as $$
  select min(discount_naira) from month_prizes where user_id = auth.uid() and reward = 'discount' and used_at is null $$;

do $do$
declare f text; n text;
begin
  foreach n in array array['public.sub_create(text,uuid,text,text,boolean)', 'public._use_deal()'] loop
    f := pg_get_functiondef(n::regprocedure);
    execute regexp_replace(f, 'and opened_at is not null\s+', '', 'g');
  end loop;
  f := pg_get_functiondef('public.month_winners()'::regprocedure);
  f := replace(f, '''reward'', case when w.place = 1 then ''days'' when w.opened_at is null then ''box'' else w.reward end, ''naira'', case when w.opened_at is not null then w.discount_naira end',
    '''reward'', w.reward, ''naira'', w.discount_naira');
  f := replace(f, '''is_me'', false, ''reward'', ''box''),', '''is_me'', false, ''reward'', ''discount'', ''naira'', 500),');
  f := replace(f, '''is_me'', false, ''reward'', ''box'')))', '''is_me'', false, ''reward'', ''discount'', ''naira'', 800)))');
  execute f;
end $do$;

-- Everyone on one board for this month, each with their league. Only XP earned this month counts.
create or replace function public.month_board() returns jsonb language sql stable security definer set search_path to 'public' as $$
  with k as (select * from _ranks(date_trunc('month', now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos', now() + interval '1 second')),
  r as (select row_number() over (order by k.score desc nulls last, k.xp desc nulls last, k.secs asc nulls last, p.display_name, p.id) rk,
      p.display_name, p.username, p.avatar, coalesce(s.tier, 0) tier, coalesce(k.xp, 0) xp, k.accuracy, k.secs, p.id = auth.uid() is_me
    from profiles p left join k on k.user_id = p.id left join league_state s on s.user_id = p.id
    where p.status = 'active' and (coalesce(p.show_on_general, true) or p.id = auth.uid())
      and not exists (select 1 from user_roles u where u.user_id = p.id and u.role::text <> 'student'))
  select case when auth.uid() is null then '[]'::jsonb else coalesce((select jsonb_agg(jsonb_build_object('rank', rk, 'name', display_name, 'username', username, 'avatar', avatar, 'tier', tier, 'xp', xp, 'accuracy', accuracy, 'secs', secs, 'is_me', is_me) order by rk)
    from r where rk <= 200 or is_me), '[]'::jsonb) end $$;
revoke all on function public.month_board() from public, anon;
grant execute on function public.month_board() to authenticated;
