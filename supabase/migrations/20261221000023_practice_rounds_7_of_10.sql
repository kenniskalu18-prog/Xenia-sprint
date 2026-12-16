-- Practice rounds: 10 questions, 10 seconds each (enforced in the client), 7 correct earns one heart.
-- A null option counts as a miss (time ran out).
alter table public.profiles add column if not exists practice_asked smallint not null default 0;
drop function if exists public.practice_progress();
create function public.practice_progress()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('correct', practice_correct, 'asked', practice_asked) from profiles where id = auth.uid();
$$;
create or replace function public.practice_answer(p_question uuid, p_option uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); ok uuid; ex text; valid boolean; good boolean := false; pc int; pa int; earned boolean := false; done boolean := false; hh jsonb;
begin
  if uid is null then return null; end if;
  select exists(select 1 from questions q join lessons l on l.id = q.lesson_id where q.id = p_question and q.status = 'published' and l.status = 'published')
    and (p_option is null or exists(select 1 from question_options o where o.id = p_option and o.question_id = p_question)) into valid;
  if not valid then return null; end if;
  if exists (select 1 from practice_log where user_id = uid and question_id = p_question and at > now() - interval '12 hours') then return null; end if;
  insert into practice_log(user_id, question_id) values (uid, p_question);
  select a.correct_option_id, a.explanation into ok, ex from question_answers a where a.question_id = p_question;
  if p_option is not null then good := (ok = p_option); end if;
  perform public.my_hearts();
  select practice_correct, practice_asked into pc, pa from profiles where id = uid for update;
  pa := pa + 1; if good then pc := pc + 1; end if;
  if pa >= 10 then
    done := true;
    if pc >= 7 then
      earned := true;
      update profiles set hearts = least(5, hearts + 1), hearts_at = case when hearts + 1 >= 5 then now() else hearts_at end where id = uid;
    end if;
    update profiles set practice_correct = 0, practice_asked = 0 where id = uid;
  else
    update profiles set practice_correct = pc, practice_asked = pa where id = uid;
  end if;
  hh := public.my_hearts();
  return jsonb_build_object('correct', good, 'correct_option_id', ok, 'explanation', coalesce(ex, ''),
    'progress', pc, 'asked', pa, 'done', done, 'earned', earned, 'hearts', hh->'hearts', 'next_in', hh->'next_in');
end $$;
revoke execute on function public.practice_answer(uuid, uuid) from public, anon;
revoke execute on function public.practice_progress() from public, anon;
grant execute on function public.practice_answer(uuid, uuid) to authenticated;
grant execute on function public.practice_progress() to authenticated;
