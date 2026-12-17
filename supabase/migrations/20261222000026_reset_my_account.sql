-- Wipes the signed-in learner's progress so the account starts again from the beginning.
-- Keeps the login, profile name and picture, course enrolment, class membership and roles.
create or replace function public.reset_my_account() returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'sign in first'; end if;
  delete from quiz_attempts where user_id = uid;
  delete from quiz_sessions where user_id = uid;
  delete from quiz_violations where user_id = uid;
  delete from answer_log where user_id = uid;
  delete from practice_log where user_id = uid;
  delete from check_progress where user_id = uid;
  delete from section_progress where user_id = uid;
  delete from lesson_progress where user_id = uid;
  delete from user_achievements where user_id = uid;
  delete from xp_events where user_id = uid;
  delete from daily_activity where user_id = uid;
  delete from usage_minutes where user_id = uid;
  delete from notifications where user_id = uid;
  update profiles set hearts = 5, hearts_at = now(), practice_correct = 0, practice_asked = 0 where id = uid;
end $$;
revoke execute on function public.reset_my_account() from public, anon;
grant execute on function public.reset_my_account() to authenticated;
