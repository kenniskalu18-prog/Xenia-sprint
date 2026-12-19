-- Likes and comments notify the owner of the post (kept in the notification list), and the feed returns who liked.
alter table public.notifications add column if not exists ref text;
create index if not exists notifications_ref on public.notifications (user_id, kind, ref);

create or replace function public._item_owner(p_key text) returns uuid language plpgsql immutable as $$
begin
  if p_key ~ '^[la]:[0-9a-f-]{36}:' then return split_part(p_key, ':', 2)::uuid; end if;
  return null;
end $$;

create or replace function public._item_label(p_key text) returns text language plpgsql stable security definer set search_path to 'public' as $$
declare t text;
begin
  if p_key like 'l:%' then select title into t from lessons where id::text = split_part(p_key, ':', 3);
  elsif p_key like 'a:%' then select name into t from achievements where code = split_part(p_key, ':', 3); end if;
  return coalesce(t, 'your post');
end $$;

create or replace function public.toggle_like(p_key text) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid := auth.uid(); n int; liked boolean; own uuid; nm text;
begin
  if me is null or p_key is null or char_length(p_key) > 120 then return null; end if;
  if exists (select 1 from feed_likes where user_id = me and item_key = p_key) then
    delete from feed_likes where user_id = me and item_key = p_key; liked := false;
  else
    insert into feed_likes (user_id, item_key) values (me, p_key); liked := true;
    own := public._item_owner(p_key);
    if own is not null and own <> me and not exists (select 1 from notifications where user_id = own and kind = 'like' and ref = p_key || ':' || me) then
      select coalesce(display_name, 'Someone') into nm from profiles where id = me;
      insert into notifications (user_id, kind, title, body, link, ref) values (own, 'like', nm || ' liked your post', public._item_label(p_key), '/friends', p_key || ':' || me);
    end if;
  end if;
  select count(*) into n from feed_likes where item_key = p_key;
  return jsonb_build_object('liked', liked, 'count', n);
end $$;

create or replace function public.post_comment(p_key text, p_body text) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid := auth.uid(); b text := btrim(coalesce(p_body, '')); own uuid; nm text;
begin
  if me is null or p_key is null or char_length(p_key) > 120 or char_length(b) < 1 then return null; end if;
  if (select count(*) from feed_comments where user_id = me and created_at > now() - interval '1 minute') >= 10 then return null; end if;
  insert into feed_comments (user_id, item_key, body) values (me, p_key, left(b, 300));
  own := public._item_owner(p_key);
  if own is not null and own <> me then
    select coalesce(display_name, 'Someone') into nm from profiles where id = me;
    insert into notifications (user_id, kind, title, body, link, ref) values (own, 'comment', nm || ' commented on your post', left(b, 120), '/friends', p_key || ':c:' || gen_random_uuid());
  end if;
  return public.feed_comments_for(p_key);
end $$;

create or replace function public.feed_likers(p_key text) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', coalesce(p.display_name, 'Someone'), 'username', p.username, 'avatar', p.avatar) order by l.created_at desc), '[]'::jsonb)
  from feed_likes l join profiles p on p.id = l.user_id where l.item_key = p_key and auth.uid() is not null;
$$;

create or replace function public.friend_feed() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare me uuid := auth.uid();
begin
  if me is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(x || jsonb_build_object(
      'likes', (select count(*) from feed_likes l where l.item_key = x->>'key'),
      'liked', exists (select 1 from feed_likes l where l.item_key = x->>'key' and l.user_id = me),
      'comments', (select count(*) from feed_comments c where c.item_key = x->>'key'),
      'likers', coalesce((select jsonb_agg(jsonb_build_object('name', coalesce(pr.display_name, 'Someone'), 'avatar', pr.avatar, 'username', pr.username)) from (select l.user_id from feed_likes l where l.item_key = x->>'key' order by l.created_at desc limit 4) q join profiles pr on pr.id = q.user_id), '[]'::jsonb))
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

grant execute on function public.toggle_like(text), public.post_comment(text, text), public.feed_likers(text), public.friend_feed() to authenticated;
