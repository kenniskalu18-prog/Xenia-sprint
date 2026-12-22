-- One on one games pay little: no diamonds, at most 5 XP, a few coins.
do $$
declare src text; fixed text;
begin
  src := pg_get_functiondef('public.lobby_settle(uuid)'::regprocedure);
  if position('if l.format = ''duel'' then' in src) > 0 then return; end if;
  fixed := replace(src, 'if v_xp > 0 then perform _award(', 'if l.format = ''duel'' then v_gems := 0; v_xp := least(v_xp, 5); v_gold := least(v_gold, 5); end if;' || chr(10) || '    if v_xp > 0 then perform _award(');
  execute fixed;
end $$;

-- Lobbies can be named, and the host can pick topics, number of questions and level.
alter table public.lobbies add column if not exists name text;

create or replace function public.lobby_topics(p_code text, p_lessons uuid[], p_level text, p_n integer) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare uid uuid := auth.uid(); l lobbies; ls uuid[];
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'auth'); end if;
  select * into l from lobbies where code = upper(trim(p_code));
  if not found or l.host <> uid or l.status not in ('waiting', 'done') then return jsonb_build_object('ok', false); end if;
  select coalesce(array_agg(x.id), '{}') into ls from lessons x where x.id = any(coalesce(p_lessons, '{}')) and x.status = 'published';
  update lobbies set lessons = case when coalesce(array_length(ls, 1), 0) = 0 then null else ls end,
    level = case when p_level in ('easy', 'medium', 'hard') then p_level else 'mixed' end,
    qn = case when p_n is null then qn else greatest(5, least(50, p_n)) end where id = l.id;
  return jsonb_build_object('ok', true);
end $f$;

create or replace function public.lobby_name(p_code text, p_name text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
begin
  update lobbies set name = nullif(left(trim(coalesce(p_name, '')), 40), '') where code = upper(trim(p_code)) and host = auth.uid();
  return jsonb_build_object('ok', found);
end $f$;

create or replace function public.my_lobbies() returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select coalesce(jsonb_agg(jsonb_build_object('code', l.code, 'name', l.name, 'game', l.game, 'status', l.status, 'format', l.format, 'players', (select count(*) from lobby_players p where p.lobby_id = l.id), 'at', l.created_at) order by l.created_at desc), '[]'::jsonb)
  from (select * from lobbies where host = auth.uid() and format <> 'solo' and created_at > now() - interval '14 days' order by created_at desc limit 20) l;
$f$;

revoke all on function public.lobby_topics(text, uuid[], text, integer), public.lobby_name(text, text), public.my_lobbies() from public, anon;
grant execute on function public.lobby_topics(text, uuid[], text, integer), public.lobby_name(text, text), public.my_lobbies() to authenticated;
