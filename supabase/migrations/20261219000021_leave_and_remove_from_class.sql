-- Students can leave their class (back to personal study); admins can remove people from a class.
create or replace function public.leave_class() returns void language plpgsql security definer set search_path to 'public' as $f$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update public.profiles set cohort_id = null where id = auth.uid();
end $f$;
create or replace function public.remove_from_class(p_user uuid) returns void language plpgsql security definer set search_path to 'public' as $f$
begin
  if auth.uid() is null or not public.is_admin() then raise exception 'administrators only'; end if;
  update public.profiles set cohort_id = null where id = p_user;
end $f$;
revoke all on function public.leave_class() from public, anon;
revoke all on function public.remove_from_class(uuid) from public, anon;
grant execute on function public.leave_class() to authenticated;
grant execute on function public.remove_from_class(uuid) to authenticated;
