-- The atlas topic counts scanned every question on every visit. Keep them in a small table, refreshed each hour.
create table if not exists public.quiz_topic_counts_cache (topic_id uuid primary key, easy int, medium int, hard int, diagrams int, clinical int, total int);
alter table public.quiz_topic_counts_cache enable row level security;
revoke all on public.quiz_topic_counts_cache from anon, authenticated;

create or replace function public._refresh_topic_counts() returns void language sql security definer set search_path = public set work_mem = '32MB' as $$
  insert into quiz_topic_counts_cache
  select t.id,
    count(q.id) filter (where q.difficulty = 1)::int, count(q.id) filter (where q.difficulty = 2)::int, count(q.id) filter (where q.difficulty >= 3)::int,
    count(q.id) filter (where q.image is not null)::int, count(q.id) filter (where q.kind = 'clinical')::int, count(q.id)::int
  from quiz_topics t left join questions q on q.lesson_id = any(t.lesson_ids) and q.status = 'published' and q.model3d is null
  group by t.id
  on conflict (topic_id) do update set easy = excluded.easy, medium = excluded.medium, hard = excluded.hard, diagrams = excluded.diagrams, clinical = excluded.clinical, total = excluded.total;
$$;
revoke all on function public._refresh_topic_counts() from public, anon, authenticated;
select public._refresh_topic_counts();
select cron.schedule('topic-counts', '17 * * * *', 'select public._refresh_topic_counts()');

create or replace function public.quiz_topic_counts()
returns table(topic_id uuid, easy integer, medium integer, hard integer, diagrams integer, clinical integer, total integer)
language sql stable security definer set search_path = public as $$
  select c.topic_id, c.easy, c.medium, c.hard, c.diagrams, c.clinical, c.total from quiz_topic_counts_cache c join quiz_topics t on t.id = c.topic_id
$$;
revoke all on function public.quiz_topic_counts() from public, anon;
grant execute on function public.quiz_topic_counts() to authenticated;
