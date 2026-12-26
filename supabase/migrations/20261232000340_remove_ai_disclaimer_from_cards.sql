-- The owner asked for the "AI-written, not verified" line to be taken off the cards students see.
update public.lesson_sections ls set slides = (
  select jsonb_agg(case when e ? 'note' then jsonb_set(e, '{note}', to_jsonb(btrim(
      replace(replace(replace(e->>'note',
        ' AI-written, not verified by the lecturer.', ''),
        ' Not verified by the lecturer.', ''),
        'AI-written slide notes', 'Slide notes')))) else e end order by o)
  from jsonb_array_elements(ls.slides) with ordinality as t(e, o))
where ls.slides::text ~* 'not verified|AI-written';

update public.lessons set body = btrim(replace(replace(body,
  ' All notes are AI-written and not lecturer-verified.', ''),
  ' AI-written practice material, not checked by a lecturer.', ''))
where body ~ 'AI-written';
