-- Promotion needs only the weekly XP target (no rank). Targets are much higher and climb with each league.
create or replace function public.league_target(t int) returns int language sql immutable as $$ select 300 + 200 * t + 50 * t * t $$;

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
      when tier < 9 and xp >= public.league_target(tier) then 'promoted'
      when tier > 0 and n >= 5 and rk > n - ceil(n / 5.0) and xp < public.league_target(tier - 1) then 'demoted'
      else 'stayed' end res from r)
  update league_state s set tier = s.tier + case d.res when 'promoted' then 1 when 'demoted' then -1 else 0 end,
    last_week = w, last_xp = d.xp, last_rank = d.rk, last_size = d.n, last_from = d.tier, last_result = d.res
  from d where d.user_id = s.user_id;
end $$;
revoke execute on function public.league_settle() from public, anon, authenticated;
