-- Comments can be liked and replied to (one level of replies, like Instagram). Owners are notified.
alter table public.feed_comments add column if not exists parent_id uuid references public.feed_comments(id) on delete cascade;
create table if not exists public.comment_likes (
  comment_id uuid not null references public.feed_comments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);
alter table public.comment_likes enable row level security;

drop function if exists public.post_comment(text, text);
create or replace function public.post_comment(p_key text, p_body text, p_parent uuid default null) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid := auth.uid(); b text := btrim(coalesce(p_body, '')); own uuid; nm text; par uuid := p_parent; pown uuid;
begin
  if me is null or p_key is null or char_length(p_key) > 120 or char_length(b) < 1 then return null; end if;
  if (select count(*) from feed_comments where user_id = me and created_at > now() - interval '1 minute') >= 10 then return null; end if;
  if par is not null then
    select coalesce(parent_id, id), user_id into par, pown from feed_comments where id = p_parent and item_key = p_key;
    if par is null then return null; end if;
    select user_id into pown from feed_comments where id = p_parent;
  end if;
  insert into feed_comments (user_id, item_key, body, parent_id) values (me, p_key, left(b, 300), par);
  select coalesce(display_name, 'Someone') into nm from profiles where id = me;
  if par is not null and pown is not null and pown <> me then
    insert into notifications (user_id, kind, title, body, link, ref) values (pown, 'comment', nm || ' replied to your comment', left(b, 120), '/friends', p_key || ':r:' || gen_random_uuid());
  end if;
  own := public._item_owner(p_key);
  if own is not null and own <> me and own is distinct from pown then
    insert into notifications (user_id, kind, title, body, link, ref) values (own, 'comment', nm || ' commented on your post', left(b, 120), '/friends', p_key || ':c:' || gen_random_uuid());
  end if;
  return public.feed_comments_for(p_key);
end $$;

create or replace function public.toggle_comment_like(p_comment uuid) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare me uuid := auth.uid(); n int; liked boolean; own uuid; nm text;
begin
  if me is null then return null; end if;
  select user_id into own from feed_comments where id = p_comment;
  if own is null then return null; end if;
  if exists (select 1 from comment_likes where comment_id = p_comment and user_id = me) then
    delete from comment_likes where comment_id = p_comment and user_id = me; liked := false;
  else
    insert into comment_likes (comment_id, user_id) values (p_comment, me); liked := true;
    if own <> me and not exists (select 1 from notifications where user_id = own and kind = 'like' and ref = 'cl:' || p_comment || ':' || me) then
      select coalesce(display_name, 'Someone') into nm from profiles where id = me;
      insert into notifications (user_id, kind, title, body, link, ref) values (own, 'like', nm || ' liked your comment', 'Comment', '/friends', 'cl:' || p_comment || ':' || me);
    end if;
  end if;
  select count(*) into n from comment_likes where comment_id = p_comment;
  return jsonb_build_object('liked', liked, 'count', n);
end $$;

create or replace function public.feed_comments_for(p_key text) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'parent', c.parent_id, 'name', coalesce(p.display_name, 'Someone'), 'username', p.username, 'avatar', p.avatar,
    'body', c.body, 'at', c.created_at, 'mine', c.user_id = auth.uid(),
    'likes', (select count(*) from comment_likes l where l.comment_id = c.id),
    'liked', exists (select 1 from comment_likes l where l.comment_id = c.id and l.user_id = auth.uid())) order by c.created_at), '[]'::jsonb)
  from feed_comments c join profiles p on p.id = c.user_id where c.item_key = p_key and auth.uid() is not null;
$$;
grant execute on function public.post_comment(text, text, uuid), public.toggle_comment_like(uuid), public.feed_comments_for(text) to authenticated;
