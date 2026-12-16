-- Timed quiz (15 s per question) and integrity events.
-- A question that runs out of time is recorded as a wrong answer using the nil uuid as the "chosen option".
create table if not exists public.quiz_violations (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null,
  reason text not null,
  created_at timestamptz not null default now()
);
create index if not exists quiz_violations_user_time on public.quiz_violations (user_id, created_at);
alter table public.quiz_violations enable row level security;  -- no policies: staff read through admin_flags only

create or replace function public.quiz_timeout(p_lesson uuid, p_question uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s record; ok uuid; ex text; v_first boolean; h jsonb; w int; nil uuid := '00000000-0000-0000-0000-000000000000';
begin
  perform public._learner_course(uid, p_lesson);
  select * into s from quiz_sessions where user_id = uid and lesson_id = p_lesson for update;
  if not found then raise exception 'start the quiz first'; end if;
  if not (p_question = any (s.qids)) then raise exception 'question is not in this quiz'; end if;
  select correct_option_id, explanation into ok, ex from question_answers where question_id = p_question;
  if s.answers ? p_question::text and (s.answers ->> p_question::text)::uuid = ok then
    return jsonb_build_object('correct', true, 'correct_option_id', ok, 'explanation', coalesce(ex, ''), 'state', public.quiz_state(p_lesson));
  end if;
  h := public.my_hearts();
  if (h ->> 'hearts')::int <= 0 then raise exception 'out of hearts'; end if;
  v_first := not (s.firsts ? p_question::text);
  w := coalesce((s.wrong ->> p_question::text)::int, 0) + 1;
  update quiz_sessions set answers = answers || jsonb_build_object(p_question::text, nil),
    firsts = case when v_first then firsts || jsonb_build_object(p_question::text, nil) else firsts end,
    wrong = wrong || jsonb_build_object(p_question::text, w), updated_at = now()
   where user_id = uid and lesson_id = p_lesson;
  insert into answer_log (user_id, lesson_id, question_id, correct, is_first, ms) values (uid, p_lesson, p_question, false, v_first, 15000);
  h := public.lose_heart();
  return jsonb_build_object('correct', false, 'timed_out', true, 'correct_option_id', ok, 'explanation', coalesce(ex, ''),
    'hearts', (h ->> 'hearts')::int, 'next_in', (h ->> 'next_in')::int, 'state', public.quiz_state(p_lesson));
end $$;

-- Screenshot / leaving the app / screen-share signals: lose a heart and discard the quiz in progress.
create or replace function public.quiz_violation(p_lesson uuid, p_reason text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); h jsonb;
begin
  if uid is null then raise exception 'sign in'; end if;
  perform public._learner_course(uid, p_lesson);
  if not exists (select 1 from quiz_sessions where user_id = uid and lesson_id = p_lesson) then
    return public.my_hearts();   -- nothing in progress (e.g. the event fired twice)
  end if;
  insert into quiz_violations (user_id, lesson_id, reason) values (uid, p_lesson, left(coalesce(p_reason, 'unknown'), 60));
  delete from quiz_sessions where user_id = uid and lesson_id = p_lesson;
  perform public.my_hearts();
  h := public.lose_heart();
  return h;
end $$;

grant execute on function public.quiz_timeout(uuid, uuid), public.quiz_violation(uuid, text) to authenticated;
revoke execute on function public.quiz_timeout(uuid, uuid), public.quiz_violation(uuid, text) from anon, public;
