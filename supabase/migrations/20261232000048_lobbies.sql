-- Invite lobbies: a host opens a room, friends join with a code or link, the host starts, everyone answers the same questions on a shared clock.
create table if not exists public.lobbies (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  host uuid not null references auth.users(id) on delete cascade,
  game text not null default 'quick_quiz',
  module_code text,
  max_players int not null default 40 check (max_players between 2 and 40),
  status text not null default 'waiting' check (status in ('waiting','playing','done')),
  qids uuid[] not null default '{}',
  started_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.lobby_players (
  lobby_id uuid not null references public.lobbies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  score int not null default 0,
  joined_at timestamptz not null default now(),
  primary key (lobby_id, user_id)
);
create table if not exists public.lobby_answers (
  lobby_id uuid not null references public.lobbies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  q_index int not null,
  option_id uuid,
  correct boolean not null,
  points int not null default 0,
  primary key (lobby_id, user_id, q_index)
);
alter table public.lobbies enable row level security;
alter table public.lobby_players enable row level security;
alter table public.lobby_answers enable row level security;

create or replace function public.lobby_create(p_game text, p_module text, p_max int default 40) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c text; i int; l uuid;
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'auth'); end if;
  if (select count(*) from lobbies where host = uid and created_at > now() - interval '1 hour') >= 10 then return jsonb_build_object('ok', false, 'why', 'slow'); end if;
  loop
    c := ''; for i in 1..6 loop c := c || substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1); end loop;
    exit when not exists (select 1 from lobbies where code = c);
  end loop;
  insert into lobbies(code, host, game, module_code, max_players) values (c, uid, coalesce(nullif(p_game, ''), 'quick_quiz'), nullif(p_module, ''), greatest(2, least(40, coalesce(p_max, 40)))) returning id into l;
  insert into lobby_players(lobby_id, user_id) values (l, uid);
  return jsonb_build_object('ok', true, 'code', c);
end $$;

create or replace function public.lobby_join(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies;
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'auth'); end if;
  select * into l from lobbies where code = upper(trim(p_code));
  if not found then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  if exists (select 1 from lobby_players where lobby_id = l.id and user_id = uid) then return jsonb_build_object('ok', true, 'code', l.code); end if;
  if l.status <> 'waiting' then return jsonb_build_object('ok', false, 'why', 'started'); end if;
  if (select count(*) from lobby_players where lobby_id = l.id) >= l.max_players then return jsonb_build_object('ok', false, 'why', 'full'); end if;
  insert into lobby_players(lobby_id, user_id) values (l.id, uid);
  return jsonb_build_object('ok', true, 'code', l.code);
end $$;

