-- Sectioned notes: each lesson can have sections (accordion) with source labels, textbook reference, YouTube videos,
-- a summary and self-check items. Sections follow the same draft -> published workflow (publish_module publishes them).
create table if not exists public.lesson_sections (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  position int not null default 0,
  title text not null,
  body text not null default '',
  source text not null default 'slides' check (source in ('slides','textbook','both')),
  textbook_ref text not null default '',
  videos jsonb not null default '[]',
  summary text not null default '',
  checks jsonb not null default '[]',
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now(),
  unique (lesson_id, position)
);
alter table public.lesson_sections enable row level security;
create policy sections_read on public.lesson_sections for select to authenticated
  using ((status = 'published' and exists (select 1 from public.lessons l where l.id = lesson_id)) or public.is_staff());

create table if not exists public.section_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  section_id uuid not null references public.lesson_sections(id) on delete cascade,
  done_at timestamptz not null default now(),
  primary key (user_id, section_id)
);
alter table public.section_progress enable row level security;
create policy secprog_own on public.section_progress for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

alter table public.questions add column if not exists section_id uuid references public.lesson_sections(id) on delete set null;
alter table public.questions add column if not exists kind text not null default 'standard' check (kind in ('standard','clinical'));
create index if not exists questions_section on public.questions(section_id);

create or replace function public.publish_module(p_module uuid) returns jsonb
language plpgsql security definer set search_path to 'public' as $function$
declare v_course uuid; nl int; nq int;
begin
  if not public.is_admin() then raise exception 'administrators only'; end if;
  select course_id into v_course from modules where id = p_module;
  if v_course is null then raise exception 'module not found'; end if;
  update courses set status = 'published' where id = v_course and status <> 'published';
  update modules set status = 'published' where id = p_module and status <> 'published';
  update lessons set status = 'published' where module_id = p_module and status in ('draft','in_review','approved');
  update lesson_sections set status = 'published' where status in ('draft','in_review','approved') and lesson_id in (select id from lessons where module_id = p_module);
  update questions set status = 'published' where status in ('draft','in_review','approved') and lesson_id in (select id from lessons where module_id = p_module);
  update lessons l set prerequisite_lesson_id = p.prev
    from (select id, lag(id) over (order by position, created_at) prev from lessons where module_id = p_module and status = 'published') p
   where l.id = p.id and l.prerequisite_lesson_id is distinct from p.prev;
  select count(*) into nl from lessons where module_id = p_module and status = 'published';
  select count(*) into nq from questions where status = 'published' and lesson_id in (select id from lessons where module_id = p_module);
  return jsonb_build_object('lessons', nl, 'questions', nq);
end $function$;
