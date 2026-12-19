alter table public.profiles add column if not exists status text check (status is null or char_length(status) <= 24);
create or replace function public.set_status(p_status text) returns text language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); v text := nullif(left(coalesce(p_status, ''), 24), '');
begin
  if uid is null then raise exception 'sign in'; end if;
  update profiles set status = v where id = uid;
  return v;
end $$;
grant execute on function public.set_status(text) to authenticated;
create or replace function public.league_board() returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); t int; ws timestamptz := public.week_start();
begin
  if uid is null then return '[]'::jsonb; end if;
  perform public.league_enrol(uid);
  select tier into t from league_state where user_id = uid;
  return coalesce((select jsonb_agg(jsonb_build_object('rank', rk, 'name', display_name, 'avatar', avatar, 'xp', xp, 'is_me', is_me, 'status', status) order by rk)
    from (select row_number() over (order by xp desc, display_name) rk, * from (
      select p.display_name, p.avatar, p.status, s.user_id = uid is_me,
        coalesce((select sum(a.amount) from xp_events a where a.user_id = s.user_id and a.created_at >= ws), 0)::int xp
      from league_state s join profiles p on p.id = s.user_id
      where s.tier = t and (s.user_id = uid or coalesce(p.show_on_leaderboards, true))) q) r), '[]'::jsonb);
end $$;
create or replace function public.feed_likers(p_key text) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', coalesce(p.display_name, 'Someone'), 'username', p.username, 'avatar', p.avatar, 'status', p.status,
    'is_me', p.id = auth.uid(), 'i_follow', exists (select 1 from follows f where f.follower = auth.uid() and f.followee = p.id)) order by l.created_at desc), '[]'::jsonb)
  from feed_likes l join profiles p on p.id = l.user_id where l.item_key = p_key and auth.uid() is not null;
$$;
