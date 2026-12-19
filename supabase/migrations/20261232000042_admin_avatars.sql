create or replace function public.admin_avatars()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_staff() then raise exception 'forbidden'; end if;
  return coalesce((select jsonb_object_agg(id::text, jsonb_build_object('avatar', avatar, 'name', display_name)) from profiles),'{}'::jsonb);
end $$;
grant execute on function public.admin_avatars() to authenticated;
