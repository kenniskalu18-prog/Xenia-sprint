-- The host can remove a player from a lobby that has not started. The player cannot rejoin it.
create table if not exists public.lobby_kicks (lobby_id uuid not null references public.lobbies(id) on delete cascade, user_id uuid not null, created_at timestamptz not null default now(), primary key (lobby_id, user_id));
alter table public.lobby_kicks enable row level security;

create or replace function public.lobby_kick(p_code text, p_user uuid) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare l lobbies;
begin
  select * into l from lobbies where code = upper(trim(p_code)) and host = auth.uid();
  if not found then return jsonb_build_object('ok', false, 'why', 'notyours'); end if;
  if p_user = l.host then return jsonb_build_object('ok', false, 'why', 'self'); end if;
  if l.status not in ('waiting', 'done') then return jsonb_build_object('ok', false, 'why', 'started'); end if;
  insert into lobby_kicks(lobby_id, user_id) values (l.id, p_user) on conflict do nothing;
  delete from lobby_players where lobby_id = l.id and user_id = p_user;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.lobby_kick(text, uuid) from public, anon;
grant execute on function public.lobby_kick(text, uuid) to authenticated;

do $$
declare src text; fixed text;
begin
  src := pg_get_functiondef('public.lobby_join(text)'::regprocedure);
  if position('lobby_kicks' in src) > 0 then return; end if;
  fixed := replace(src, E'  if exists (select 1 from lobby_players where lobby_id = l.id and user_id = uid) then return', E'  if exists (select 1 from lobby_kicks where lobby_id = l.id and user_id = uid) then return jsonb_build_object(''ok'', false, ''why'', ''kicked''); end if;\n  if exists (select 1 from lobby_players where lobby_id = l.id and user_id = uid) then return');
  if fixed = src then raise exception 'no change'; end if;
  execute fixed;
end $$;
