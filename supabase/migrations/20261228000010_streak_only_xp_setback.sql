-- XP only for 5/10/15... in a row; hearts exhausted sends the learner back exactly 5 questions and says so.
alter table public.quiz_sessions add column if not exists setback jsonb;
create or replace function public._pushback(p_uid uuid, p_lesson uuid)
returns void language plpgsql security definer set search_path = public as $$
declare s record; n int := 5; i int; q uuid; ok uuid; moved int := 0; before int; total int;
begin
  select * into s from quiz_sessions where user_id = p_uid and lesson_id = p_lesson;
  if not found then return; end if;
  total := cardinality(s.qids);
  select count(*) into before from unnest(s.qids) u(qid) join question_answers a on a.question_id = u.qid where (s.answers ->> u.qid::text)::uuid = a.correct_option_id;
  for i in reverse total..1 loop
    exit when moved >= n;
    q := s.qids[i];
    if s.answers ? q::text then
      select correct_option_id into ok from question_answers where question_id = q;
      if (s.answers ->> q::text)::uuid = ok then
        update quiz_sessions set answers = answers - q::text where user_id = p_uid and lesson_id = p_lesson;
        moved := moved + 1;
      end if;
    end if;
  end loop;
  update quiz_sessions set setback = jsonb_build_object('moved', moved, 'from_pct', case when total > 0 then round(before * 100.0 / total) else 0 end,
    'to_pct', case when total > 0 then round((before - moved) * 100.0 / total) else 0 end, 'at', now()) where user_id = p_uid and lesson_id = p_lesson;
end $$;
revoke execute on function public._pushback(uuid, uuid) from public, anon, authenticated;
create or replace function public.quiz_state(p_lesson uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); s record; st jsonb := '{}'; q uuid; n int := 0; ok uuid;
begin
  select * into s from quiz_sessions where user_id = uid and lesson_id = p_lesson;
  if not found then return null; end if;
  foreach q in array s.qids loop
    if s.answers ? q::text then
      select correct_option_id into ok from question_answers where question_id = q;
      if (s.answers ->> q::text)::uuid = ok then st := st || jsonb_build_object(q::text, 'ok'); n := n + 1;
      else st := st || jsonb_build_object(q::text, 'bad'); end if;
    end if;
  end loop;
  return jsonb_build_object('qids', to_jsonb(s.qids), 'status', st, 'total', cardinality(s.qids), 'correct', n, 'setback', s.setback);
end $$;
create or replace function public._streak_bonus(p_uid uuid, p_course uuid, p_lesson uuid, p_since timestamptz, p_attempt uuid)
returns integer language plpgsql security definer set search_path = public as $$
declare r record; run int := 0; slow int := 0; tot int := 0; n int := 0; amt int;
begin
  for r in select a.correct, a.ms, q.time_limit from answer_log a join questions q on q.id = a.question_id
            where a.user_id = p_uid and a.lesson_id = p_lesson and a.created_at >= p_since order by a.created_at, a.id loop
    if r.correct then
      run := run + 1;
      if r.ms > r.time_limit * 500 then slow := slow + 1; end if;
      if run % 5 = 0 then
        amt := case run when 5 then 3 when 10 then 7 when 15 then 12 else 20 end;
        if slow = 0 then amt := amt * 2; end if;
        n := n + 1;
        -- one payment per milestone per lesson, so it can be paid live and is never paid twice
        tot := tot + public._award(p_uid, p_course, amt, case when slow = 0 then 'streak_fast_' else 'streak_' end || run, 'lesson', p_lesson, 'streak:' || p_uid || ':' || p_lesson || ':' || n);
      end if;
    else run := 0; slow := 0; end if;
  end loop;
  return tot;
end $$;
create or replace function public._live_xp(p_uid uuid, p_lesson uuid, p_question uuid, p_ms int, p_first boolean, p_correct boolean, p_since timestamptz)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_course uuid; v_rules jsonb; v_lim int; v_base int := 0; v_spd int := 0; v_str int := 0;
begin
  if exists (select 1 from quiz_attempts where user_id = p_uid and lesson_id = p_lesson) then return jsonb_build_object('xp', 0, 'streak_xp', 0); end if;
  v_course := public._learner_course(p_uid, p_lesson);
  select xp_rules into v_rules from app_settings;
  select time_limit into v_lim from questions where id = p_question;
  if false then
    v_base := public._award(p_uid, v_course, (v_rules ->> 'correct_answer')::int, 'correct_answer', 'question', p_question, 'qxp:' || p_uid || ':' || p_question);
    v_spd := public._award(p_uid, v_course, case when p_ms <= v_lim * 333 then 2 when p_ms <= v_lim * 666 then 1 else 0 end, 'speed', 'question', p_question, 'qspd:' || p_uid || ':' || p_question);
  end if;
  if p_correct then v_str := public._streak_bonus(p_uid, v_course, p_lesson, p_since, null); end if;
  return jsonb_build_object('xp', v_base + v_spd + v_str, 'streak_xp', v_str);
