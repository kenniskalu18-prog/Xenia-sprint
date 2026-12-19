-- suggestions: class first, then friends of friends, then anyone public; never someone already followed or blocked
create or replace function public.suggest_people() returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); coh uuid;
begin
  if uid is null then return '[]'::jsonb; end if;
  select cohort_id into coh from profiles where id = uid;
  return coalesce((select jsonb_agg(x) from (
    select jsonb_build_object('id', p.id, 'name', p.display_name, 'avatar', p.avatar, 'username', p.username,
      'why', case when coh is not null and p.cohort_id = coh then 'In your class'
                  when exists (select 1 from follows f3 where f3.followee = p.id and f3.follower in (select followee from follows where follower = uid)) then 'Followed by ' || (select count(*) from follows f2 where f2.followee = p.id and f2.follower in (select followee from follows where follower = uid)) || ' of your friends'
                  else 'On Xenia Sprint' end) x
    from profiles p
    where p.id <> uid and p.show_on_leaderboards and p.username is not null
      and not exists (select 1 from follows f where f.follower = uid and f.followee = p.id)
      and not exists (select 1 from user_blocks b where (b.blocker = p.id and b.blocked = uid) or (b.blocker = uid and b.blocked = p.id))
    order by (coh is not null and p.cohort_id = coh) desc,
             exists (select 1 from follows f3 where f3.followee = p.id and f3.follower in (select followee from follows where follower = uid)) desc,
             p.created_at desc limit 12) s), '[]'::jsonb);
end $$;
