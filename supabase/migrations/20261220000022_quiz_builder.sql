-- Atlas quiz builder: topics group lessons; counts and quiz draws are read-only RPCs (RLS applies, students only see published questions).
create table if not exists public.quiz_topics (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  region text not null,
  name text not null,
  position int not null default 0,
  lesson_ids uuid[] not null default '{}'
);
alter table public.quiz_topics enable row level security;
drop policy if exists quiz_topics_read on public.quiz_topics;
create policy quiz_topics_read on public.quiz_topics for select to authenticated using (true);

create or replace function public.quiz_topic_counts()
returns table(topic_id uuid, easy int, medium int, hard int, diagrams int, clinical int, total int)
language sql stable security invoker set search_path = public as $$
  select t.id,
    count(q.id) filter (where q.difficulty = 1)::int,
    count(q.id) filter (where q.difficulty = 2)::int,
    count(q.id) filter (where q.difficulty >= 3)::int,
    count(q.id) filter (where q.image is not null)::int,
    count(q.id) filter (where q.kind = 'clinical')::int,
    count(q.id)::int
  from quiz_topics t
  left join questions q on q.lesson_id = any(t.lesson_ids) and q.status = 'published' and q.model3d is null
  group by t.id
$$;

create or replace function public.topic_quiz(p_topics uuid[], p_level text default 'mixed', p_type text default 'all', p_n int default 20)
returns jsonb
language sql stable security invoker set search_path = public as $$
  select coalesce(jsonb_agg(x.j), '[]'::jsonb) from (
    select jsonb_build_object('id', q.id, 'stem', q.stem, 'image', q.image, 'kind', q.kind,
      'options', (select jsonb_agg(jsonb_build_object('id', o.id, 'text', o.text) order by o.position) from question_options o where o.question_id = q.id)) j
    from questions q
    where q.status = 'published' and q.model3d is null
      and q.lesson_id in (select unnest(lesson_ids) from quiz_topics where id = any(p_topics))
      and (p_level = 'mixed' or (p_level = 'easy' and q.difficulty = 1) or (p_level = 'medium' and q.difficulty = 2) or (p_level = 'hard' and q.difficulty >= 3))
      and (p_type = 'all' or (p_type = 'diagrams' and q.image is not null) or (p_type = 'clinical' and q.kind = 'clinical'))
    order by random()
    limit greatest(1, least(coalesce(p_n, 20), 100))
  ) x
$$;

insert into public.quiz_topics (module_id, region, name, position, lesson_ids)
select m.id, v.region, v.name, v.pos, (select array_agg(l.id) from lessons l where l.module_id = m.id and l.position = any(v.lp))
from modules m, (values
 ('Introductory anatomy','Anatomical position and planes',1,array[1,2]),
 ('Introductory anatomy','Skin, fascia and bone',2,array[3]),
 ('Introductory anatomy','Joints and muscles',3,array[4]),
 ('Introductory anatomy','Nerves, vessels and lymphatics',4,array[5]),
 ('Upper limb','Overview of the upper limb',10,array[6]),
 ('Upper limb','Clavicle',11,array[7]),
 ('Upper limb','Scapula',12,array[8]),
 ('Upper limb','Humerus',13,array[9]),
 ('Upper limb','Forearm and hand bones',14,array[10]),
 ('Upper limb','Pectoral region and shoulder muscles',15,array[11]),
 ('Upper limb','Shoulder joints',16,array[12]),
 ('Upper limb','Axilla',17,array[13,14]),
 ('Upper limb','Brachial plexus',18,array[15]),
 ('Upper limb','Scapular anastomosis',19,array[16]),
 ('Upper limb','Arm muscles and brachial artery',20,array[17]),
 ('Upper limb','Elbow and radioulnar joints',21,array[18]),
 ('Upper limb','Cubital fossa',22,array[19]),
 ('Upper limb','Forearm muscles',23,array[20,21]),
 ('Upper limb','Wrist and carpal tunnel',24,array[22]),
 ('Upper limb','Intrinsic hand muscles',25,array[23]),
 ('Upper limb','Nerve injuries',26,array[24]),
 ('Upper limb','Vessels and lymphatics',27,array[25]),
 ('Upper limb','Dermatomes and cutaneous nerves',28,array[26])
) as v(region,name,pos,lp)
where m.code = 'ANA 201a' and not exists (select 1 from quiz_topics t where t.module_id = m.id);
