-- In-app friend invites (applied live). Question matching, lesson_search and reward caps were also applied live earlier.
create or replace function public.invite_friends(p_ids uuid[], p_title text, p_link text) returns int
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); nm text; n int := 0; f uuid;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if p_link is null or left(p_link, 1) <> '/' or left(p_link, 2) = '//' or char_length(p_link) > 400 or p_link ~ '[[:space:]]' then raise exception 'bad link'; end if;
  if (select count(*) from notifications where actor_id = uid and kind = 'invite' and created_at > now() - interval '1 hour') >= 60 then raise exception 'too many invites'; end if;
  select display_name into nm from profiles where id = uid;
  foreach f in array coalesce(p_ids, '{}') loop
    continue when f = uid;
    continue when not exists (select 1 from follows where follower = uid and followee = f) and not exists (select 1 from follows where follower = f and followee = uid);
    continue when exists (select 1 from user_blocks where (blocker = f and blocked = uid) or (blocker = uid and blocked = f));
    insert into notifications(user_id, kind, title, body, link, ref, actor_id) values (f, 'invite', nm || ' invited you', left(coalesce(p_title, 'Try this on Xenia Sprint'), 120), p_link, gen_random_uuid()::text, uid);
    n := n + 1;
  end loop;
  return n;
end $$;
grant execute on function public.invite_friends(uuid[], text, text) to authenticated;
create or replace function public.my_friends() returns jsonb language sql security definer set search_path = public stable as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'username',p.username,'avatar',p.avatar) order by p.display_name),'[]'::jsonb)
  from follows f join profiles p on p.id = f.followee
  where f.follower = auth.uid() and not exists (select 1 from user_blocks b where (b.blocker=p.id and b.blocked=auth.uid()) or (b.blocker=auth.uid() and b.blocked=p.id));
$$;
grant execute on function public.my_friends() to authenticated;
