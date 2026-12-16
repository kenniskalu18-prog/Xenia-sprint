-- Per-question time limit (seconds). 15 is the minimum, for easy recall questions; harder and clinical questions get more.
alter table public.questions add column if not exists time_limit int not null default 15 check (time_limit between 15 and 60);

-- Deck size: 50 questions per lesson quiz, 100 for a Final Boss.
create or replace function public.quiz_start(p_lesson uuid, p_fresh boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); deck uuid[]; n int;
begin
  perform public._learner_course(uid, p_lesson);
  if p_fresh then delete from quiz_sessions where user_id = uid and lesson_id = p_lesson; end if;
  if not exists (select 1 from quiz_sessions where user_id = uid and lesson_id = p_lesson) then
    n := case when exists (select 1 from lessons where id = p_lesson and title like 'Final Boss%') then 100 else 50 end;
    select array_agg(x.id order by random()) into deck from (
      select q.id from questions q where q.lesson_id = p_lesson and q.status = 'published'
      order by exists (select 1 from quiz_responses r join quiz_attempts t on t.id = r.attempt_id where t.user_id = uid and r.question_id = q.id), random()
      limit n) x;
    if deck is null then raise exception 'no quiz for this lesson'; end if;
    insert into quiz_sessions (user_id, lesson_id, qids) values (uid, p_lesson, deck);
  end if;
  return public.quiz_state(p_lesson);
end $$;