end $$;
create or replace function public.quiz_answer(p_lesson uuid, p_question uuid, p_option uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s record; ok uuid; ex text; v_first boolean; v_correct boolean; ms int; h jsonb; w int; lx jsonb := jsonb_build_object('xp', 0, 'streak_xp', 0);
begin
  perform public._learner_course(uid, p_lesson);
  select * into s from quiz_sessions where user_id = uid and lesson_id = p_lesson for update;
  if not found then raise exception 'start the quiz first'; end if;
  if not (p_question = any (s.qids)) then raise exception 'question is not in this quiz'; end if;
  if not exists (select 1 from question_options where id = p_option and question_id = p_question) then raise exception 'invalid option'; end if;
  select correct_option_id, explanation into ok, ex from question_answers where question_id = p_question;
  if s.answers ? p_question::text and (s.answers ->> p_question::text)::uuid = ok then
    return jsonb_build_object('correct', true, 'correct_option_id', ok, 'explanation', coalesce(ex, ''), 'state', public.quiz_state(p_lesson), 'xp', 0, 'streak_xp', 0);
  end if;
  h := public.my_hearts();
  if (h ->> 'hearts')::int <= 0 then raise exception 'out of hearts'; end if;
  v_correct := p_option = ok;
  v_first := not (s.firsts ? p_question::text);
  ms := least(least(extract(epoch from (now() - s.updated_at)) * 1000, 3600000), 2147483000)::int;
  w := coalesce((s.wrong ->> p_question::text)::int, 0) + case when v_correct then 0 else 1 end;
  update quiz_sessions set answers = answers || jsonb_build_object(p_question::text, p_option),
    firsts = case when v_first then firsts || jsonb_build_object(p_question::text, p_option) else firsts end,
    wrong = wrong || jsonb_build_object(p_question::text, w), setback = null, updated_at = now()
   where user_id = uid and lesson_id = p_lesson;
  insert into answer_log (user_id, lesson_id, question_id, correct, is_first, ms) values (uid, p_lesson, p_question, v_correct, v_first, ms);
  if v_correct then lx := public._live_xp(uid, p_lesson, p_question, ms, v_first, true, s.started_at); end if;
  if not v_correct then h := public.lose_heart(); if (h ->> 'hearts')::int <= 0 then perform public._pushback(uid, p_lesson); end if; end if;
  return jsonb_build_object('correct', v_correct, 'correct_option_id', ok, 'explanation', coalesce(ex, ''),
    'hearts', (h ->> 'hearts')::int, 'next_in', (h ->> 'next_in')::int, 'state', public.quiz_state(p_lesson),
    'xp', (lx ->> 'xp')::int, 'streak_xp', (lx ->> 'streak_xp')::int);
end $$;
create or replace function public.quiz_finish(p_lesson uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s record; st jsonb; v_course uuid; v_rules jsonb; v_attempt uuid := gen_random_uuid(); q uuid; a record;
  v_opt uuid; v_ok boolean; v_score int := 0; v_total int := 0; v_xp int := 0; v_prev int; v_out jsonb := '[]'; v_boss boolean; v_pass boolean;
  v_next jsonb; v_clin boolean; v_today int; v_cap int; v_trial boolean; v_ms int; v_lim int; v_speed int := 0; v_sum_ms bigint := 0; v_sum_lim bigint := 0;
  v_ratio numeric; v_qbonus int := 0; v_streak int := 0; v_live_c int := 0; v_live_s int := 0; v_live_k int := 0;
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
  if v_trial then
    select coalesce(sum(amount) filter (where reason = 'correct_answer'), 0), coalesce(sum(amount) filter (where reason = 'speed'), 0)
      into v_live_c, v_live_s from xp_events where user_id = uid and source_type = 'question' and source_id = any (s.qids) and reason in ('correct_answer', 'speed');
    select coalesce(sum(amount), 0) into v_live_k from xp_events where user_id = uid and idempotency_key like 'streak:' || uid || ':' || p_lesson || ':%';
  end if;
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
    end if;
    v_out := v_out || jsonb_build_object('question_id', q, 'chosen', v_opt, 'is_correct', v_ok,
      'correct_option_id', a.correct_option_id, 'explanation', a.explanation, 'option_notes', a.option_notes);
  end loop;
  update quiz_attempts set score = v_score, total = v_total where id = v_attempt;
  v_pass := v_score * 10 >= v_total * 7;
  if v_trial then
    v_xp := v_xp + v_speed + v_live_c + v_live_s;
    v_speed := v_speed + v_live_s;
    v_streak := public._streak_bonus(uid, v_course, p_lesson, s.started_at, v_attempt) + v_live_k;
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
