-- Free time: one month for classmates and for everyone already here; two weeks for new sign-ups.
create or replace function public._trial_end(p_user uuid) returns timestamptz language sql stable security definer set search_path to 'public' as $$
  select greatest(
    coalesce((select ends from access_overrides where user_id = p_user),
      (select case when a.paywall_start is null then null else greatest(u.created_at, a.paywall_start)
          + case when public._class_rate(u.id) or u.created_at < timestamptz '2026-12-22 17:30+00' then interval '1 month' else interval '14 days' end end
         from auth.users u, (select paywall_start from app_settings limit 1) a where u.id = p_user)),
    (select max(free_until) from month_prizes where user_id = p_user)) $$;
revoke all on function public._trial_end(uuid) from public, anon, authenticated;

-- Second and third open a mystery box: free days, or one month at a low price.
alter table public.month_prizes add column if not exists reward text not null default 'days';
alter table public.month_prizes add column if not exists discount_naira int;
alter table public.month_prizes add column if not exists opened_at timestamptz;
alter table public.month_prizes add column if not exists used_at timestamptz;

-- Ranking: XP, lifted by accuracy and speed on questions answered for the first time ever. Needs 20 such answers for the full lift.
create or replace function public._ranks(p_lo timestamptz, p_hi timestamptz)
returns table(user_id uuid, xp int, answered int, accuracy numeric, secs numeric, score numeric) language sql stable security definer set search_path to 'public' as $$
  with x as (select e.user_id, sum(e.amount)::int xp from xp_events e where e.created_at >= p_lo and e.created_at < p_hi group by 1 having sum(e.amount) > 0),
  f as (select distinct on (l.user_id, l.question_id) l.user_id, l.correct, l.created_at, least(l.ms, q.time_limit * 1000)::numeric ms, q.time_limit * 1000 lim
          from answer_log l join questions q on q.id = l.question_id where l.user_id in (select x.user_id from x) order by l.user_id, l.question_id, l.id),
  a as (select f.user_id, count(*)::int n, avg(f.correct::int) acc, avg(f.ms) / 1000 secs, avg(1 - f.ms / nullif(f.lim, 0)) fast
          from f where f.created_at >= p_lo and f.created_at < p_hi group by 1)
  select x.user_id, x.xp, coalesce(a.n, 0), round(a.acc * 100), round(a.secs, 1),
    round(x.xp * (0.5 + (0.3 * coalesce(a.acc, 0) + 0.2 * coalesce(a.fast, 0)) * least(coalesce(a.n, 0) / 20.0, 1)), 2)
  from x left join a on a.user_id = x.user_id $$;
revoke all on function public._ranks(timestamptz, timestamptz) from public, anon, authenticated;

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
    rw := case when deal is not null and deal < _plan_naira('bronze', _class_rate(w.user_id)) and random() < 0.5 then 'discount' else 'days' end;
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
      case when w.rk = 1 then 'Your prize: 30 free days, ' || c || ' coins and ' || g || ' diamonds.' else c || ' coins, ' || g || ' diamonds and a mystery box to open.' end, '/winners');
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public._award_month(date) from public, anon, authenticated;

create or replace function public.open_prize_box(p_month date) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r month_prizes;
begin
  update month_prizes set opened_at = coalesce(opened_at, now()) where month = p_month and user_id = auth.uid() and place > 1 returning * into r;
  if not found then return null; end if;
  return jsonb_build_object('reward', r.reward, 'days', r.days, 'naira', r.discount_naira);
end $$;

create or replace function public.my_deal() returns int language sql stable security definer set search_path to 'public' as $$
  select min(discount_naira) from month_prizes where user_id = auth.uid() and reward = 'discount' and opened_at is not null and used_at is null $$;

create or replace function public.sub_create(p_secret text, p_user uuid, p_plan text, p_reference text, p_auto boolean) returns integer language plpgsql security definer set search_path to 'public' as $$
declare m int := _plan_months(p_plan); k int; deal int;
begin
  perform _pay_guard(p_secret);
  if m is null then raise exception 'unknown plan'; end if;
  if (select paywall_start from app_settings limit 1) is null and not exists (select 1 from user_roles r where r.user_id = p_user and r.role::text = 'super_admin') then raise exception 'not started'; end if;
  if (select count(*) from sub_payments where user_id = p_user and created_at > now() - interval '10 minutes') >= 6 then raise exception 'too many attempts'; end if;
  k := _plan_naira(p_plan, _class_rate(p_user));
  if p_plan = 'bronze' then
    select min(discount_naira) into deal from month_prizes where user_id = p_user and reward = 'discount' and opened_at is not null and used_at is null;
    k := least(k, coalesce(deal, k));
  end if;
  insert into sub_payments(reference, user_id, plan, months, amount_kobo, auto) values (p_reference, p_user, p_plan, m, k * 100, p_auto);
  return k * 100;
end $$;

create or replace function public._use_deal() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.status = 'completed' and old.status is distinct from 'completed' and new.plan = 'bronze' then
    update month_prizes set used_at = now() where ctid = (select ctid from month_prizes where user_id = new.user_id and reward = 'discount'
      and opened_at is not null and used_at is null and discount_naira * 100 = new.amount_kobo limit 1);
  end if;
  return new;
