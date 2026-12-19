-- Friend streaks: two people who follow each other and both earn XP on the same days. The streak is the run of days (ending today, or
-- yesterday while today is still open) on which both of them earned XP. Computed from xp_events, so there is nothing to keep in step.
create or replace function public.friend_streaks() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); out jsonb;
begin
  if uid is null then raise exception 'not signed in'; end if;
  with fr as (
    select f.followee as fid from follows f join follows b on b.follower = f.followee and b.followee = f.follower where f.follower = uid
  ), d as (
    select e.user_id, (e.created_at at time zone 'Africa/Lagos')::date as day
    from xp_events e where e.user_id in (select fid from fr union select uid) and e.created_at > now() - interval '400 days' group by 1, 2
  ), common as (
    select fr.fid, a.day from fr join d a on a.user_id = uid join d b on b.user_id = fr.fid and b.day = a.day
  ), today as (select (now() at time zone 'Africa/Lagos')::date as t),
  calc as (
    select fr.fid, coalesce(
      (select min(z.rn) - 1 from (select row_number() over (order by c.day desc) rn, c.day from common c where c.fid = fr.fid and c.day <= an.a) z where z.day <> an.a - (z.rn - 1)::int),
      (select count(*) from common c where c.fid = fr.fid and c.day <= an.a)) as streak
    from fr cross join lateral (select case when exists (select 1 from common c2 where c2.fid = fr.fid and c2.day = (select t from today)) then (select t from today) else (select t from today) - 1 end as a) an
  )
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', p.id, 'name', p.display_name, 'avatar', p.avatar, 'username', p.username, 'streak', c.streak,
      'me_today', exists (select 1 from d where d.user_id = uid and d.day = (select t from today)),
      'they_today', exists (select 1 from d where d.user_id = p.id and d.day = (select t from today))
    ) order by c.streak desc, p.display_name), '[]'::jsonb) into out
  from calc c join profiles p on p.id = c.fid;
  return out;
end $$;

create or replace function public.friend_streak_with(p_user uuid) returns int
language plpgsql stable security definer set search_path = public as $$
declare r jsonb; x jsonb;
begin
  r := friend_streaks();
  for x in select * from jsonb_array_elements(r) loop
    if (x->>'id')::uuid = p_user then return (x->>'streak')::int; end if;
  end loop;
  return 0;
end $$;
grant execute on function public.friend_streaks(), public.friend_streak_with(uuid) to authenticated;
