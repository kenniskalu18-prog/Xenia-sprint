create policy sections_admin_add on public.lesson_sections for insert to authenticated with check ((select public.is_admin()));
create policy flashcards_admin_add on public.flashcards for insert to authenticated with check ((select public.is_admin()));
-- Offline copies and lobby topics only ever list lessons from the caller's own level.
do $$
declare d text;
begin
  d := pg_get_functiondef('public.offline_manifest()'::regprocedure);
  execute replace(d, 'from lessons where status=''published''', 'from lessons where status=''published'' and module_id in (select m.id from modules m join courses c on c.id = m.course_id where c.track = public.my_track())');
  d := pg_get_functiondef('public.lobby_topics(text,uuid[],text,integer)'::regprocedure);
  execute replace(d, 'and x.status = ''published'';', 'and x.status = ''published'' and x.module_id in (select m.id from modules m join courses c on c.id = m.course_id where c.track = public.my_track());');
end $$;
