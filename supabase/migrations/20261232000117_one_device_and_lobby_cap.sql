-- One device per account: the newest sign-in wins. Admins can see the devices.
create table if not exists public.user_devices (
  user_id uuid not null references auth.users(id) on delete cascade,
  device_id text not null,
  label text not null default '',
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  primary key (user_id, device_id)
);
create table if not exists public.device_active (
  user_id uuid primary key references auth.users(id) on delete cascade,
  device_id text not null,
  since timestamptz not null default now()
);
alter table public.user_devices enable row level security;
alter table public.device_active enable row level security;

create or replace function public.device_claim(p_device text, p_label text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare uid uuid := auth.uid();
begin
  if uid is null or p_device is null or char_length(p_device) not between 8 and 80 then return jsonb_build_object('ok', false); end if;
  insert into user_devices(user_id, device_id, label) values (uid, p_device, left(coalesce(p_label, ''), 120))
    on conflict (user_id, device_id) do update set last_seen = now(), label = excluded.label;
  insert into device_active(user_id, device_id) values (uid, p_device)
    on conflict (user_id) do update set device_id = excluded.device_id, since = now() where device_active.device_id <> excluded.device_id;
  return jsonb_build_object('ok', true);
end $f$;

create or replace function public.device_check(p_device text) returns boolean language plpgsql security definer set search_path to 'public' as $f$
declare uid uuid := auth.uid(); cur text;
begin
  if uid is null then return true; end if;
  if public.is_admin() then update user_devices set last_seen = now() where user_id = uid and device_id = p_device; return true; end if;
  select device_id into cur from device_active where user_id = uid;
  if cur is null then perform public.device_claim(p_device, ''); return true; end if;
  if cur = p_device then update user_devices set last_seen = now() where user_id = uid and device_id = p_device; return true; end if;
  return false;
end $f$;

create or replace function public.admin_user_devices(p_user uuid) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
begin
  if not public.is_admin() then raise exception 'Administrators only'; end if;
  return jsonb_build_object(
    'count', (select count(*) from user_devices where user_id = p_user),
    'swaps', (select count(*) from user_devices where user_id = p_user) - 1,
    'active', (select device_id from device_active where user_id = p_user),
    'devices', coalesce((select jsonb_agg(jsonb_build_object('id', d.device_id, 'label', d.label, 'first', d.first_seen, 'last', d.last_seen, 'active', d.device_id = a.device_id) order by d.last_seen desc)
      from user_devices d left join device_active a on a.user_id = d.user_id where d.user_id = p_user), '[]'::jsonb));
end $f$;

revoke all on function public.device_claim(text, text), public.device_check(text), public.admin_user_devices(uuid) from public, anon;
grant execute on function public.device_claim(text, text), public.device_check(text), public.admin_user_devices(uuid) to authenticated;

-- At most 5 lobbies each (solo practice does not count).
do $$
declare src text; fixed text;
begin
  src := pg_get_functiondef('public.lobby_create(text,text,integer,text,uuid[])'::regprocedure);
  if position('''max''' in src) > 0 then return; end if;
  fixed := replace(src, 'if (select count(*) from lobbies where host = uid and created_at > now()', 'if f <> ''solo'' and (select count(*) from lobbies where host = uid and format <> ''solo'') >= 5 then return jsonb_build_object(''ok'', false, ''why'', ''max''); end if;' || chr(10) || '  if (select count(*) from lobbies where host = uid and created_at > now()');
  if fixed = src then raise exception 'no change'; end if;
  execute fixed;
end $$;

create or replace function public.my_lobbies() returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select coalesce(jsonb_agg(jsonb_build_object('code', l.code, 'name', l.name, 'game', l.game, 'status', l.status, 'format', l.format, 'players', (select count(*) from lobby_players p where p.lobby_id = l.id), 'at', l.created_at) order by l.created_at desc), '[]'::jsonb)
  from (select * from lobbies where host = auth.uid() and format <> 'solo' order by created_at desc limit 5) l;
$f$;
