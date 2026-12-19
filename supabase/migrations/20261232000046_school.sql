alter table public.profiles add column if not exists school text check (school is null or char_length(school) between 2 and 80);
alter table public.profiles add column if not exists show_school boolean not null default true;

create or replace function public.set_school(p_school text, p_show boolean default true) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare s text := nullif(trim(coalesce(p_school, '')), '');
begin
  if auth.uid() is null then return jsonb_build_object('ok', false); end if;
  if s is not null and (char_length(s) < 2 or char_length(s) > 80) then return jsonb_build_object('ok', false, 'why', 'length'); end if;
  update profiles set school = s, show_school = coalesce(p_show, true) where id = auth.uid();
  return jsonb_build_object('ok', true);
end $$;
grant execute on function public.set_school(text, boolean) to authenticated;

create or replace function public.my_school() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('school', school, 'show', show_school) from profiles where id = auth.uid();
$$;
grant execute on function public.my_school() to authenticated;

create or replace function public.class_board(p_cohort uuid) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); ws timestamptz := public.week_start();
begin
  if uid is null then return '[]'::jsonb; end if;
  if not (public._owns(p_cohort) or exists (select 1 from class_members where user_id = uid and cohort_id = p_cohort)) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('rank', rk, 'name', display_name, 'username', username, 'avatar', avatar, 'xp', xp, 'is_me', is_me, 'status', mood, 'school', school) order by rk)
    from (select row_number() over (order by xp desc, display_name) rk, * from (
      select p.display_name, p.username, p.avatar, p.mood, p.id = uid is_me, case when p.show_school then p.school end school,
        coalesce((select sum(a.amount) from xp_events a where a.user_id = p.id and a.created_at >= ws), 0)::int xp
      from class_members m join profiles p on p.id = m.user_id
      where m.cohort_id = p_cohort and (p.id = uid or coalesce(p.show_on_leaderboards, true))) q) r), '[]'::jsonb);
end $$;

create or replace function public.league_board() returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); t int; ws timestamptz := public.week_start();
begin
  if uid is null then return '[]'::jsonb; end if;
  perform public.league_enrol(uid);
  select tier into t from league_state where user_id = uid;
  return coalesce((select jsonb_agg(jsonb_build_object('rank', rk, 'name', display_name, 'username', username, 'avatar', avatar, 'xp', xp, 'is_me', is_me, 'status', mood, 'school', school) order by rk)
    from (select row_number() over (order by xp desc, display_name) rk, * from (
      select p.display_name, p.username, p.avatar, p.mood, s.user_id = uid is_me, case when p.show_school then p.school end school,
        coalesce((select sum(a.amount) from xp_events a where a.user_id = s.user_id and a.created_at >= ws), 0)::int xp
      from league_state s join profiles p on p.id = s.user_id
      where s.tier = t and (s.user_id = uid or coalesce(p.show_on_general, true))) q) r), '[]'::jsonb);
end $$;

-- staff: which schools are signing up
create or replace function public.admin_schools() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not exists (select 1 from user_roles where user_id = auth.uid() and role <> 'student') then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'schools', coalesce((select jsonb_agg(jsonb_build_object('school', school, 'n', n) order by n desc, school) from (select school, count(*) n from profiles where school is not null group by school) s), '[]'::jsonb),
    'unset', (select count(*) from profiles where school is null and onboarded));
end $$;
grant execute on function public.admin_schools() to authenticated;
