-- The free library sends counts and the two open ids only: no names of files, videos, channels, books or cards.
create or replace function public.free_library(p_code text) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare mid uuid; open_ids text[]; out_topics jsonb; decks jsonb; books int;
begin
  if auth.uid() is null then return null; end if;
  select id into mid from modules where code = p_code limit 1;
  if mid is null then return null; end if;
  open_ids := free_open_ids();
  with items as (select distinct on (x.kind, x.id) x.* from _module_media(mid) x order by x.kind, x.id, x.pos, x.o),
  g as (select topic, min(pos) p, min(o) q,
      count(*) filter (where kind = 'slides') s, count(*) filter (where kind = 'video') v,
      max(id) filter (where kind = 'slides' and id = any(open_ids)) slide, max(id) filter (where kind = 'video' and id = any(open_ids)) video
    from items group by topic)
  select coalesce(jsonb_agg(jsonb_build_object('name', topic, 'slides', s, 'videos', v, 'slide', slide, 'video', video) order by p, q), '[]'::jsonb) into out_topics from g;
  select coalesce(jsonb_agg(jsonb_build_object('name', l.title, 'lesson', case when l.id = any(free_lessons()) then l.id end) order by l.position), '[]'::jsonb) into decks
    from lessons l where l.module_id = mid and l.status = 'published' and exists (select 1 from flashcards f where f.lesson_id = l.id);
  select count(distinct title) into books from library_items where module_code = p_code and kind = 'textbook';
  return jsonb_build_object('topics', out_topics, 'decks', decks, 'books', books);
end $$;

do $do$ declare d text; begin
  d := pg_get_functiondef('public._plan_naira'::regproc);
  d := replace(d, '1599', '1600');
  execute d;
end $do$;
