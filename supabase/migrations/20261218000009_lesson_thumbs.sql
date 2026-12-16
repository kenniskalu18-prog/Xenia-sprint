-- Map-node pictures: bare /media/<name> per lesson (falls back to module cover in the app).
alter table public.lessons add column if not exists thumb text;

update public.lessons l
set thumb = (regexp_match(l.body, '/media/([a-z0-9-]{1,80})'))[1]
where l.thumb is null and l.body ~ '/media/[a-z0-9-]{1,80}';
