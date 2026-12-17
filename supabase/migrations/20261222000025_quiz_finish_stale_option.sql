-- A saved quiz can hold an answer whose option was later replaced. Finishing then failed on the foreign key
-- quiz_responses_option_id_fkey. Treat a vanished option as "no recorded first answer" so the quiz still finishes.
create or replace function public.quiz_finish(p_lesson uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s record; st jsonb; v_course uuid; v_rules jsonb; v_attempt uuid := gen_random_uuid(); q uuid; a record;
  v_opt uuid; v_ok boolean; v_score int := 0; v_total int := 0; v_xp int := 0; v_prev int; v_first boolean; v_out jsonb := '[]'; v_boss boolean; v_pass boolean;
  v_next jsonb; v_clin boolean; v_today int; v_cap int;
begin
  v_course := public._learner_course(uid, p_lesson);
  select * into s from quiz_sessions where user_id = uid and lesson_id = p_lesson;
  if not found then raise exception 'start the quiz first'; end if;
  st := public.quiz_state(p_lesson);
  if (st ->> 'correct')::int < (st ->> 'total')::int then raise exception 'answer every question correctly first'; end if;
  v_boss := exists (select 1 from lessons where id = p_lesson and title like 'Final Boss%');
  v_clin := exists (select 1 from lessons where id = p_lesson and title like 'Clinical Level%');
  select xp_rules into v_rules from app_settings;
  select count(*) into v_prev from quiz_attempts where user_id = uid and lesson_id = p_lesson;
  insert into quiz_attempts (id, user_id, lesson_id, score, total) values (v_attempt, uid, p_lesson, 0, 0);
  foreach q in array s.qids loop
    select * into a from question_answers where question_id = q;
    v_opt := (s.firsts ->> q::text)::uuid;
    if v_opt is not null and not exists (select 1 from question_options where id = v_opt) then v_opt := null; end if;
    v_ok := v_opt is not null and v_opt = a.correct_option_id;
    v_first := not exists (select 1 from quiz_responses r join quiz_attempts t on t.id = r.attempt_id where t.user_id = uid and r.question_id = q);
    insert into quiz_responses values (v_attempt, q, v_opt, v_ok);
    v_total := v_total + 1;
    if v_ok then
      v_score := v_score + 1;
      if v_first then v_xp := v_xp + public._award(uid, v_course, (v_rules ->> 'correct_answer')::int, 'correct_answer', 'question', q, 'qxp:' || uid || ':' || q); end if;
    end if;
    v_out := v_out || jsonb_build_object('question_id', q, 'chosen', v_opt, 'is_correct', v_ok,
      'correct_option_id', a.correct_option_id, 'explanation', a.explanation, 'option_notes', a.option_notes);
  end loop;
  update quiz_attempts set score = v_score, total = v_total where id = v_attempt;
  v_xp := v_xp + public._streak_bonus(uid, v_course, p_lesson, s.started_at, v_attempt);
  v_pass := v_score * 10 >= v_total * 7;
  v_xp := v_xp + public._award(uid, v_course, (v_rules ->> 'quiz_complete')::int, 'quiz_complete', 'lesson', p_lesson, 'quizdone:' || uid || ':' || p_lesson);
  if v_prev = 0 and v_score = v_total then
    v_xp := v_xp + public._award(uid, v_course, (v_rules ->> 'perfect_quiz')::int, 'perfect_quiz', 'lesson', p_lesson, 'perfect:' || uid || ':' || p_lesson);
  end if;
  if v_pass then v_xp := v_xp + public._complete_lesson(uid, p_lesson); end if;
  delete from quiz_sessions where user_id = uid and lesson_id = p_lesson;
  perform public._eval_achievements(uid);
  if v_pass then
    select jsonb_build_object('id', l.id, 'title', l.title) into v_next from lessons l
     where l.prerequisite_lesson_id = p_lesson and l.status = 'published' order by l.position limit 1;
  end if;
  v_cap := coalesce((v_rules ->> 'daily_cap')::int, 0);
  select coalesce(sum(amount), 0) into v_today from xp_events where user_id = uid and public.local_day(created_at) = public.local_day(now());
  return jsonb_build_object('attempt_id', v_attempt, 'score', v_score, 'total', v_total, 'xp_awarded', v_xp, 'results', v_out,
    'passed', v_pass, 'boss', v_boss, 'clinical', v_clin, 'unlocked', v_next, 'xp_today', v_today, 'xp_cap', v_cap);
end $$;
