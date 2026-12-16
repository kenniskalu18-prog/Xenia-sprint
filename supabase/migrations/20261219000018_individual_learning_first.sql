-- Learning no longer requires a class. Joining a class (invite code) is optional and only affects the class leaderboard.
create or replace function public._learner_course(p_uid uuid, p_lesson uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_course uuid; v_pre uuid;
begin
  if p_uid is null then raise exception 'not signed in'; end if;
  if not exists (select 1 from public.profiles where id = p_uid and status = 'active') then
    raise exception 'account is not active';
  end if;
  select c.id, l.prerequisite_lesson_id into v_course, v_pre
  from public.lessons l join public.modules m on m.id = l.module_id join public.courses c on c.id = m.course_id
  where l.id = p_lesson and l.status = 'published' and m.status = 'published' and c.status = 'published';
  if v_course is null then raise exception 'lesson not available'; end if;
  if not exists (select 1 from public.course_enrollments where user_id = p_uid and course_id = v_course) then
    raise exception 'enrol in this course first';
  end if;
  if v_pre is not null and not exists (select 1 from public.lesson_progress where user_id = p_uid and lesson_id = v_pre) then
    raise exception 'complete the previous lesson first';
  end if;
  return v_course;
end $$;

drop policy if exists enroll_ins on public.course_enrollments;
create policy enroll_ins on public.course_enrollments for insert to authenticated
  with check (user_id = auth.uid()
    and exists (select 1 from public.courses c where c.id = course_enrollments.course_id and c.status = 'published')
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.status = 'active'));
