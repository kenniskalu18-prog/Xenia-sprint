-- Instant per-question feedback. Returns correctness + explanation for ONE chosen option.
-- Only for published questions (staff may check drafts). XP is still awarded server-side by submit_quiz.
create or replace function public.check_answer(p_question uuid, p_option uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); ok uuid; ex text; valid boolean;
begin
  if uid is null then return null; end if;
  select exists(select 1 from questions q where q.id = p_question and (q.status = 'published'
           or exists(select 1 from user_roles r where r.user_id = uid and r.role <> 'student')))
    and exists(select 1 from question_options o where o.id = p_option and o.question_id = p_question) into valid;
  if not valid then return null; end if;
  select a.correct_option_id, a.explanation into ok, ex from question_answers a where a.question_id = p_question;
  return jsonb_build_object('correct', ok = p_option, 'correct_option_id', ok, 'explanation', coalesce(ex, ''));
end $$;
revoke all on function public.check_answer(uuid, uuid) from public, anon;
grant execute on function public.check_answer(uuid, uuid) to authenticated;
