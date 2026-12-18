-- Weekly leagues: each week you are ranked by XP among learners in your league. Top third move up, those under the weekly XP target (or at the very bottom) move down.
create table if not exists public.league_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  tier int not null default 0 check (tier between 0 and 4),
  joined_week timestamptz not null default public.week_start(),
  last_week timestamptz, last_xp int, last_rank int, last_size int, last_from int,
  last_result text check (last_result in ('promoted','demoted','stayed'))
);
create table if not exists public.league_weeks (week timestamptz primary key, settled_at timestamptz not null default now());
alter table public.league_state enable row level security;
alter table public.league_weeks enable row level security;
drop policy if exists league_state_own on public.league_state;
create policy league_state_own on public.league_state for select to authenticated using (user_id = auth.uid());

create or replace function public.league_target(t int) returns int language sql immutable as $$ select 40 + t * 40 $$;

create or replace function public.league_enrol(p_uid uuid) returns void language plpgsql security definer set search_path to 'public' as $$
declare xp int;
begin
  if exists (select 1 from league_state where user_id = p_uid) then return; end if;
  select coalesce(sum(amount),0) into xp from xp_events where user_id = p_uid;
  insert into league_state(user_id, tier) values (p_uid, case when xp >= 2000 then 4 when xp >= 1200 then 3 when xp >= 600 then 2 when xp >= 250 then 1 else 0 end) on conflict do nothing;
end $$;

create or replace function public.league_settle() returns void language plpgsql security definer set search_path to 'public' as $$
declare w timestamptz := public.week_start() - interval '7 days';
begin
  insert into league_weeks(week) values (w) on conflict do nothing;
  if not found then return; end if;
  with e as (
    select s.user_id, s.tier,
      coalesce((select sum(x.amount) from xp_events x where x.user_id = s.user_id and x.created_at >= w and x.created_at < w + interval '7 days'), 0)::int xp
    from league_state s where s.joined_week <= w),
  r as (select e.*, rank() over (partition by tier order by xp desc) rk, count(*) over (partition by tier) n from e),
  d as (select r.*, case
      when tier < 4 and xp >= public.league_target(tier) and rk <= greatest(1, ceil(n / 3.0)) then 'promoted'
      when tier > 0 and (xp < public.league_target(tier) or (n >= 5 and rk > n - ceil(n / 5.0))) then 'demoted'
      else 'stayed' end res from r)
  update league_state s set tier = s.tier + case d.res when 'promoted' then 1 when 'demoted' then -1 else 0 end,
    last_week = w, last_xp = d.xp, last_rank = d.rk, last_size = d.n, last_from = d.tier, last_result = d.res
  from d where d.user_id = s.user_id;
end $$;

create or replace function public.league_me() returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); st league_state; ws timestamptz := public.week_start(); wx int; rk int; n int;
begin
  if uid is null then return null; end if;
  perform public.league_enrol(uid);
  perform public.league_settle();
  select * into st from league_state where user_id = uid;
  select coalesce(sum(amount),0) into wx from xp_events where user_id = uid and created_at >= ws;
  select count(*) filter (where x > wx) + 1, count(*) into rk, n from (
    select coalesce((select sum(a.amount) from xp_events a where a.user_id = s.user_id and a.created_at >= ws), 0) x from league_state s where s.tier = st.tier) q;
  return jsonb_build_object('tier', st.tier, 'week_xp', wx, 'target', public.league_target(st.tier), 'rank', rk, 'size', n, 'ends_at', ws + interval '7 days',
    'last', case when st.last_result is null then null else jsonb_build_object('result', st.last_result, 'from', st.last_from, 'xp', st.last_xp, 'rank', st.last_rank, 'size', st.last_size, 'week', st.last_week) end);
end $$;
grant execute on function public.league_me() to authenticated;
revoke execute on function public.league_enrol(uuid), public.league_settle() from public, anon, authenticated;

insert into public.league_state(user_id, tier)
select p.id, case when coalesce(x.xp,0) >= 2000 then 4 when coalesce(x.xp,0) >= 1200 then 3 when coalesce(x.xp,0) >= 600 then 2 when coalesce(x.xp,0) >= 250 then 1 else 0 end
from public.profiles p left join (select user_id, sum(amount) xp from public.xp_events group by user_id) x on x.user_id = p.id
on conflict do nothing;
