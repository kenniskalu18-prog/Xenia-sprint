-- Everyone in my league this week, ranked by XP. Learners who hid themselves from boards are left out (except me).
create or replace function public.league_board() returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); t int; ws timestamptz := public.week_start();
begin
  if uid is null then return '[]'::jsonb; end if;
  perform public.league_enrol(uid);
  select tier into t from league_state where user_id = uid;
  return coalesce((select jsonb_agg(jsonb_build_object('rank', rk, 'name', display_name, 'avatar', avatar, 'xp', xp, 'is_me', is_me) order by rk)
    from (select row_number() over (order by xp desc, display_name) rk, * from (
      select p.display_name, p.avatar, s.user_id = uid is_me,
        coalesce((select sum(a.amount) from xp_events a where a.user_id = s.user_id and a.created_at >= ws), 0)::int xp
      from league_state s join profiles p on p.id = s.user_id
      where s.tier = t and (s.user_id = uid or coalesce(p.show_on_leaderboards, true))) q) r), '[]'::jsonb);
end $$;
grant execute on function public.league_board() to authenticated;
