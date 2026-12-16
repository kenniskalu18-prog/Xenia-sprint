-- 3D anatomy (Z-Anatomy on Sketchfab, CC BY-SA 4.0): models shown in section notes, and 3D "which structure is highlighted" questions.
alter table public.lesson_sections add column if not exists models jsonb not null default '[]';
alter table public.questions add column if not exists model3d jsonb;
-- 3D questions need the viewer, so they are kept out of the heart-practice pool (see practice_questions: model3d is null).
