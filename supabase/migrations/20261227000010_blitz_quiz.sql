-- Blitz: module-wide practice quiz. Pick lessons, level, type, count and order.
create or replace function public.blitz_counts(p_module text)
returns table(lesson_id uuid, easy int, medium int, hard int, diagrams int, clinical int, total int)
language sql stable set search_path = public as $$
  select q.lesson_id,
    count(*) filter (where q.difficulty = 1)::int, count(*) filter (where q.difficulty = 2)::int, count(*) filter (where q.difficulty >= 3)::int,
    count(*) filter (where q.image is not null)::int, count(*) filter (where q.kind = 'clinical')::int, count(*)::int
  from questions q join lessons l on l.id = q.lesson_id join modules m on m.id = l.module_id
  where m.code = p_module and q.status = 'published' and q.model3d is null
  group by q.lesson_id
$$;

create or replace function public.blitz_quiz(p_lessons uuid[], p_level text default 'mixed', p_type text default 'all', p_n int default 20, p_order text default 'random')
returns jsonb language sql stable set search_path = public as $$
  with pool as (
    select distinct on (q.stem) q.id, q.stem, q.image, q.kind, q.lesson_id, l.position lpos
    from questions q join lessons l on l.id = q.lesson_id
    where q.status = 'published' and q.model3d is null and q.lesson_id = any(p_lessons)
      and (p_level = 'mixed' or (p_level = 'easy' and q.difficulty = 1) or (p_level = 'medium' and q.difficulty = 2) or (p_level = 'hard' and q.difficulty >= 3))
      and (p_type = 'all' or (p_type = 'diagrams' and q.image is not null) or (p_type = 'clinical' and q.kind = 'clinical'))
    order by q.stem, random()
  ), ranked as (select pool.*, row_number() over (partition by lesson_id order by random()) rn from pool),
  pick as (
    select * from ranked
    order by case when p_order = 'map' then rn end, case when p_order = 'map' then lpos end, random()
    limit greatest(1, least(coalesce(p_n, 20), 100))
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'stem', s.stem, 'image', s.image, 'kind', s.kind,
    'options', (select jsonb_agg(jsonb_build_object('id', o.id, 'text', o.text) order by o.position) from question_options o where o.question_id = s.id))
    order by case when p_order = 'map' then s.lpos end, s.rn, random()), '[]'::jsonb)
  from pick s
$$;
grant execute on function public.blitz_counts(text), public.blitz_quiz(uuid[], text, text, int, text) to authenticated;
