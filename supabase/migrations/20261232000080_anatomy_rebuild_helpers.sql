-- Helpers for rebuilding a lesson's sections: _reset_sections clears the old (thin) sections and their text-only cards,
-- keeping any card that has a picture; _new_lesson adds a lesson row between existing positions.
create or replace function _reset_sections(p_mod text, p_pos int) returns int language plpgsql security definer set search_path = public as $$
declare lid uuid; n int;
begin
  perform _admin_claim();
  select l.id into lid from lessons l join modules m on m.id = l.module_id where m.code = p_mod and l.position = p_pos;
  if lid is null then return -1; end if;
  delete from flashcards where lesson_id = lid and section_id is not null and image is null and image_back is null;
  delete from lesson_sections where lesson_id = lid;
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function _new_lesson(p_mod text, p_pos int, p_title text, p_obj text[]) returns uuid language plpgsql security definer set search_path = public as $$
declare mid uuid; nid uuid;
begin
  perform _admin_claim();
  select id into mid from modules where code = p_mod;
  select id into nid from lessons where module_id = mid and position = p_pos;
  if nid is not null then return nid; end if;
  insert into lessons(module_id, title, objectives, body, position, status)
  values (mid, p_title, p_obj, 'This lesson is written section by section below. All notes are AI-written and not lecturer-verified.', p_pos, 'published') returning id into nid;
  return nid;
end $$;
