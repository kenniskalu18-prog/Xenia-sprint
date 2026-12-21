-- Permanent lobbies: a lobby stays open, like a meeting link. The host can reset the code, require approval, delete it, and members can play again even if the host has left.
alter table public.lobbies add column if not exists approval boolean not null default false;
alter table public.lobbies add column if not exists host_seen timestamptz;
create table if not exists public.lobby_requests (
  lobby_id uuid not null references public.lobbies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','approved','denied')),
  created_at timestamptz not null default now(),
  primary key (lobby_id, user_id)
);
alter table public.lobby_requests enable row level security;

create or replace function public._lobby_reset(p_lobby uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from lobby_answers where lobby_id = p_lobby;
  update lobby_players set score = 0, lives = 3, streak = 0, out = false, doubled = false, prize = null where lobby_id = p_lobby;
  update lobbies set status = 'waiting', qids = '{}', started_at = null, settled = false where id = p_lobby;
end $$;
revoke all on function public._lobby_reset(uuid) from public, anon, authenticated;

-- Host presence and the extras the room needs: approval setting, waiting requests, and whether this player can run the game.
create or replace function public.lobby_extra(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies; here boolean; reqs jsonb := '[]'::jsonb;
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found then return jsonb_build_object('ok', false); end if;
  if l.host = uid then update lobbies set host_seen = now() where id = l.id; l.host_seen := now(); end if;
  here := coalesce(l.host_seen, 'epoch') >= now() - interval '25 seconds';
  if l.host = uid then
    select coalesce(jsonb_agg(jsonb_build_object('id', r.user_id, 'name', coalesce(pr.display_name, 'Player'), 'avatar', pr.avatar) order by r.created_at), '[]'::jsonb) into reqs
    from lobby_requests r left join profiles pr on pr.id = r.user_id where r.lobby_id = l.id and r.status = 'pending';
  end if;
  return jsonb_build_object('ok', true, 'approval', l.approval, 'requests', reqs, 'hostHere', here, 'permanent', l.format <> 'solo',
    'canRun', l.host = uid or (l.format <> 'solo' and not here and exists (select 1 from lobby_players where lobby_id = l.id and user_id = uid)));
end $$;

create or replace function public.lobby_decide(p_code text, p_user uuid, p_ok boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies; red int; blue int;
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found or l.host <> uid then return jsonb_build_object('ok', false, 'why', 'host'); end if;
  if not exists (select 1 from lobby_requests where lobby_id = l.id and user_id = p_user) then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  if not p_ok then update lobby_requests set status = 'denied' where lobby_id = l.id and user_id = p_user; return jsonb_build_object('ok', true); end if;
  if (select count(*) from lobby_players where lobby_id = l.id) >= l.max_players then return jsonb_build_object('ok', false, 'why', 'full'); end if;
  select count(*) filter (where team = 'Red'), count(*) filter (where team = 'Blue') into red, blue from lobby_players where lobby_id = l.id;
  insert into lobby_players(lobby_id, user_id, team) values (l.id, p_user, case when l.game <> 'team_battle' then null when red <= blue then 'Red' else 'Blue' end) on conflict do nothing;
  update lobby_requests set status = 'approved' where lobby_id = l.id and user_id = p_user;
  insert into notifications(user_id, kind, title, body, link, ref, actor_id) values (p_user, 'lobby_approved', 'You are in', 'The host approved you. Tap to open the lobby.', '/lobby/' || l.code, gen_random_uuid()::text, uid);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.lobby_set_approval(p_code text, p_on boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  update lobbies set approval = coalesce(p_on, false) where code = upper(trim(p_code)) and host = auth.uid();
  return jsonb_build_object('ok', found);
end $$;

-- New code (random, or the host's own 4 to 10 letters and digits). The old code and link stop working.
create or replace function public.lobby_recode(p_code text, p_new text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare l lobbies; c text; i int; w text := upper(regexp_replace(coalesce(p_new, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  select * into l from lobbies where code = upper(trim(p_code)) and host = auth.uid();
  if not found then return jsonb_build_object('ok', false, 'why', 'host'); end if;
  if w <> '' then
    if length(w) < 4 or length(w) > 10 then return jsonb_build_object('ok', false, 'why', 'short'); end if;
    if exists (select 1 from lobbies where code = w and id <> l.id) then return jsonb_build_object('ok', false, 'why', 'taken'); end if;
    c := w;
  else
    loop
      c := ''; for i in 1..6 loop c := c || substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1); end loop;
      exit when not exists (select 1 from lobbies where code = c);
    end loop;
  end if;
  update lobbies set code = c where id = l.id;
  return jsonb_build_object('ok', true, 'code', c);
end $$;

create or replace function public.lobby_delete(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  delete from lobbies where code = upper(trim(p_code)) and host = auth.uid();
  return jsonb_build_object('ok', found);
end $$;

-- Change the game or module for the next round, by the host or, when the host is away, any member.
create or replace function public.lobby_config(p_code text, p_game text, p_module text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies;
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found or l.format = 'solo' or l.status not in ('waiting', 'done') then return jsonb_build_object('ok', false); end if;
  if l.host <> uid and not (exists (select 1 from lobby_players where lobby_id = l.id and user_id = uid) and coalesce(l.host_seen, 'epoch') < now() - interval '25 seconds') then return jsonb_build_object('ok', false, 'why', 'host'); end if;
  if l.status = 'done' then perform _lobby_reset(l.id); end if;
  update lobbies set game = case when p_game in ('class_vs_class', 'school_vs_school') then game else coalesce(nullif(p_game, ''), game) end, module_code = nullif(p_module, '') where id = l.id;
  return jsonb_build_object('ok', true);
end $$;

-- Leaving no longer closes the lobby.
create or replace function public.lobby_leave(p_code text) returns jsonb
language sql security definer set search_path = public as $$ select jsonb_build_object('ok', true) $$;

revoke all on function public.lobby_extra(text), public.lobby_decide(text, uuid, boolean), public.lobby_set_approval(text, boolean), public.lobby_recode(text, text), public.lobby_delete(text), public.lobby_config(text, text, text) from public, anon;
grant execute on function public.lobby_extra(text), public.lobby_decide(text, uuid, boolean), public.lobby_set_approval(text, boolean), public.lobby_recode(text, text), public.lobby_delete(text), public.lobby_config(text, text, text) to authenticated;

-- lobby_join: members rejoin any time, finished lobbies accept new players, approval requests.
CREATE OR REPLACE FUNCTION public.lobby_join(p_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid := auth.uid(); l lobbies; red int; blue int; cid uuid; rq text;
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'auth'); end if;
  select * into l from lobbies where code = upper(trim(p_code));
  if not found then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  if exists (select 1 from lobby_players where lobby_id = l.id and user_id = uid) then return jsonb_build_object('ok', true, 'code', l.code); end if;
  if l.status not in ('waiting', 'done') then return jsonb_build_object('ok', false, 'why', 'started'); end if;
  if l.format = 'solo' then return jsonb_build_object('ok', false, 'why', 'full'); end if;
  if l.approval and l.host <> uid then
    select status into rq from lobby_requests where lobby_id = l.id and user_id = uid;
    if rq is null then
      insert into lobby_requests(lobby_id, user_id) values (l.id, uid);
      insert into notifications(user_id, kind, title, body, link, ref, actor_id) values (l.host, 'lobby_request', 'Someone wants to join your lobby', coalesce((select display_name from profiles where id = uid), 'Someone') || ' is asking to join. Tap to approve.', '/lobby/' || l.code, gen_random_uuid()::text, uid);
      return jsonb_build_object('ok', false, 'why', 'pending');
    elsif rq = 'pending' then return jsonb_build_object('ok', false, 'why', 'pending');
    elsif rq = 'denied' then return jsonb_build_object('ok', false, 'why', 'denied'); end if;
  end if;
  if (select count(*) from lobby_players where lobby_id = l.id) >= l.max_players then return jsonb_build_object('ok', false, 'why', 'full'); end if;
  if coalesce(array_length(l.classes, 1), 0) > 0 then
    select c2 into cid from unnest(l.classes) c2 where exists (select 1 from class_members m where m.cohort_id = c2 and m.user_id = uid) limit 1;
    if cid is null then return jsonb_build_object('ok', false, 'why', 'class'); end if;
  end if;
  select count(*) filter (where team = 'Red'), count(*) filter (where team = 'Blue') into red, blue from lobby_players where lobby_id = l.id;
  insert into lobby_players(lobby_id, user_id, team, class_id) values (l.id, uid, case when l.game <> 'team_battle' then null when red <= blue then 'Red' else 'Blue' end, cid);
  if l.host <> uid then insert into notifications(user_id, kind, title, body, link, ref, actor_id) values (l.host, 'lobby_joined', 'Friend joined your game', coalesce((select display_name from profiles where id = uid), 'Someone') || ' joined. Tap to open the lobby.', '/lobby/' || l.code, gen_random_uuid()::text, uid); end if;
  return jsonb_build_object('ok', true, 'code', l.code);
end $function$
;

-- lobby_start: the host, or any member when the host has been away for 25 seconds; a finished lobby starts a fresh round.
CREATE OR REPLACE FUNCTION public.lobby_start(p_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid := auth.uid(); l lobbies; ids uuid[]; minp int;
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found then return jsonb_build_object('ok', false, 'why', 'host'); end if;
  if l.host <> uid and not (l.format <> 'solo' and exists (select 1 from lobby_players where lobby_id = l.id and user_id = uid) and coalesce(l.host_seen, 'epoch') < now() - interval '25 seconds') then return jsonb_build_object('ok', false, 'why', 'host'); end if;
  if l.status = 'done' and l.format <> 'solo' then perform _lobby_reset(l.id); select * into l from lobbies where id = l.id; end if;
  if l.status <> 'waiting' then return jsonb_build_object('ok', false, 'why', 'started'); end if;
  minp := case when l.format = 'solo' then 1 else 2 end;
  if (select count(*) from lobby_players where lobby_id = l.id) < minp then return jsonb_build_object('ok', false, 'why', 'alone'); end if;
  if l.game in ('class_vs_class', 'school_vs_school') then
    if (select count(distinct coalesce(case when l.game = 'school_vs_school' then c.school end, c.name)) from lobby_players p join cohorts c on c.id = p.class_id where p.lobby_id = l.id) < 2 then return jsonb_build_object('ok', false, 'why', 'teams'); end if;
  end if;
  with cand as materialized (
    select q.id, q.stem, q.image from questions q join lessons le on le.id = q.lesson_id join modules m on m.id = le.module_id
    where q.status = 'published' and le.status = 'published' and (l.module_code is null or m.code = l.module_code) and (l.lessons is null or q.lesson_id = any(l.lessons)) and (l.level is null or l.level = 'mixed' or (l.level = 'easy' and q.difficulty = 1) or (l.level = 'medium' and q.difficulty = 2) or (l.level = 'hard' and q.difficulty >= 3))
      and length(q.stem) >= 25 and q.stem ~ '[?.:)]\s*$' and coalesce(q.qtype, 'mcq') = 'mcq'
      and (q.image is not null or q.stem !~* '(this|the|above|below) (image|figure|diagram|picture|slide|photo)|shown|labell?ed|arrow|_{3,}|\.\.\.|which one of these|following (is|are) (true|false) *$')
    order by random() limit 300)
  select array_agg(id) into ids from (
    select c.id from cand c
    join (select question_id, count(*) n, count(distinct lower(trim(text))) nd, bool_or(length(trim(text)) < 2 or lower(trim(text)) in ('all of the above', 'none of the above', 'both a and b', 'a and b', 'all of these', 'none of these')) bad
          from question_options where question_id in (select id from cand) group by question_id) o on o.question_id = c.id
    join question_answers qa on qa.question_id = c.id
    where o.n between 3 and 6 and o.nd = o.n and not o.bad
    order by random() limit coalesce(l.qn, game_n(l.game))) t;
  if ids is null or array_length(ids, 1) < 3 then return jsonb_build_object('ok', false, 'why', 'noq'); end if;
  if l.game = 'team_battle' then
    update lobby_players set team = 'Blue' where lobby_id = l.id and team is null;
  elsif l.game = 'class_vs_class' then
    update lobby_players p set team = coalesce((select c.name from cohorts c where c.id = p.class_id), (select c.name from profiles pr join cohorts c on c.id = pr.cohort_id where pr.id = p.user_id), 'No class') where p.lobby_id = l.id;
  elsif l.game = 'school_vs_school' then
    update lobby_players p set team = coalesce((select coalesce(c.school, c.name) from cohorts c where c.id = p.class_id), (select pr.school from profiles pr where pr.id = p.user_id), 'No school') where p.lobby_id = l.id;
  end if;
  update lobbies set status = 'playing', qids = ids, started_at = now() + interval '10 seconds' where id = l.id;
  return jsonb_build_object('ok', true);
end $function$
;