end $$;
drop trigger if exists use_deal on public.sub_payments;
create trigger use_deal after update of status on public.sub_payments for each row execute function public._use_deal();
revoke all on function public._use_deal() from public, anon, authenticated;

create or replace function public.month_winners() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare out jsonb; m date; at_ts timestamptz;
begin
  if auth.uid() is null then return null; end if;
  if exists (select 1 from access_overrides where user_id = auth.uid() and preview_winners) then
    return (select jsonb_build_object('month', date_trunc('month', now())::date, 'fresh', true, 'seen', false, 'preview', true, 'rows', jsonb_build_array(
      jsonb_build_object('place', 1, 'name', p.display_name, 'avatar', p.avatar, 'school', case when p.show_school then p.school end, 'xp', 5240, 'days', 30, 'coins', 35, 'gems', 15, 'is_me', true, 'reward', 'days'),
      jsonb_build_object('place', 2, 'name', 'Second learner', 'avatar', 'bee-welcome', 'xp', 4310, 'days', 20, 'coins', 20, 'gems', 7, 'is_me', false, 'reward', 'box'),
      jsonb_build_object('place', 3, 'name', 'Third learner', 'avatar', 'bee-reading', 'xp', 3890, 'days', 15, 'coins', 15, 'gems', 3, 'is_me', false, 'reward', 'box')))
      from profiles p where p.id = auth.uid());
  end if;
  select month, max(created_at) into m, at_ts from month_prizes group by month order by month desc limit 1;
  if m is null then return null; end if;
  select jsonb_build_object('month', m, 'fresh', at_ts > now() - interval '10 days',
    'seen', exists (select 1 from month_prize_seen s where s.user_id = auth.uid() and s.month = m),
    'rows', (select jsonb_agg(jsonb_build_object('place', w.place, 'name', p.display_name, 'avatar', p.avatar, 'school', case when p.show_school then p.school end,
        'xp', w.xp, 'days', w.days, 'coins', w.coins, 'gems', w.gems, 'is_me', w.user_id = auth.uid(),
        'reward', case when w.place = 1 then 'days' when w.opened_at is null then 'box' else w.reward end, 'naira', case when w.opened_at is not null then w.discount_naira end) order by w.place)
      from month_prizes w join profiles p on p.id = w.user_id where w.month = m)) into out;
  return out;
end $$;

create or replace function public.month_board() returns jsonb language sql stable security definer set search_path to 'public' as $$
  with r as (select row_number() over (order by k.score desc, k.xp desc, k.secs asc nulls last) rk, p.display_name, p.avatar, k.xp, k.accuracy, k.secs, k.user_id = auth.uid() is_me
    from _ranks(date_trunc('month', now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos', now() + interval '1 second') k join profiles p on p.id = k.user_id
    where p.status = 'active' and coalesce(p.show_on_general, true) and not exists (select 1 from user_roles u where u.user_id = k.user_id and u.role::text <> 'student'))
  select case when auth.uid() is null then '[]'::jsonb else coalesce((select jsonb_agg(jsonb_build_object('rank', rk, 'name', display_name, 'avatar', avatar, 'xp', xp, 'accuracy', accuracy, 'secs', secs, 'is_me', is_me) order by rk)
    from r where rk <= 10 or is_me), '[]'::jsonb) end $$;

create or replace function public.week_speeds() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select case when auth.uid() is null then '{}'::jsonb else coalesce((select jsonb_object_agg(p.username, k.secs)
    from league_state s join league_state me on me.user_id = auth.uid() and me.tier = s.tier join profiles p on p.id = s.user_id
    join _ranks(public.week_start(), now() + interval '1 second') k on k.user_id = s.user_id
    where k.secs is not null and p.username is not null and (s.user_id = auth.uid() or coalesce(p.show_on_general, true))), '{}'::jsonb) end $$;

revoke all on function public.open_prize_box(date), public.my_deal(), public.month_board(), public.week_speeds(), public.month_winners() from public, anon;
grant execute on function public.open_prize_box(date), public.my_deal(), public.month_board(), public.week_speeds(), public.month_winners() to authenticated;

-- Endurance: finishing a first attempt in one go, without leaving or being sent back, earns 5 more XP.
do $do$
declare f text := pg_get_functiondef('public.quiz_finish(uuid)'::regprocedure); mark text := '  end if;
  if v_pass then v_xp := v_xp + public._complete_lesson';
begin
  if position('quiz_endurance' in f) > 0 then return; end if;
  if position(mark in f) = 0 then raise exception 'quiz_finish has changed'; end if;
  execute replace(f, mark, '    if v_pass and not exists (select 1 from quiz_violations where user_id = uid and lesson_id = p_lesson and created_at >= s.started_at)
       and now() - s.started_at <= make_interval(secs => v_sum_lim / 1000.0 + 120) then
      v_xp := v_xp + public._award(uid, v_course, 5, ''quiz_endurance'', ''lesson'', p_lesson, ''endure:'' || uid || '':'' || p_lesson);
    end if;
' || mark);
end $do$;
