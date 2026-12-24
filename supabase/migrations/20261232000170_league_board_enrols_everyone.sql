-- Everyone belongs to a league from the start, not only after opening the league page.
create or replace function public.league_board() returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); t int; ws timestamptz := public.week_start();
begin
  if uid is null then return '[]'::jsonb; end if;
  perform public.league_enrol(p.id) from profiles p where not exists (select 1 from league_state s where s.user_id = p.id);
  perform public.league_enrol(uid);
  select tier into t from league_state where user_id = uid;
  return coalesce((select jsonb_agg(jsonb_build_object('rank', rk, 'name', display_name, 'username', username, 'avatar', avatar, 'xp', xp, 'is_me', is_me, 'status', mood, 'school', school) order by rk)
    from (select row_number() over (order by xp desc, display_name) rk, * from (
      select p.display_name, p.username, p.avatar, p.mood, s.user_id = uid is_me, case when p.show_school then p.school end school,
        coalesce((select sum(a.amount) from xp_events a where a.user_id = s.user_id and a.created_at >= ws), 0)::int xp
      from league_state s join profiles p on p.id = s.user_id
      where s.tier = t and (s.user_id = uid or coalesce(p.show_on_general, true))) q) r), '[]'::jsonb);
end $function$;
select public.league_enrol(p.id) from public.profiles p where not exists (select 1 from public.league_state s where s.user_id = p.id);
