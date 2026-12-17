-- XP only on the first finished trial of a lesson quiz, scored on accuracy AND speed. A retake earns no XP at all.
-- Speed uses the server-measured time between answers (answer_log.ms), never a client value.

-- 1) lesson completion that can unlock without paying XP (retakes)
create or replace function public._complete_lesson(p_uid uuid, p_lesson uuid, p_pay boolean)
returns integer language plpgsql security definer set search_path = public as $$
declare v_course uuid; v_module uuid; v_rules jsonb; v_xp int := 0; n int; v_total int; v_done int;
begin
  select m.course_id, l.module_id into v_course, v_module from public.lessons l join public.modules m on m.id = l.module_id where l.id = p_lesson;
  select xp_rules into v_rules from public.app_settings;
  insert into public.lesson_progress (user_id, lesson_id) values (p_uid, p_lesson) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then return 0; end if;
  if p_pay then
    v_xp := public._award(p_uid, v_course, (v_rules->>'lesson_complete')::int, 'lesson_complete', 'lesson', p_lesson, 'lesson:' || p_uid || ':' || p_lesson);
  end if;
  insert into public.daily_activity (user_id, day, lessons) values (p_uid, public.local_day(now()), 1)
    on conflict (user_id, day) do update set lessons = public.daily_activity.lessons + 1;
  select count(*), count(lp.lesson_id) into v_total, v_done from public.lessons l
    left join public.lesson_progress lp on lp.lesson_id = l.id and lp.user_id = p_uid
    where l.module_id = v_module and l.status = 'published';
  if p_pay and v_total > 0 and v_total = v_done then
    v_xp := v_xp + public._award(p_uid, v_course, (v_rules->>'unit_complete')::int, 'unit_complete', 'module', v_module, 'unit:' || p_uid || ':' || v_module);
  end if;
  perform public._eval_achievements(p_uid);
  return v_xp;
end $$;
create or replace function public._complete_lesson(p_uid uuid, p_lesson uuid) returns integer
language sql security definer set search_path = public as $$ select public._complete_lesson(p_uid, p_lesson, true) $$;
revoke execute on function public._complete_lesson(uuid, uuid, boolean) from public, anon, authenticated;

-- 2) streak bonus: 5/10/15/20 in a row; doubled when every answer in the run was quick (half the time limit or less)
create or replace function public._streak_bonus(p_uid uuid, p_course uuid, p_lesson uuid, p_since timestamptz, p_attempt uuid)
returns integer language plpgsql security definer set search_path = public as $$
declare r record; run int := 0; slow int := 0; tot int := 0; n int := 0; amt int;
begin
  for r in select a.correct, a.ms, q.time_limit from answer_log a join questions q on q.id = a.question_id
            where a.user_id = p_uid and a.lesson_id = p_lesson and a.created_at >= p_since order by a.created_at, a.id loop
    if r.correct then
      run := run + 1;
      if r.ms > r.time_limit * 500 then slow := slow + 1; end if;
      if run in (5, 10, 15, 20) then
        amt := case run when 5 then 3 when 10 then 7 when 15 then 12 else 20 end;
        if slow = 0 then amt := amt * 2; end if;
        n := n + 1;
        tot := tot + public._award(p_uid, p_course, amt, case when slow = 0 then 'streak_fast_' else 'streak_' end || run, 'lesson', p_lesson, 'streak:' || p_attempt || ':' || n);
        if run = 20 then run := 0; slow := 0; end if;
      end if;
    else run := 0; slow := 0; end if;
  end loop;
  return tot;
end $$;
revoke execute on function public._streak_bonus(uuid, uuid, uuid, timestamptz, uuid) from public, anon, authenticated;

