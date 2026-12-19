-- Leaving a quiz costs progress. quiz_setback moves the learner back n correct answers and swaps those questions for
-- unseen, harder ones (the questions already done are never served again in this run). quiz_harder swaps the question on
-- screen for the hardest unseen one in the lesson pool.
create or replace function public._harder_pick(p_lesson uuid, p_taken uuid[])
returns uuid language sql stable security definer set search_path = public as $$
  select q.id from questions q where q.lesson_id = p_lesson and q.status = 'published' and q.id <> all (p_taken)
  order by coalesce(q.difficulty, 2) desc, random() limit 1
$$;
revoke execute on function public._harder_pick(uuid, uuid[]) from public, anon, authenticated;

create or replace function public.quiz_setback(p_lesson uuid, p_n int default 10, p_reason text default 'left')
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s record; i int; q uuid; ok uuid; moved int := 0; total int; before int; repl uuid; swapped int := 0; qs uuid[]; ans jsonb;
begin
  if uid is null then raise exception 'sign in'; end if;
  perform public._learner_course(uid, p_lesson);
  select * into s from quiz_sessions where user_id = uid and lesson_id = p_lesson for update;
  if not found then return null; end if;
  qs := s.qids; ans := s.answers; total := cardinality(qs);
  select count(*) into before from unnest(s.qids) u(qid) join question_answers a on a.question_id = u.qid where (s.answers ->> u.qid::text)::uuid = a.correct_option_id;
  for i in reverse total..1 loop
    exit when moved >= greatest(least(coalesce(p_n, 10), 50), 0);
    q := qs[i];
    if ans ? q::text then
      select correct_option_id into ok from question_answers where question_id = q;
      if (ans ->> q::text)::uuid = ok then
        ans := ans - q::text; moved := moved + 1;
        repl := public._harder_pick(p_lesson, qs);
        if repl is not null then qs[i] := repl; swapped := swapped + 1; end if;
      end if;
    end if;
  end loop;
  if moved = 0 then return public.quiz_state(p_lesson); end if;
  insert into quiz_violations (user_id, lesson_id, reason) values (uid, p_lesson, left(coalesce(p_reason, 'left'), 60));
  update quiz_sessions set qids = qs, answers = ans, updated_at = now(),
    setback = jsonb_build_object('moved', moved, 'harder', swapped, 'from_pct', case when total > 0 then round(before * 100.0 / total) else 0 end,
      'to_pct', case when total > 0 then round((before - moved) * 100.0 / total) else 0 end, 'at', now())
   where user_id = uid and lesson_id = p_lesson;
  return public.quiz_state(p_lesson);
end $$;

create or replace function public.quiz_harder(p_lesson uuid, p_question uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s record; repl uuid;
begin
  if uid is null then raise exception 'sign in'; end if;
  perform public._learner_course(uid, p_lesson);
  select * into s from quiz_sessions where user_id = uid and lesson_id = p_lesson for update;
  if not found then return null; end if;
  if not (p_question = any (s.qids)) then return public.quiz_state(p_lesson); end if;
  repl := public._harder_pick(p_lesson, s.qids);
  if repl is not null then
    update quiz_sessions set qids = array_replace(qids, p_question, repl), answers = answers - p_question::text, updated_at = now()
     where user_id = uid and lesson_id = p_lesson;
  end if;
  return public.quiz_state(p_lesson);
end $$;
grant execute on function public.quiz_setback(uuid, int, text), public.quiz_harder(uuid, uuid) to authenticated;
revoke execute on function public.quiz_setback(uuid, int, text), public.quiz_harder(uuid, uuid) from anon, public;
