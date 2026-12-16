alter table public.questions add column if not exists image text check (image is null or image ~ '^[a-z0-9-]{1,80}$');
comment on column public.questions.image is 'Optional figure name served from /media/<name> (private-assets/lessons/<name>.webp)';