-- 3) finish: first trial pays accuracy + speed; later trials pay nothing (they still unlock the next lesson on a pass)
create or replace function public.quiz_finish(p_lesson uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s record; st jsonb; v_course uuid; v_rules jsonb; v_attempt uuid := gen_random_uuid(); q uuid; a record;
  v_opt uuid; v_ok boolean; v_score int := 0; v_total int := 0; v_xp int := 0; v_prev int; v_out jsonb := '[]'; v_boss boolean; v_pass boolean;
  v_next jsonb; v_clin boolean; v_today int; v_cap int; v_trial boolean; v_ms int; v_lim int; v_speed int := 0; v_sum_ms bigint := 0; v_sum_lim bigint := 0;
  v_ratio numeric; v_qbonus int := 0; v_streak int := 0;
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
  v_trial := v_prev = 0;
  insert into quiz_attempts (id, user_id, lesson_id, score, total) values (v_attempt, uid, p_lesson, 0, 0);
  foreach q in array s.qids loop
    select * into a from question_answers where question_id = q;
    v_opt := (s.firsts ->> q::text)::uuid;
    if v_opt is not null and not exists (select 1 from question_options where id = v_opt) then v_opt := null; end if;
    v_ok := v_opt is not null and v_opt = a.correct_option_id;
    insert into quiz_responses values (v_attempt, q, v_opt, v_ok);
    v_total := v_total + 1;
    select time_limit into v_lim from questions where id = q;
    select ms into v_ms from answer_log where user_id = uid and lesson_id = p_lesson and question_id = q and is_first and created_at >= s.started_at order by id desc limit 1;
    v_sum_lim := v_sum_lim + v_lim * 1000;
    v_sum_ms := v_sum_ms + least(coalesce(v_ms, v_lim * 1000), v_lim * 1000);
    if v_ok then
      v_score := v_score + 1;
      if v_trial then
        v_xp := v_xp + public._award(uid, v_course, (v_rules ->> 'correct_answer')::int, 'correct_answer', 'question', q, 'qxp:' || uid || ':' || q);
        -- quick answer: within a third of the limit +2, within two thirds +1
        if v_ms is not null then
          v_speed := v_speed + public._award(uid, v_course, case when v_ms <= v_lim * 333 then 2 when v_ms <= v_lim * 666 then 1 else 0 end, 'speed', 'question', q, 'qspd:' || uid || ':' || q);
        end if;
      end if;
    end if;
    v_out := v_out || jsonb_build_object('question_id', q, 'chosen', v_opt, 'is_correct', v_ok,
      'correct_option_id', a.correct_option_id, 'explanation', a.explanation, 'option_notes', a.option_notes);
  end loop;
  update quiz_attempts set score = v_score, total = v_total where id = v_attempt;
  v_pass := v_score * 10 >= v_total * 7;
  if v_trial then
    v_xp := v_xp + v_speed;
    v_streak := public._streak_bonus(uid, v_course, p_lesson, s.started_at, v_attempt);
    v_xp := v_xp + v_streak;
    -- finishing the whole quiz fast (needs 70% right first time): under 35% of the total time allowed +10, 50% +6, 70% +3
    v_ratio := v_sum_ms::numeric / nullif(v_sum_lim, 0);
    if v_pass then
      v_qbonus := case when v_ratio <= 0.35 then 10 when v_ratio <= 0.5 then 6 when v_ratio <= 0.7 then 3 else 0 end;
      v_qbonus := public._award(uid, v_course, v_qbonus, 'quiz_speed', 'lesson', p_lesson, 'quizspd:' || uid || ':' || p_lesson);
      v_xp := v_xp + v_qbonus;
    end if;
    v_xp := v_xp + public._award(uid, v_course, (v_rules ->> 'quiz_complete')::int, 'quiz_complete', 'lesson', p_lesson, 'quizdone:' || uid || ':' || p_lesson);
    if v_score = v_total then
      v_xp := v_xp + public._award(uid, v_course, (v_rules ->> 'perfect_quiz')::int, 'perfect_quiz', 'lesson', p_lesson, 'perfect:' || uid || ':' || p_lesson);
    end if;
  end if;
  if v_pass then v_xp := v_xp + public._complete_lesson(uid, p_lesson, v_trial); end if;
  delete from quiz_sessions where user_id = uid and lesson_id = p_lesson;
  perform public._eval_achievements(uid);
  if v_pass then
    select jsonb_build_object('id', l.id, 'title', l.title) into v_next from lessons l
     where l.prerequisite_lesson_id = p_lesson and l.status = 'published' order by l.position limit 1;
  end if;
  v_cap := coalesce((v_rules ->> 'daily_cap')::int, 0);
  select coalesce(sum(amount), 0) into v_today from xp_events where user_id = uid and public.local_day(created_at) = public.local_day(now());
  return jsonb_build_object('attempt_id', v_attempt, 'score', v_score, 'total', v_total, 'xp_awarded', v_xp, 'results', v_out,
    'passed', v_pass, 'boss', v_boss, 'clinical', v_clin, 'unlocked', v_next, 'xp_today', v_today, 'xp_cap', v_cap,
    'first_trial', v_trial, 'speed_xp', v_speed + v_qbonus, 'streak_xp', v_streak);
end $$;
grant execute on function public.quiz_finish(uuid) to authenticated;
