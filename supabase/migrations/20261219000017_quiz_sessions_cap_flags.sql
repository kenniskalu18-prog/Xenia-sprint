-- Saved quiz progress, question-pool sampling, daily XP cap, anomaly flags, saved self-checks.

-- 1. A quiz in progress. The deck is drawn by the server; the student's answers are saved after every question.
create table if not exists public.quiz_sessions (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  qids uuid[] not null,
  answers jsonb not null default '{}',   -- question id -> latest chosen option
  firsts jsonb not null default '{}',    -- question id -> first chosen option (first-try accuracy)
  wrong jsonb not null default '{}',     -- question id -> number of wrong answers
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
alter table public.quiz_sessions enable row level security;
create policy quiz_sessions_own_read on public.quiz_sessions for select to authenticated using (user_id = auth.uid());

-- Per-answer timing log, only read by staff through admin_flags().
create table if not exists public.answer_log (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null,
  question_id uuid not null,
  correct boolean not null,
  is_first boolean not null,
  ms int not null,
  created_at timestamptz not null default now()
);
create index if not exists answer_log_user_time on public.answer_log (user_id, created_at);
alter table public.answer_log enable row level security;

-- Self-check ticks, saved per student.
create table if not exists public.check_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  ticks jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
alter table public.check_progress enable row level security;
create policy check_progress_own on public.check_progress for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 2. Quiz state for the client.
create or replace function public.quiz_state(p_lesson uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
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
  return jsonb_build_object('qids', to_jsonb(s.qids), 'status', st, 'total', cardinality(s.qids), 'correct', n);
end $$;

-- 3. Start (or resume) a quiz. The deck is up to 50 questions drawn at random from the lesson's pool,
--    preferring questions this student has not seen before. p_fresh discards a saved quiz and draws a new deck.
create or replace function public.quiz_start(p_lesson uuid, p_fresh boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); deck uuid[];
begin
  perform public._learner_course(uid, p_lesson);
  if p_fresh then delete from quiz_sessions where user_id = uid and lesson_id = p_lesson; end if;
  if not exists (select 1 from quiz_sessions where user_id = uid and lesson_id = p_lesson) then
    select array_agg(x.id order by random()) into deck from (
      select q.id from questions q where q.lesson_id = p_lesson and q.status = 'published'
      order by exists (select 1 from quiz_responses r join quiz_attempts t on t.id = r.attempt_id where t.user_id = uid and r.question_id = q.id), random()
      limit 50) x;
    if deck is null then raise exception 'no quiz for this lesson'; end if;
    insert into quiz_sessions (user_id, lesson_id, qids) values (uid, p_lesson, deck);
  end if;
  return public.quiz_state(p_lesson);
end $$;

-- 4. Answer one question. A wrong answer costs a heart; the question stays in the queue until answered correctly.
create or replace function public.quiz_answer(p_lesson uuid, p_question uuid, p_option uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s record; ok uuid; ex text; v_first boolean; v_correct boolean; ms int; h jsonb; w int;
begin
  perform public._learner_course(uid, p_lesson);
  select * into s from quiz_sessions where user_id = uid and lesson_id = p_lesson for update;
  if not found then raise exception 'start the quiz first'; end if;
  if not (p_question = any (s.qids)) then raise exception 'question is not in this quiz'; end if;
  if not exists (select 1 from question_options where id = p_option and question_id = p_question) then raise exception 'invalid option'; end if;
  select correct_option_id, explanation into ok, ex from question_answers where question_id = p_question;
  if s.answers ? p_question::text and (s.answers ->> p_question::text)::uuid = ok then
    return jsonb_build_object('correct', true, 'correct_option_id', ok, 'explanation', coalesce(ex, ''), 'state', public.quiz_state(p_lesson));
  end if;
  h := public.my_hearts();
  if (h ->> 'hearts')::int <= 0 then raise exception 'out of hearts'; end if;
  v_correct := p_option = ok;
  v_first := not (s.firsts ? p_question::text);
  ms := least(least(extract(epoch from (now() - s.updated_at)) * 1000, 3600000), 2147483000)::int;
  w := coalesce((s.wrong ->> p_question::text)::int, 0) + case when v_correct then 0 else 1 end;
  update quiz_sessions set answers = answers || jsonb_build_object(p_question::text, p_option),
    firsts = case when v_first then firsts || jsonb_build_object(p_question::text, p_option) else firsts end,
    wrong = wrong || jsonb_build_object(p_question::text, w), updated_at = now()
   where user_id = uid and lesson_id = p_lesson;
  insert into answer_log (user_id, lesson_id, question_id, correct, is_first, ms) values (uid, p_lesson, p_question, v_correct, v_first, ms);
  if not v_correct then h := public.lose_heart(); end if;
  return jsonb_build_object('correct', v_correct, 'correct_option_id', ok, 'explanation', coalesce(ex, ''),
    'hearts', (h ->> 'hearts')::int, 'next_in', (h ->> 'next_in')::int, 'state', public.quiz_state(p_lesson));
end $$;

-- 5. Finish: every question in the deck must have been answered correctly. Accuracy and XP use first-try answers.
create or replace function public.quiz_finish(p_lesson uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s record; st jsonb; v_course uuid; v_rules jsonb; v_attempt uuid := gen_random_uuid(); q uuid; a record;
  v_opt uuid; v_ok boolean; v_score int := 0; v_total int := 0; v_xp int := 0; v_prev int; v_first boolean; v_out jsonb := '[]'; v_boss boolean; v_pass boolean;
  v_next jsonb; v_today int; v_cap int;
begin
  v_course := public._learner_course(uid, p_lesson);
  select * into s from quiz_sessions where user_id = uid and lesson_id = p_lesson;
  if not found then raise exception 'start the quiz first'; end if;
  st := public.quiz_state(p_lesson);
  if (st ->> 'correct')::int < (st ->> 'total')::int then raise exception 'answer every question correctly first'; end if;
  v_boss := exists (select 1 from lessons where id = p_lesson and title like 'Final Boss%');
  select xp_rules into v_rules from app_settings;
  select count(*) into v_prev from quiz_attempts where user_id = uid and lesson_id = p_lesson;
  insert into quiz_attempts (id, user_id, lesson_id, score, total) values (v_attempt, uid, p_lesson, 0, 0);
  foreach q in array s.qids loop
    select * into a from question_answers where question_id = q;
    v_opt := (s.firsts ->> q::text)::uuid;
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
  v_pass := (not v_boss) or v_score * 10 >= v_total * 7;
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
    'passed', v_pass, 'boss', v_boss, 'unlocked', v_next, 'xp_today', v_today, 'xp_cap', v_cap);
end $$;

grant execute on function public.quiz_state(uuid), public.quiz_start(uuid, boolean), public.quiz_answer(uuid, uuid, uuid), public.quiz_finish(uuid) to authenticated;
revoke execute on function public.quiz_state(uuid), public.quiz_start(uuid, boolean), public.quiz_answer(uuid, uuid, uuid), public.quiz_finish(uuid) from anon, public;
-- The old all-at-once scorer is replaced by quiz_finish; revoke it so every quiz goes through a saved session.
revoke execute on function public.submit_quiz(uuid, jsonb) from authenticated, anon, public;

-- 6. Daily XP cap (xp_rules.daily_cap, per cohort-local day; 0 turns it off).
update public.app_settings set xp_rules = xp_rules || '{"daily_cap": 300}'::jsonb where not (xp_rules ? 'daily_cap');
create or replace function public._award(p_uid uuid, p_course uuid, p_amount integer, p_reason text, p_type text, p_src uuid, p_key text)
returns integer language plpgsql security definer set search_path = public as $$
declare n int; v_cap int; v_today int; v_amt int := p_amount;
begin
  if p_amount is null or p_amount <= 0 then return 0; end if;
  select coalesce((xp_rules ->> 'daily_cap')::int, 0) into v_cap from public.app_settings;
  if v_cap > 0 then
    select coalesce(sum(amount), 0) into v_today from public.xp_events where user_id = p_uid and public.local_day(created_at) = public.local_day(now());
    v_amt := least(p_amount, greatest(v_cap - v_today, 0));
    if v_amt <= 0 then return 0; end if;
  end if;
  insert into public.xp_events (user_id, course_id, amount, reason, source_type, source_id, idempotency_key)
  values (p_uid, p_course, v_amt, p_reason, p_type, p_src, p_key) on conflict (idempotency_key) do nothing;
  get diagnostics n = row_count;
  return case when n = 1 then v_amt else 0 end;
end $$;

-- 7. Anomaly flags for staff. These are prompts to look, never automatic penalties.
create or replace function public.admin_flags() returns table (user_id uuid, display_name text, reasons text[], answers_7d int, fast_pct int, first_try_pct int, week_xp bigint)
language plpgsql stable security definer set search_path = public as $$
declare med numeric;
begin
  if not public.is_staff() then raise exception 'forbidden'; end if;
  select coalesce(percentile_cont(0.5) within group (order by s.x), 0) into med from (select sum(e0.amount) x from xp_events e0 where e0.created_at >= public.week_start() group by e0.user_id) s;
  return query
  with a as (
    select l.user_id, count(*)::int n, count(*) filter (where l.ms < 2500)::int fast,
           count(*) filter (where l.is_first)::int f_n, count(*) filter (where l.is_first and l.correct)::int f_ok
      from answer_log l where l.created_at > now() - interval '7 days' group by l.user_id),
  x as (select e.user_id, sum(e.amount) w from xp_events e where e.created_at >= public.week_start() group by e.user_id),
  j as (select p.id, p.display_name, coalesce(a.n, 0) n, coalesce(a.fast, 0) fast, coalesce(a.f_n, 0) f_n, coalesce(a.f_ok, 0) f_ok, coalesce(x.w, 0) w
          from profiles p left join a on a.user_id = p.id left join x on x.user_id = p.id),
  r as (select j.*, array_remove(array[
      case when j.n >= 20 and j.fast * 100 >= j.n * 50 then 'Answering very fast (half or more of answers under 2.5 seconds)' end,
      case when j.f_n >= 60 and j.f_ok = j.f_n then 'Perfect first-try run over ' || j.f_n || ' answers' end,
      case when j.w >= 400 and j.w >= 3 * med then 'Week XP is ' || j.w || ', far above the cohort median of ' || round(med) end], null) reasons from j)
  select r.id, r.display_name, r.reasons, r.n, case when r.n > 0 then (r.fast * 100 / r.n) else 0 end, case when r.f_n > 0 then (r.f_ok * 100 / r.f_n) else 0 end, r.w
    from r where cardinality(r.reasons) > 0 order by cardinality(r.reasons) desc, r.w desc;
end $$;
grant execute on function public.admin_flags() to authenticated;
revoke execute on function public.admin_flags() from anon, public;

-- 8. Per-lesson quiz progress for the learning map rings.
create or replace function public.my_quiz_progress() returns table (lesson_id uuid, correct int, total int)
language sql stable security definer set search_path = public as $$
  select s.lesson_id,
    (select count(*)::int from unnest(s.qids) as u(qid) join question_answers a on a.question_id = u.qid
      where (s.answers ->> u.qid::text)::uuid = a.correct_option_id),
    cardinality(s.qids)
  from quiz_sessions s where s.user_id = auth.uid()
$$;
grant execute on function public.my_quiz_progress() to authenticated;
revoke execute on function public.my_quiz_progress() from anon, public;
