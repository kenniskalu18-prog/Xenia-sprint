-- Practice to earn hearts: answer 5 questions correctly (no hearts lost) to win one heart back.
-- A question can be attempted once per 12 hours, so the answer cannot be brute-forced.
alter table public.profiles add column if not exists practice_correct smallint not null default 0;

create table if not exists public.practice_log (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  at timestamptz not null default now()
);
create index if not exists practice_log_user_at on public.practice_log (user_id, at desc);
alter table public.practice_log enable row level security;
-- no policies: only the functions below (security definer) touch it

create or replace function public.practice_questions(p_n int default 10) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r jsonb;
begin
  if uid is null then return null; end if;
  select coalesce(jsonb_agg(x), '[]'::jsonb) into r from (
    select jsonb_build_object('id', q.id, 'stem', q.stem, 'image', q.image,
      'options', (select jsonb_agg(jsonb_build_object('id', o.id, 'text', o.text) order by o.position) from question_options o where o.question_id = q.id)) as x
    from questions q join lessons l on l.id = q.lesson_id
    where q.status = 'published' and l.status = 'published'
      and not exists (select 1 from practice_log p where p.user_id = uid and p.question_id = q.id and p.at > now() - interval '12 hours')
    order by random() limit least(greatest(p_n, 1), 15)) s;
  return r;
end $$;

create or replace function public.practice_answer(p_question uuid, p_option uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); ok uuid; ex text; valid boolean; good boolean; pc int; earned boolean := false; hh jsonb;
begin
  if uid is null then return null; end if;
  select exists(select 1 from questions q join lessons l on l.id = q.lesson_id where q.id = p_question and q.status = 'published' and l.status = 'published')
    and exists(select 1 from question_options o where o.id = p_option and o.question_id = p_question) into valid;
  if not valid then return null; end if;
  if exists (select 1 from practice_log where user_id = uid and question_id = p_question and at > now() - interval '12 hours') then return null; end if;
  insert into practice_log(user_id, question_id) values (uid, p_question);
  select a.correct_option_id, a.explanation into ok, ex from question_answers a where a.question_id = p_question;
  good := (ok = p_option);
  perform public.my_hearts();
  select practice_correct into pc from profiles where id = uid for update;
  if good then
    pc := pc + 1;
    if pc >= 5 then
      update profiles set practice_correct = 0, hearts = least(5, hearts + 1),
        hearts_at = case when hearts + 1 >= 5 then now() else hearts_at end where id = uid;
      pc := 0; earned := true;
    else
      update profiles set practice_correct = pc where id = uid;
    end if;
  end if;
  hh := public.my_hearts();
  return jsonb_build_object('correct', good, 'correct_option_id', ok, 'explanation', coalesce(ex, ''),
    'progress', pc, 'earned', earned, 'hearts', hh->'hearts', 'next_in', hh->'next_in');
end $$;

create or replace function public.practice_progress() returns int
language sql security definer set search_path = public stable as $$
  select practice_correct::int from profiles where id = auth.uid();
$$;

revoke all on function public.practice_questions(int), public.practice_answer(uuid, uuid), public.practice_progress() from public, anon;
grant execute on function public.practice_questions(int), public.practice_answer(uuid, uuid), public.practice_progress() to authenticated;
