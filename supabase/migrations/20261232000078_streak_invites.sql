-- In-app invites for Friend Streaks: people from my class, people I follow and my followers.
create or replace function public.streak_invitables() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'name', x.display_name, 'avatar', x.avatar, 'tag', x.tag) order by x.tag, x.display_name), '[]'::jsonb) from (
    select p.id, p.display_name, p.avatar, 'My class' tag from profiles p where p.cohort_id is not null and p.id <> auth.uid() and p.cohort_id = (select cohort_id from profiles where id = auth.uid())
    union
    select p.id, p.display_name, p.avatar, 'Following' from follows f join profiles p on p.id = f.followee where f.follower = auth.uid()
      and not exists (select 1 from profiles m where m.id = auth.uid() and m.cohort_id is not null and m.cohort_id = p.cohort_id)
    union
    select p.id, p.display_name, p.avatar, 'Followers' from follows f join profiles p on p.id = f.follower where f.followee = auth.uid()
      and not exists (select 1 from follows g where g.follower = auth.uid() and g.followee = p.id)
      and not exists (select 1 from profiles m where m.id = auth.uid() and m.cohort_id is not null and m.cohort_id = p.cohort_id)
    limit 400) x
$$;
create or replace function public.streak_invite(p_users uuid[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); u uuid; sent int := 0; nm text; un text;
begin
  if uid is null then return jsonb_build_object('ok', false); end if;
  select display_name, username into nm, un from profiles where id = uid;
  foreach u in array coalesce(p_users, '{}') loop
    exit when sent >= 50;
    continue when u = uid;
    continue when exists (select 1 from notifications where user_id = u and kind = 'streak_invite' and actor_id = uid and created_at > now() - interval '1 day');
    insert into notifications(user_id, kind, title, body, link, actor_id) values (u, 'streak_invite', 'Friend Streak invite', coalesce(nm, 'A friend') || ' invited you to build a Friend Streak.', '/invite/' || coalesce(un, ''), uid);
    sent := sent + 1;
  end loop;
  return jsonb_build_object('ok', true, 'sent', sent);
end $$;
grant execute on function public.streak_invitables(), public.streak_invite(uuid[]) to authenticated;