create or replace function public.lobby_leave(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies;
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found then return jsonb_build_object('ok', true); end if;
  if l.host = uid and l.status = 'waiting' then update lobbies set status = 'done' where id = l.id;
  else update lobby_players set score = score where false; end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.lobby_start(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies; ids uuid[];
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found or l.host <> uid then return jsonb_build_object('ok', false, 'why', 'host'); end if;
  if l.status <> 'waiting' then return jsonb_build_object('ok', false, 'why', 'started'); end if;
  if (select count(*) from lobby_players where lobby_id = l.id) < 2 then return jsonb_build_object('ok', false, 'why', 'alone'); end if;
  select array_agg(id) into ids from (
    select q.id from questions q join lessons le on le.id = q.lesson_id join modules m on m.id = le.module_id
    join question_answers qa on qa.question_id = q.id
    where q.status = 'published' and le.status = 'published' and (l.module_code is null or m.code = l.module_code)
      and (select count(*) from question_options o where o.question_id = q.id) between 2 and 6
    order by random() limit 10) t;
  if ids is null or array_length(ids, 1) < 3 then return jsonb_build_object('ok', false, 'why', 'noq'); end if;
  update lobbies set status = 'playing', qids = ids, started_at = now() + interval '4 seconds' where id = l.id;
  return jsonb_build_object('ok', true);
end $$;

-- Full picture for one player: roster, scores, and the question that is open right now (answer key only during the reveal).
create or replace function public.lobby_state(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies; el numeric; idx int; within numeric; n int; q jsonb := null; phase text := 'lobby'; corr uuid; mine record; roster jsonb; slot constant numeric := 18; win constant numeric := 15;
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  if not exists (select 1 from lobby_players where lobby_id = l.id and user_id = uid) then return jsonb_build_object('ok', false, 'why', 'notin'); end if;
  n := coalesce(array_length(l.qids, 1), 0);
  if l.status = 'playing' then
    el := extract(epoch from (now() - l.started_at));
    if el < 0 then phase := 'countdown'; idx := 0;
    else
      idx := floor(el / slot)::int; within := el - idx * slot;
      if idx >= n then update lobbies set status = 'done' where id = l.id; l.status := 'done'; phase := 'done';
      else phase := case when within < win then 'q' else 'reveal' end; end if;
    end if;
    if phase in ('q', 'reveal') then
      select qa.correct_option_id into corr from question_answers qa where qa.question_id = l.qids[idx + 1];
      select jsonb_build_object('index', idx, 'total', n, 'stem', qq.stem,
        'options', (select jsonb_agg(jsonb_build_object('id', o.id, 'text', o.text) order by o.position, o.id) from question_options o where o.question_id = qq.id),
        'left', case when phase = 'q' then round(win - within, 1) else 0 end,
        'correct', case when phase = 'reveal' then corr else null end,
        'mine', (select a.option_id from lobby_answers a where a.lobby_id = l.id and a.user_id = uid and a.q_index = idx)) into q
      from questions qq where qq.id = l.qids[idx + 1];
    end if;
  elsif l.status = 'done' then phase := 'done'; end if;
  select jsonb_agg(jsonb_build_object('id', p.user_id, 'name', coalesce(pr.display_name, 'Player'), 'avatar', pr.avatar, 'score', p.score, 'host', p.user_id = l.host,
    'answered', case when q is not null then exists (select 1 from lobby_answers a where a.lobby_id = l.id and a.user_id = p.user_id and a.q_index = (q->>'index')::int) else false end) order by p.score desc, p.joined_at)
    into roster from lobby_players p left join profiles pr on pr.id = p.user_id where p.lobby_id = l.id;
  return jsonb_build_object('ok', true, 'code', l.code, 'game', l.game, 'module', l.module_code, 'status', l.status, 'phase', phase, 'host', l.host = uid, 'max', l.max_players,
    'startsIn', case when phase = 'countdown' then ceil(-el) else 0 end, 'players', coalesce(roster, '[]'::jsonb), 'question', q, 'me', uid);
end $$;

create or replace function public.lobby_answer(p_code text, p_option uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies; el numeric; idx int; within numeric; ok boolean; pts int := 0; n int;
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found or l.status <> 'playing' then return jsonb_build_object('ok', false); end if;
  if not exists (select 1 from lobby_players where lobby_id = l.id and user_id = uid) then return jsonb_build_object('ok', false); end if;
  el := extract(epoch from (now() - l.started_at)); if el < 0 then return jsonb_build_object('ok', false); end if;
  idx := floor(el / 18)::int; within := el - idx * 18; n := array_length(l.qids, 1);
  if idx >= n or within >= 15 then return jsonb_build_object('ok', false, 'why', 'late'); end if;
  if not exists (select 1 from question_options where id = p_option and question_id = l.qids[idx + 1]) then return jsonb_build_object('ok', false); end if;
  select (qa.correct_option_id = p_option) into ok from question_answers qa where qa.question_id = l.qids[idx + 1];
  if ok then pts := 500 + round(500 * (15 - within) / 15)::int; end if;
  insert into lobby_answers(lobby_id, user_id, q_index, option_id, correct, points) values (l.id, uid, idx, p_option, coalesce(ok, false), pts) on conflict do nothing;
  if found then update lobby_players set score = score + pts where lobby_id = l.id and user_id = uid; end if;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.lobby_create(text, text, int), public.lobby_join(text), public.lobby_leave(text), public.lobby_start(text), public.lobby_state(text), public.lobby_answer(text, uuid) from public, anon;
grant execute on function public.lobby_create(text, text, int), public.lobby_join(text), public.lobby_leave(text), public.lobby_start(text), public.lobby_state(text), public.lobby_answer(text, uuid) to authenticated;
