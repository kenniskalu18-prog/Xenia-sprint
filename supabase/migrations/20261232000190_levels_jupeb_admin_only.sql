-- Levels: every course belongs to a track; students only ever see their own, and closed tracks are admin only.
create table public.tracks (id text primary key, title text not null, position int not null default 0, open boolean not null default false);
alter table public.tracks enable row level security;
insert into public.tracks values ('mbbs','200 Level medicine',1,true),('jupeb','JUPEB / A-Level',2,false);
create policy tracks_read on public.tracks for select to authenticated using (open or public.is_admin());
alter table public.courses add column track text not null default 'mbbs' references public.tracks(id);
alter table public.profiles add column track text not null default 'mbbs' references public.tracks(id);
create function public.my_track() returns text language sql stable security definer set search_path = public as
$$ select coalesce((select p.track from profiles p join tracks t on t.id=p.track where p.id=auth.uid() and (t.open or public.is_admin())), 'mbbs') $$;
create function public.set_track(p_track text) returns text language plpgsql security definer set search_path = public as
$$ begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if not exists (select 1 from tracks where id=p_track and (open or public.is_admin())) then raise exception 'not available yet'; end if;
  update profiles set track=p_track where id=auth.uid();
  return p_track;
end $$;
revoke execute on function public.set_track(text) from public, anon;
grant execute on function public.set_track(text) to authenticated;
create policy courses_track on public.courses as restrictive for select to authenticated using (track = (select public.my_track()));
create policy modules_track on public.modules as restrictive for select to authenticated using (exists (select 1 from public.courses c where c.id = course_id));
create policy lessons_track on public.lessons as restrictive for select to authenticated using (exists (select 1 from public.modules m where m.id = module_id));
create policy questions_track on public.questions as restrictive for select to authenticated using (exists (select 1 from public.lessons l where l.id = lesson_id));
create policy sections_track on public.lesson_sections as restrictive for select to authenticated using (exists (select 1 from public.lessons l where l.id = lesson_id));
create policy flashcards_track on public.flashcards as restrictive for select to authenticated using (exists (select 1 from public.lessons l where l.id = lesson_id));
