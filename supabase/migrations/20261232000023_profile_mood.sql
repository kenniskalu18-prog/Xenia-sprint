-- profiles.status already means account status (active/suspended, admin-managed). The picker writes its own column.
alter table public.profiles add column if not exists mood text check (mood is null or char_length(mood) <= 24);
create or replace function public.set_status(p_status text) returns text language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); v text := nullif(left(coalesce(p_status, ''), 24), '');
begin
  if uid is null then raise exception 'sign in'; end if;
  update profiles set mood = v where id = uid;
  return v;
end $$;
grant execute on function public.set_status(text) to authenticated;
-- league_board and feed_likers now read p.mood (see the applied migration profile_mood_separate_from_account_status).
