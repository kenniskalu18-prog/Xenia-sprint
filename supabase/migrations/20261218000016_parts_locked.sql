-- Atlas: questions can be tagged with the structures they are about (parts), so tapping a part in the 3D atlas can quiz that part.
alter table public.questions add column if not exists parts text[] not null default '{}';
create index if not exists questions_parts_gin on public.questions using gin (parts);
-- complete_lesson now also refuses a lesson whose previous lesson is not finished (submit_quiz already did).
