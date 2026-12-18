-- Ten league tiers (Bronze to Diamond). Targets climb steeply so the top tiers take real work: 40, 70, 110, 160, 220, 290, 370, 460, 560, 670 XP a week.
do $$
declare c text;
begin
  for c in select conname from pg_constraint where conrelid = 'public.league_state'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%tier%' loop
    execute format('alter table public.league_state drop constraint %I', c);
  end loop;
end $$;
alter table public.league_state add constraint league_state_tier_range check (tier between 0 and 9);

create or replace function public.league_target(t int) returns int language sql immutable as $$ select 40 + 25 * t + 5 * t * t $$;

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
      when tier < 9 and xp >= public.league_target(tier) and rk <= greatest(1, ceil(n / 3.0)) then 'promoted'
      when tier > 0 and (xp < public.league_target(tier) or (n >= 5 and rk > n - ceil(n / 5.0))) then 'demoted'
      else 'stayed' end res from r)
  update league_state s set tier = s.tier + case d.res when 'promoted' then 1 when 'demoted' then -1 else 0 end,
    last_week = w, last_xp = d.xp, last_rank = d.rk, last_size = d.n, last_from = d.tier, last_result = d.res
  from d where d.user_id = s.user_id;
end $$;
revoke execute on function public.league_settle() from public, anon, authenticated;
