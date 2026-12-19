-- Social: follow, search, suggestions, public profile, follower lists and a feed. All reads of other people's profiles go through these
-- security-definer functions, so only public fields leave the database and profiles stay private to everyone else.
create or replace function public._pp(p_id uuid, me uuid) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('id', p.id, 'display_name', p.display_name, 'username', p.username, 'avatar', p.avatar,
    'following', exists (select 1 from follows f where f.follower = me and f.followee = p.id),
    'followers', (select count(*) from follows f where f.followee = p.id))
  from profiles p where p.id = p_id
$$;

create or replace function public.follow_user(p_uid uuid) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid := auth.uid();
begin
  if me is null then return jsonb_build_object('ok', false); end if;
  if p_uid = me or not exists (select 1 from profiles where id = p_uid) then return jsonb_build_object('ok', false); end if;
  insert into follows (follower, followee) values (me, p_uid) on conflict do nothing;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.unfollow_user(p_uid uuid) returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then return jsonb_build_object('ok', false); end if;
  delete from follows where follower = auth.uid() and followee = p_uid;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.find_people(p_q text) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare me uuid := auth.uid(); q text := lower(trim(coalesce(p_q, '')));
begin
  if me is null or length(q) < 2 then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(public._pp(p.id, me)) from (
    select * from profiles where id <> me and show_on_leaderboards and (lower(username) like q || '%' or lower(display_name) like '%' || q || '%')
    order by (lower(username) = q) desc, display_name limit 25) p), '[]'::jsonb);
end $$;

create or replace function public.people_suggestions() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare me uuid := auth.uid(); mycohort uuid;
begin
  if me is null then return '[]'::jsonb; end if;
  select cohort_id into mycohort from profiles where id = me;
  return coalesce((select jsonb_agg(public._pp(t.id, me) || jsonb_build_object('why', t.why) order by t.rank, t.display_name) from (
    select p.id, w.why, w.rank, p.display_name from (
      select id, min(rank) rank, (array_agg(why order by rank))[1] why from (
        select pr.id, 1 rank, 'In your class' why from profiles pr where mycohort is not null and pr.cohort_id = mycohort
        union all
        select f2.followee, 2, 'Followed by people you follow' from follows f1 join follows f2 on f2.follower = f1.followee where f1.follower = me
        union all
        select f.follower, 3, 'Follows you' from follows f where f.followee = me
      ) s where id <> me and not exists (select 1 from follows x where x.follower = me and x.followee = s.id) group by id) w
      join profiles p on p.id = w.id and p.show_on_leaderboards order by w.rank, p.display_name limit 20) t), '[]'::jsonb);
end $$;

create or replace function public.public_profile(p_username text) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare me uuid := auth.uid(); p profiles; v_hidden boolean; c record; lt int;
begin
  if me is null then return null; end if;
  select * into p from profiles where lower(username) = lower(trim(coalesce(p_username, '')));
  if p.id is null then return null; end if;
  v_hidden := not p.show_on_leaderboards and p.id <> me and not exists (select 1 from follows where follower = me and followee = p.id);
  if v_hidden then return public._pp(p.id, me) || jsonb_build_object('hidden', true, 'me', false, 'joined', p.created_at); end if;
  select x.cur, x.best into c from public._streak_cur(p.id, public.local_day(now())) x;
  select tier into lt from league_state where user_id = p.id;
  return public._pp(p.id, me) || jsonb_build_object('hidden', false, 'me', p.id = me, 'joined', p.created_at,
    'following_n', (select count(*) from follows where follower = p.id),
    'follows_me', exists (select 1 from follows where follower = p.id and followee = me),
    'total_xp', (select coalesce(sum(amount), 0) from xp_events where user_id = p.id),
    'streak', coalesce(c.cur, 0), 'best_streak', coalesce(c.best, 0), 'tier', coalesce(lt, 0),
    'courses', (select count(*) from course_enrollments where user_id = p.id),
    'achievements', (select count(*) from user_achievements where user_id = p.id));
end $$;

create or replace function public.follow_list(p_uid uuid, p_kind text) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare me uuid := auth.uid(); t profiles;
begin
  if me is null then return '[]'::jsonb; end if;
  select * into t from profiles where id = p_uid;
  if t.id is null or (not t.show_on_leaderboards and t.id <> me) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(public._pp(t.pid, me) order by t.at desc) from (
    select p.id pid, f.created_at at from follows f
    join profiles p on p.id = case when p_kind = 'followers' then f.follower else f.followee end
    where case when p_kind = 'followers' then f.followee else f.follower end = p_uid order by f.created_at desc limit 200) t), '[]'::jsonb);
end $$;

create or replace function public.my_feed() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare me uuid := auth.uid();
begin
  if me is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(x order by (x->>'at') desc) from (
    select public._pp(p.id, me) || jsonb_build_object('kind', 'achievement', 'text', a.name, 'code', ua.code, 'at', ua.earned_at) x
      from follows f join profiles p on p.id = f.followee and p.show_on_leaderboards
      join user_achievements ua on ua.user_id = p.id and ua.earned_at > now() - interval '30 days'
      join achievements a on a.code = ua.code where f.follower = me
    union all
    select public._pp(p.id, me) || jsonb_build_object('kind', 'lesson', 'text', coalesce(l.title, 'a lesson'), 'at', e.created_at)
      from follows f join profiles p on p.id = f.followee and p.show_on_leaderboards
      join xp_events e on e.user_id = p.id and e.reason = 'lesson_complete' and e.created_at > now() - interval '30 days'
      left join lessons l on l.id::text = e.source_id::text where f.follower = me
    ) s), '[]'::jsonb);
end $$;

grant execute on function public.follow_user(uuid), public.unfollow_user(uuid), public.find_people(text), public.people_suggestions(), public.public_profile(text), public.follow_list(uuid, text), public.my_feed() to authenticated;
