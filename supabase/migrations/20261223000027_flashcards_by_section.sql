-- Each flashcard can belong to one section of its lesson. Cards with no section are the lesson's final deck material.
alter table public.flashcards add column if not exists section_id uuid references public.lesson_sections(id) on delete set null;
create index if not exists flashcards_section_idx on public.flashcards(section_id);

-- Give the existing cards a home: the section whose text matches the card best; unmatched cards are spread by position.
with s as (
  select id, lesson_id, row_number() over (partition by lesson_id order by position) rn, count(*) over (partition by lesson_id) n,
         to_tsvector('english', coalesce(title,'')||' '||coalesce(body,'')||' '||coalesce(summary,'')) doc
  from public.lesson_sections where status = 'published'
), f as (
  select c.id, c.lesson_id, row_number() over (partition by c.lesson_id order by c.position) fr, count(*) over (partition by c.lesson_id) fn,
         to_tsquery('english', nullif(array_to_string(array(select distinct w from regexp_split_to_table(lower(regexp_replace(c.front||' '||c.back, '[^a-zA-Z ]', ' ', 'g')), '\s+') w where length(w) > 3 limit 25), ' | '), '')) q
  from public.flashcards c where c.section_id is null
), pick as (
  select f.id,
    coalesce(
      (select s.id from s where s.lesson_id = f.lesson_id and f.q is not null and s.doc @@ f.q order by ts_rank(s.doc, f.q) desc limit 1),
      (select s.id from s where s.lesson_id = f.lesson_id and s.rn = least(s.n, 1 + floor((f.fr - 1)::numeric * s.n / f.fn)::int) limit 1)
    ) sid
  from f
)
update public.flashcards c set section_id = p.sid from pick p where p.id = c.id and p.sid is not null;
