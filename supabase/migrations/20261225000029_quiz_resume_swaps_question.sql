-- When a learner comes back to a saved quiz, the question they were last looking at is replaced by a different
-- question from the lesson's pool. Answered questions and all other progress stay exactly as they were.
create or replace function public.quiz_start(p_lesson uuid, p_fresh boolean default false)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); deck uuid[]; n int; s record; cur uuid; repl uuid;
begin
  perform public._learner_course(uid, p_lesson);
  if p_fresh then delete from quiz_sessions where user_id = uid and lesson_id = p_lesson; end if;
  if not exists (select 1 from quiz_sessions where user_id = uid and lesson_id = p_lesson) then
    n := case when exists (select 1 from lessons where id = p_lesson and title like 'Final Boss%') then 100 when exists (select 1 from lessons where id = p_lesson and title like 'Clinical Level%') then 75 else 50 end;
    select array_agg(x.id order by random()) into deck from (
      select q.id from questions q where q.lesson_id = p_lesson and q.status = 'published'
      order by exists (select 1 from quiz_responses r join quiz_attempts t on t.id = r.attempt_id where t.user_id = uid and r.question_id = q.id), random()
      limit n) x;
    if deck is null then raise exception 'no quiz for this lesson'; end if;
    insert into quiz_sessions (user_id, lesson_id, qids) values (uid, p_lesson, deck);
  else
    select * into s from quiz_sessions where user_id = uid and lesson_id = p_lesson;
    select q into cur from unnest(s.qids) with ordinality as t(q, i) where not (s.answers ? q::text) order by i limit 1;
    if cur is not null then
      select q.id into repl from questions q
        where q.lesson_id = p_lesson and q.status = 'published' and q.id <> all (s.qids)
        order by exists (select 1 from quiz_responses r join quiz_attempts t on t.id = r.attempt_id where t.user_id = uid and r.question_id = q.id), random()
        limit 1;
      if repl is not null then
        update quiz_sessions set qids = array_replace(qids, cur, repl), updated_at = now()
          where user_id = uid and lesson_id = p_lesson;
      end if;
    end if;
  end if;
  return public.quiz_state(p_lesson);
end $function$;
