-- Twenty game modes for lobbies. All of them run on the same server clock; they differ in timing, scoring and who may answer.
alter table public.lobby_players add column if not exists lives int not null default 3, add column if not exists streak int not null default 0,
  add column if not exists out boolean not null default false, add column if not exists doubled boolean not null default false, add column if not exists team text;
alter table public.lobbies drop constraint if exists lobbies_game_check;

create or replace function public.game_win(g text) returns numeric language sql immutable as $$ select case g when 'lightning' then 6 when 'marathon' then 20 else 15 end::numeric $$;
create or replace function public.game_slot(g text) returns numeric language sql immutable as $$ select game_win(g) + 3 $$;
create or replace function public.game_n(g text) returns int language sql immutable as $$ select case g when 'lightning' then 15 when 'marathon' then 20 else 10 end $$;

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
    order by random() limit game_n(l.game)) t;
  if ids is null or array_length(ids, 1) < 3 then return jsonb_build_object('ok', false, 'why', 'noq'); end if;
  -- teams
  if l.game = 'team_battle' then
    update lobby_players p set team = case when t.rn % 2 = 0 then 'Red' else 'Blue' end from (select user_id, row_number() over (order by joined_at) rn from lobby_players where lobby_id = l.id) t where p.lobby_id = l.id and p.user_id = t.user_id;
  elsif l.game = 'class_vs_class' then
    update lobby_players p set team = coalesce((select c.name from profiles pr join cohorts c on c.id = pr.cohort_id where pr.id = p.user_id), 'No class') where p.lobby_id = l.id;
  elsif l.game = 'school_vs_school' then
    update lobby_players p set team = coalesce((select pr.school from profiles pr where pr.id = p.user_id), 'No school') where p.lobby_id = l.id;
  end if;
  update lobbies set status = 'playing', qids = ids, started_at = now() + interval '4 seconds' where id = l.id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.lobby_state(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies; el numeric := 0; idx int := 0; within numeric := 0; n int; q jsonb := null; phase text := 'lobby'; corr uuid;
  roster jsonb; teams jsonb := null; slot numeric; win numeric; seat uuid := null; shown uuid; opts jsonb; me lobby_players; hide boolean;
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  select * into me from lobby_players where lobby_id = l.id and user_id = uid;
  if not found then return jsonb_build_object('ok', false, 'why', 'notin'); end if;
  win := game_win(l.game); slot := game_slot(l.game); n := coalesce(array_length(l.qids, 1), 0);
  if l.status = 'playing' then
    el := extract(epoch from (now() - l.started_at));
    if el < 0 then phase := 'countdown';
    else
      idx := floor(el / slot)::int; within := el - idx * slot;
      if idx >= n then update lobbies set status = 'done' where id = l.id; l.status := 'done'; phase := 'done';
      else phase := case when within < win then 'q' else 'reveal' end; end if;
    end if;
    if phase in ('q', 'reveal') then
      select qa.correct_option_id into corr from question_answers qa where qa.question_id = l.qids[idx + 1];
      select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'text', o.text) order by o.position, o.id), '[]'::jsonb) into opts from question_options o where o.question_id = l.qids[idx + 1];
      if l.game = 'true_false' then
        select o.id into shown from question_options o where o.question_id = l.qids[idx + 1] order by md5(l.id::text || o.id::text) limit 1;
        select jsonb_agg(x) into opts from jsonb_array_elements(opts) x where (x->>'id')::uuid = shown;
      elsif l.game = 'fifty_fifty' and phase = 'q' and within >= win * 0.4 then
        select jsonb_agg(x) into opts from jsonb_array_elements(opts) x where (x->>'id')::uuid = corr
          or (x->>'id')::uuid = (select o.id from question_options o where o.question_id = l.qids[idx + 1] and o.id <> corr order by md5(l.id::text || o.id::text) limit 1);
      end if;
      if l.game = 'hot_seat' then select user_id into seat from lobby_players where lobby_id = l.id order by joined_at, user_id offset (idx % (select count(*) from lobby_players where lobby_id = l.id)) limit 1; end if;
      select jsonb_build_object('index', idx, 'total', n, 'stem', qq.stem, 'options', opts, 'tf', l.game = 'true_false', 'win', win,
        'left', case when phase = 'q' then round(win - within, 1) else 0 end,
        'correct', case when phase = 'reveal' then corr else null end,
        'tfTruth', case when phase = 'reveal' and l.game = 'true_false' then shown = corr else null end,
        'seat', seat, 'last', idx = n - 1,
        'mine', (select a.option_id from lobby_answers a where a.lobby_id = l.id and a.user_id = uid and a.q_index = idx),
        'got', (select a.points from lobby_answers a where a.lobby_id = l.id and a.user_id = uid and a.q_index = idx),
        'did', exists (select 1 from lobby_answers a where a.lobby_id = l.id and a.user_id = uid and a.q_index = idx)) into q
      from questions qq where qq.id = l.qids[idx + 1];
    end if;
  elsif l.status = 'done' then phase := 'done'; end if;
  hide := l.game = 'blind_round' and phase <> 'done';
  select jsonb_agg(jsonb_build_object('id', p.user_id, 'name', coalesce(pr.display_name, 'Player'), 'avatar', pr.avatar, 'score', case when hide then null else p.score end, 'host', p.user_id = l.host, 'out', p.out, 'lives', p.lives, 'team', p.team,
    'answered', case when q is not null and not hide then exists (select 1 from lobby_answers a where a.lobby_id = l.id and a.user_id = p.user_id and a.q_index = (q->>'index')::int) else false end) order by case when hide then 0 else p.score end desc, p.joined_at)
    into roster from lobby_players p left join profiles pr on pr.id = p.user_id where p.lobby_id = l.id;
  if l.game in ('team_battle', 'class_vs_class', 'school_vs_school') and l.status <> 'waiting' then
    select jsonb_agg(jsonb_build_object('team', t.team, 'members', t.c, 'total', t.s, 'avg', t.a) order by (case when l.game = 'team_battle' then t.s else t.a end) desc) into teams
    from (select coalesce(team, '-') team, count(*) c, sum(score) s, round(avg(score)) a from lobby_players where lobby_id = l.id group by team) t;
  end if;
  return jsonb_build_object('ok', true, 'code', l.code, 'game', l.game, 'module', l.module_code, 'status', l.status, 'phase', phase, 'host', l.host = uid, 'max', l.max_players,
    'startsIn', case when phase = 'countdown' then ceil(-el) else 0 end, 'players', coalesce(roster, '[]'::jsonb), 'teams', teams, 'question', q, 'me', uid,
    'mine', jsonb_build_object('out', me.out, 'lives', me.lives, 'streak', me.streak, 'doubled', me.doubled, 'team', me.team), 'hidden', hide);
