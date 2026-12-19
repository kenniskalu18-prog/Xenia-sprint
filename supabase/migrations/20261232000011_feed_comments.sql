-- Comments on feed items, and one feed that includes your own activity, with likes and comment counts.
create table if not exists public.feed_comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_key text not null check (char_length(item_key) <= 120),
  body text not null check (char_length(body) between 1 and 300),
  created_at timestamptz not null default now()
);
create index if not exists feed_comments_item on public.feed_comments (item_key, created_at);
alter table public.feed_comments enable row level security;

create or replace function public.post_comment(p_key text, p_body text) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid := auth.uid(); b text := btrim(coalesce(p_body, ''));
begin
  if me is null or p_key is null or char_length(p_key) > 120 or char_length(b) < 1 then return null; end if;
  if (select count(*) from feed_comments where user_id = me and created_at > now() - interval '1 minute') >= 10 then return null; end if;
  insert into feed_comments (user_id, item_key, body) values (me, p_key, left(b, 300));
  return public.feed_comments_for(p_key);
end $$;

create or replace function public.feed_comments_for(p_key text) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', coalesce(p.display_name, 'Someone'), 'username', p.username, 'avatar', p.avatar, 'body', c.body, 'at', c.created_at, 'mine', c.user_id = auth.uid()) order by c.created_at), '[]'::jsonb)
  from feed_comments c join profiles p on p.id = c.user_id where c.item_key = p_key and auth.uid() is not null;
$$;

create or replace function public.friend_feed() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare me uuid := auth.uid();
begin
  if me is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(x || jsonb_build_object(
      'likes', (select count(*) from feed_likes l where l.item_key = x->>'key'),
      'liked', exists (select 1 from feed_likes l where l.item_key = x->>'key' and l.user_id = me),
      'comments', (select count(*) from feed_comments c where c.item_key = x->>'key'),
      'liked_by', coalesce((select jsonb_agg(n) from (select coalesce(pr.display_name, 'Someone') n from feed_likes l join profiles pr on pr.id = l.user_id where l.item_key = x->>'key' order by (l.user_id = me) desc, l.created_at desc limit 2) q), '[]'::jsonb))
      order by (x->>'at') desc) from (
    select jsonb_build_object('name', p.display_name, 'avatar', p.avatar, 'username', p.username, 'kind', 'lesson', 'text', l.title, 'at', lp.completed_at, 'key', 'l:' || p.id || ':' || l.id) x
      from profiles p join lesson_progress lp on lp.user_id = p.id join lessons l on l.id = lp.lesson_id
      where lp.completed_at > now() - interval '14 days' and (p.id = me or (p.show_on_leaderboards and exists (select 1 from follows f where f.follower = me and f.followee = p.id)))
    union all
    select jsonb_build_object('name', p.display_name, 'avatar', p.avatar, 'username', p.username, 'kind', 'achievement', 'text', a.name, 'code', ua.code, 'at', ua.earned_at, 'key', 'a:' || p.id || ':' || ua.code)
      from profiles p join user_achievements ua on ua.user_id = p.id join achievements a on a.code = ua.code
      where ua.earned_at > now() - interval '30 days' and (p.id = me or (p.show_on_leaderboards and exists (select 1 from follows f where f.follower = me and f.followee = p.id)))
    ) s), '[]'::jsonb);
end $$;

grant execute on function public.post_comment(text, text), public.feed_comments_for(text), public.friend_feed() to authenticated;
