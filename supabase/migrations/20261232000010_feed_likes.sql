-- Feed likes, and earned badges on other people's profiles (respecting the privacy flag).
create table if not exists public.feed_likes (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_key text not null check (char_length(item_key) <= 120),
  created_at timestamptz not null default now(),
  primary key (user_id, item_key)
);
create index if not exists feed_likes_item on public.feed_likes (item_key);
alter table public.feed_likes enable row level security;

create or replace function public.toggle_like(p_key text) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid := auth.uid(); n int; liked boolean;
begin
  if me is null or p_key is null or char_length(p_key) > 120 then return null; end if;
  if exists (select 1 from feed_likes where user_id = me and item_key = p_key) then
    delete from feed_likes where user_id = me and item_key = p_key; liked := false;
  else
    insert into feed_likes (user_id, item_key) values (me, p_key); liked := true;
  end if;
  select count(*) into n from feed_likes where item_key = p_key;
  return jsonb_build_object('liked', liked, 'count', n);
end $$;

create or replace function public.my_feed() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare me uuid := auth.uid();
begin
  if me is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(x || jsonb_build_object(
      'likes', (select count(*) from feed_likes l where l.item_key = x->>'key'),
      'liked', exists (select 1 from feed_likes l where l.item_key = x->>'key' and l.user_id = me),
      'liked_by', coalesce((select jsonb_agg(n) from (select coalesce(pr.display_name, 'Someone') n from feed_likes l join profiles pr on pr.id = l.user_id where l.item_key = x->>'key' order by (l.user_id = me) desc, l.created_at desc limit 2) q), '[]'::jsonb))
      order by (x->>'at') desc) from (
    select public._pp(p.id, me) || jsonb_build_object('kind', 'achievement', 'text', a.name, 'code', ua.code, 'at', ua.earned_at, 'key', 'a:' || p.id || ':' || ua.code) x
      from follows f join profiles p on p.id = f.followee and p.show_on_leaderboards
      join user_achievements ua on ua.user_id = p.id and ua.earned_at > now() - interval '30 days'
      join achievements a on a.code = ua.code where f.follower = me
    union all
    select public._pp(p.id, me) || jsonb_build_object('kind', 'lesson', 'text', coalesce(l.title, 'a lesson'), 'at', e.created_at, 'key', 'l:' || e.id)
      from follows f join profiles p on p.id = f.followee and p.show_on_leaderboards
      join xp_events e on e.user_id = p.id and e.reason = 'lesson_complete' and e.created_at > now() - interval '30 days'
      left join lessons l on l.id::text = e.source_id::text where f.follower = me
    ) s), '[]'::jsonb);
end $$;

create or replace function public.person_badges(p_username text) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare me uuid := auth.uid(); p profiles;
begin
  if me is null then return '[]'::jsonb; end if;
  select * into p from profiles where lower(username) = lower(trim(coalesce(p_username, '')));
  if p.id is null then return '[]'::jsonb; end if;
  if not p.show_on_leaderboards and p.id <> me and not exists (select 1 from follows where follower = me and followee = p.id) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('code', ua.code, 'name', a.name, 'at', ua.earned_at) order by ua.earned_at desc)
    from user_achievements ua join achievements a on a.code = ua.code where ua.user_id = p.id), '[]'::jsonb);
end $$;

grant execute on function public.toggle_like(text), public.my_feed(), public.person_badges(text) to authenticated;