end $$;

drop function if exists public.lobby_answer(text, uuid);
create or replace function public.lobby_answer(p_code text, p_option uuid, p_tf boolean default null, p_double boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies; me lobby_players; el numeric; idx int; within numeric; ok boolean := false; pts int := 0; n int; win numeric; slot numeric;
  corr uuid; shown uuid; speed int; seat uuid; rk int; total int; prior int; dbl boolean := false;
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found or l.status <> 'playing' then return jsonb_build_object('ok', false); end if;
  perform pg_advisory_xact_lock(hashtext(l.id::text));
  select * into me from lobby_players where lobby_id = l.id and user_id = uid;
  if not found then return jsonb_build_object('ok', false); end if;
  if me.out then return jsonb_build_object('ok', false, 'why', 'out'); end if;
  win := game_win(l.game); slot := game_slot(l.game); n := array_length(l.qids, 1);
  el := extract(epoch from (now() - l.started_at)); if el < 0 then return jsonb_build_object('ok', false); end if;
  idx := floor(el / slot)::int; within := el - idx * slot;
  if idx >= n or within >= win then return jsonb_build_object('ok', false, 'why', 'late'); end if;
  if exists (select 1 from lobby_answers where lobby_id = l.id and user_id = uid and q_index = idx) then return jsonb_build_object('ok', false); end if;
  if not exists (select 1 from question_options where id = p_option and question_id = l.qids[idx + 1]) then return jsonb_build_object('ok', false); end if;
  select qa.correct_option_id into corr from question_answers qa where qa.question_id = l.qids[idx + 1];
  if l.game = 'true_false' then
    select o.id into shown from question_options o where o.question_id = l.qids[idx + 1] order by md5(l.id::text || o.id::text) limit 1;
    if p_option <> shown or p_tf is null then return jsonb_build_object('ok', false); end if;
    ok := (p_tf = (shown = corr));
  else ok := (corr = p_option); end if;
  if l.game = 'hot_seat' then
    select user_id into seat from lobby_players where lobby_id = l.id order by joined_at, user_id offset (idx % (select count(*) from lobby_players where lobby_id = l.id)) limit 1;
    if seat <> uid then return jsonb_build_object('ok', false, 'why', 'seat'); end if;
  end if;
  speed := 500 + round(500 * (win - within) / win)::int;
  select count(*) + 1 into rk from lobby_players where lobby_id = l.id and score > me.score;
  select count(*) into total from lobby_players where lobby_id = l.id;
  if ok then
    pts := case l.game
      when 'steady_hand' then 1000
      when 'hot_seat' then 1000
      when 'streak_surge' then 250 * least(me.streak + 1, 5)
      when 'first_blood' then case when exists (select 1 from lobby_answers where lobby_id = l.id and q_index = idx and correct) then 0 else 1000 end
      when 'photo_finish' then (select case count(*) when 0 then 1000 when 1 then 700 when 2 then 400 else 100 end from lobby_answers where lobby_id = l.id and q_index = idx and correct)
      when 'underdog' then round(speed * (1 + (rk - 1)::numeric / greatest(total - 1, 1)))::int
      when 'jackpot' then case when idx = n - 1 then speed * 3 else speed end
      else speed end;
  end if;
  if p_double and l.game = 'double_down' and not me.doubled then dbl := true; pts := case when ok then pts * 2 else -300 end;
  elsif l.game = 'risk_it' and not ok then pts := -400; end if;
  insert into lobby_answers(lobby_id, user_id, q_index, option_id, correct, points) values (l.id, uid, idx, p_option, ok, pts);
  update lobby_players set score = greatest(0, score + pts),
    streak = case when ok then streak + 1 else 0 end,
    doubled = doubled or dbl,
    lives = case when l.game = 'survivor' and not ok then lives - 1 else lives end,
    out = (l.game = 'sudden_death' and not ok) or (l.game = 'survivor' and not ok and lives - 1 <= 0)
  where lobby_id = l.id and user_id = uid;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.lobby_answer(text, uuid, boolean, boolean), public.lobby_start(text), public.lobby_state(text) from public, anon;
grant execute on function public.lobby_answer(text, uuid, boolean, boolean), public.lobby_start(text), public.lobby_state(text) to authenticated;
