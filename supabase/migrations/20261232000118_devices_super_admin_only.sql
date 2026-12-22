-- Only the super admin can see devices; only the super admin is exempt from the one-device rule.
create or replace function public.admin_user_devices(p_user uuid) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
begin
  if not exists (select 1 from user_roles where user_id = auth.uid() and role = 'super_admin') then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'count', (select count(*) from user_devices where user_id = p_user),
    'swaps', greatest(0, (select count(*) from user_devices where user_id = p_user) - 1),
    'active', (select device_id from device_active where user_id = p_user),
    'devices', coalesce((select jsonb_agg(jsonb_build_object('id', d.device_id, 'label', d.label, 'first', d.first_seen, 'last', d.last_seen, 'active', d.device_id = a.device_id) order by d.last_seen desc)
      from user_devices d left join device_active a on a.user_id = d.user_id where d.user_id = p_user), '[]'::jsonb));
end $f$;
create or replace function public.device_check(p_device text) returns boolean language plpgsql security definer set search_path to 'public' as $f$
declare uid uuid := auth.uid(); cur text;
begin
  if uid is null then return true; end if;
  if exists (select 1 from user_roles where user_id = uid and role = 'super_admin') then update user_devices set last_seen = now() where user_id = uid and device_id = p_device; return true; end if;
  select device_id into cur from device_active where user_id = uid;
  if cur is null then perform public.device_claim(p_device, ''); return true; end if;
  if cur = p_device then update user_devices set last_seen = now() where user_id = uid and device_id = p_device; return true; end if;
  return false;
end $f$;
