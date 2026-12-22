alter table public.profiles add column if not exists group_add_approval boolean not null default false;
create or replace function public.set_group_add_approval(p_on boolean) returns boolean language plpgsql security definer set search_path to 'public' as $f$
begin
  if auth.uid() is null then return false; end if;
  update profiles set group_add_approval = coalesce(p_on, false) where id = auth.uid();
  return true;
end $f$;
revoke all on function public.set_group_add_approval(boolean) from public, anon;
grant execute on function public.set_group_add_approval(boolean) to authenticated;
