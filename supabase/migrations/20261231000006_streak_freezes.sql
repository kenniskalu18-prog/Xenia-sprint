-- Streak freezes and milestone celebrations.
-- A freeze covers ONE missed day so a streak is not lost. You hold at most 2. You earn one for every 7 days in a row.
create table if not exists public.streak_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  freezes int not null default 0 check (freezes between 0 and 2),
  awarded_upto int not null default 0,      -- highest multiple of 7 already rewarded in the current streak
  seen int not null default 0,              -- highest milestone already celebrated in the current streak
  saved_days int not null default 0,        -- days a freeze just covered, not yet shown to the learner
  earned_new boolean not null default false -- a freeze was just earned, not yet shown
);
create table if not exists public.streak_freeze_days (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  primary key (user_id, day)
);
alter table public.streak_state enable row level security;
alter table public.streak_freeze_days enable row level security;
drop policy if exists streak_state_own on public.streak_state;
create policy streak_state_own on public.streak_state for select to authenticated using (user_id = auth.uid());
drop policy if exists streak_freeze_days_own on public.streak_freeze_days;
create policy streak_freeze_days_own on public.streak_freeze_days for select to authenticated using (user_id = auth.uid());

-- Current and best streak. Days covered by a freeze keep the chain alive but are not counted as study days.
create or replace function public._streak_cur(uid uuid, today date, out cur int, out best int)
language plpgsql stable security definer set search_path to 'public' as $$
begin
  with d as (
    select day, bool_or(act) act from (
      select day, true act from public.daily_activity where user_id = uid and lessons >= 1
      union all select day, false from public.streak_freeze_days where user_id = uid) u group by day),
  g as (select day, act, day - (row_number() over (order by day))::int grp from d),
  isl as (select count(*) filter (where act) n, max(day) last_day from g group by grp)
  select coalesce(max(n), 0), coalesce(max(n) filter (where last_day >= today - 1), 0) into best, cur from isl;
end $$;

-- Applies a freeze to missed days when it can save the streak, and awards a freeze every 7 days.
create or replace function public._streak_tick(uid uuid) returns void language plpgsql security definer set search_path to 'public' as $$
declare
  today date := public.local_day(now());
  st public.streak_state; lastcov date; gap int; c int; m int;
  ms int[] := array[3,7,14,30,50,75,100,150,200,250,300,365,500,730,1000];
begin
  if uid is null then return; end if;
  if not exists (select 1 from public.streak_state where user_id = uid) then
    select x.cur into c from public._streak_cur(uid, today) x;
    insert into public.streak_state(user_id, freezes, awarded_upto, seen)
    values (uid, case when c >= 7 then 1 else 0 end, (c / 7) * 7, coalesce((select max(v) from unnest(ms) v where v <= c), 0)) on conflict do nothing;
  end if;
  select * into st from public.streak_state where user_id = uid for update;
  select max(day) into lastcov from (
    select day from public.daily_activity where user_id = uid and lessons >= 1 and day <= today
    union select day from public.streak_freeze_days where user_id = uid and day <= today) u;
  if lastcov is not null and lastcov < today - 1 then
    gap := (today - 1) - lastcov;
    if gap <= st.freezes then
      insert into public.streak_freeze_days(user_id, day) select uid, lastcov + i from generate_series(1, gap) i on conflict do nothing;
      update public.streak_state set freezes = freezes - gap, saved_days = gap where user_id = uid;
    end if;
  end if;
  select * into st from public.streak_state where user_id = uid;
  select x.cur into c from public._streak_cur(uid, today) x;
  m := (c / 7) * 7;
  if m > st.awarded_upto then
    update public.streak_state set freezes = least(2, freezes + 1), awarded_upto = m, earned_new = (freezes < 2) where user_id = uid;
  elsif c < st.awarded_upto then
    update public.streak_state set awarded_upto = m where user_id = uid;
  end if;
  if c < st.seen then
    update public.streak_state set seen = coalesce((select max(v) from unnest(ms) v where v <= c), 0) where user_id = uid;
  end if;
end $$;

create or replace function public.my_stats() returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); today date := public.local_day(now()); v_best int; v_cur int; v_today int; v_goal int;
begin
  perform public._streak_tick(uid);
  select x.cur, x.best into v_cur, v_best from public._streak_cur(uid, today) x;
  select coalesce(sum(lessons),0) into v_today from public.daily_activity where user_id = uid and day = today;
  select daily_goal_lessons into v_goal from public.profiles where id = uid;
  return jsonb_build_object('total_xp', (select coalesce(sum(amount),0) from public.xp_events where user_id = uid),
    'week_xp', (select coalesce(sum(amount),0) from public.xp_events where user_id = uid and created_at >= public.week_start()),
    'current_streak', v_cur, 'best_streak', v_best, 'today_lessons', v_today, 'daily_goal', v_goal, 'goal_met', v_today >= v_goal,
    'timezone', public.cohort_tz());
end $$;

-- What to show right now: a freeze that just saved the streak, or a milestone reached today.
create or replace function public.streak_celebration() returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  uid uuid := auth.uid(); today date := public.local_day(now()); st public.streak_state; c int; tl int; m int;
  ms int[] := array[3,7,14,30,50,75,100,150,200,250,300,365,500,730,1000];
begin
  if uid is null then return null; end if;
  perform public._streak_tick(uid);
  select * into st from public.streak_state where user_id = uid;
  select x.cur into c from public._streak_cur(uid, today) x;
  if st.saved_days > 0 then
    return jsonb_build_object('kind', 'saved', 'days', st.saved_days, 'streak', c, 'freezes', st.freezes);
  end if;
  select coalesce(sum(lessons),0) into tl from public.daily_activity where user_id = uid and day = today;
  select max(v) into m from unnest(ms) v where v <= c and v > st.seen;
  if m is not null and tl >= 1 then
    return jsonb_build_object('kind', 'milestone', 'milestone', m, 'streak', c, 'freezes', st.freezes, 'earned', st.earned_new);
  end if;
  return null;
end $$;

create or replace function public.streak_ack(p_milestone int default 0) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then return; end if;
  update public.streak_state set saved_days = 0 where user_id = auth.uid();
  if p_milestone > 0 then
    update public.streak_state set seen = greatest(seen, p_milestone), earned_new = false where user_id = auth.uid();
  end if;
end $$;

create or replace function public.streak_info() returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); today date := public.local_day(now()); st public.streak_state; c int;
begin
  if uid is null then return null; end if;
  perform public._streak_tick(uid);
  select * into st from public.streak_state where user_id = uid;
  select x.cur into c from public._streak_cur(uid, today) x;
  return jsonb_build_object('streak', c, 'freezes', st.freezes, 'next_in', ((c / 7) + 1) * 7 - c);
end $$;

grant execute on function public.my_stats(), public.streak_celebration(), public.streak_ack(int), public.streak_info() to authenticated;
revoke execute on function public._streak_cur(uuid, date), public._streak_tick(uuid) from public, anon, authenticated;
