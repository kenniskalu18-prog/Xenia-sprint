-- Class standings for a period (week or all time) and an optional subject or module.
-- XP is attributed to the module of the lesson (or question's lesson) it was earned in; a subject adds up all its modules.
create or replace function public.class_board_scoped(p_cohort uuid, p_scope text default 'week', p_course uuid default null, p_module uuid default null) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); ts timestamptz := case when p_scope = 'week' then public.week_start() else '-infinity'::timestamptz end;
begin
  if uid is null then return '[]'::jsonb; end if;
  if not (public._owns(p_cohort) or exists (select 1 from class_members where user_id = uid and cohort_id = p_cohort)) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('rank', rk, 'name', display_name, 'username', username, 'avatar', avatar, 'xp', xp, 'is_me', is_me, 'status', mood, 'school', school, 'tier', tier) order by rk)
    from (select row_number() over (order by xp desc, display_name) rk, * from (
      select p.display_name, p.username, p.avatar, p.mood, p.id = uid is_me, case when p.show_school then p.school end school,
        (select tier from league_state ls where ls.user_id = p.id) tier,
        coalesce((select sum(e.amount) from xp_events e
          left join lessons l on l.id = case when e.source_type = 'lesson' then e.source_id when e.source_type = 'question' then (select q.lesson_id from questions q where q.id = e.source_id) end
          left join modules m on m.id = l.module_id
          where e.user_id = p.id and e.created_at >= ts
            and (p_module is null or m.id = p_module)
            and (p_course is null or coalesce(m.course_id, e.course_id) = p_course)), 0)::int xp
      from class_members cm join profiles p on p.id = cm.user_id
      where cm.cohort_id = p_cohort and (p.id = uid or coalesce(p.show_on_leaderboards, true))) q) r), '[]'::jsonb);
end $$;
grant execute on function public.class_board_scoped(uuid, text, uuid, uuid) to authenticated;
