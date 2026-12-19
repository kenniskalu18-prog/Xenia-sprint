-- Lobby formats, invites by notification, team choice, spotlight, prizes.
alter table public.lobbies add column if not exists format text not null default 'ffa', add column if not exists settled boolean not null default false;
alter table public.lobbies drop constraint if exists lobbies_max_players_check;
alter table public.lobbies add constraint lobbies_max_players_check check (max_players between 2 and 200);
alter table public.lobby_answers add column if not exists ms int not null default 0;
alter table public.lobby_players add column if not exists prize jsonb;

create or replace function public.game_mult(g text) returns numeric language sql immutable as $$ select case g
  when 'lightning' then 1.2 when 'marathon' then 1.6 when 'sudden_death' then 1.3 when 'survivor' then 1.2 when 'risk_it' then 1.3 when 'first_blood' then 1.2
  when 'photo_finish' then 1.2 when 'jackpot' then 1.1 when 'blind_round' then 1.1 when 'team_battle' then 1.4 when 'class_vs_class' then 1.5 when 'school_vs_school' then 1.5
  when 'steady_hand' then 0.9 when 'true_false' then 0.9 else 1 end $$;

drop function if exists public.lobby_create(text, text, int);
create or replace function public.lobby_create(p_game text, p_module text, p_max int default 40, p_format text default 'ffa') returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c text; i int; l uuid; mx int; g text := coalesce(nullif(p_game, ''), 'quick_quiz'); f text := coalesce(nullif(p_format, ''), 'ffa');
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'auth'); end if;
  if (select count(*) from lobbies where host = uid and created_at > now() - interval '1 hour') >= 10 then return jsonb_build_object('ok', false, 'why', 'slow'); end if;
  mx := greatest(2, least(200, coalesce(p_max, 40)));
  if f = 'duel' then mx := 2; end if;
  loop
    c := ''; for i in 1..6 loop c := c || substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1); end loop;
    exit when not exists (select 1 from lobbies where code = c);
  end loop;
  insert into lobbies(code, host, game, module_code, max_players, format) values (c, uid, g, nullif(p_module, ''), mx, f) returning id into l;
  insert into lobby_players(lobby_id, user_id, team) values (l, uid, case when g = 'team_battle' then 'Red' else null end);
  return jsonb_build_object('ok', true, 'code', c);
end $$;

create or replace function public.lobby_join(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies; red int; blue int;
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'auth'); end if;
  select * into l from lobbies where code = upper(trim(p_code));
  if not found then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  if exists (select 1 from lobby_players where lobby_id = l.id and user_id = uid) then return jsonb_build_object('ok', true, 'code', l.code); end if;
  if l.status <> 'waiting' then return jsonb_build_object('ok', false, 'why', 'started'); end if;
  if (select count(*) from lobby_players where lobby_id = l.id) >= l.max_players then return jsonb_build_object('ok', false, 'why', 'full'); end if;
  select count(*) filter (where team = 'Red'), count(*) filter (where team = 'Blue') into red, blue from lobby_players where lobby_id = l.id;
  insert into lobby_players(lobby_id, user_id, team) values (l.id, uid, case when l.game <> 'team_battle' then null when red <= blue then 'Red' else 'Blue' end);
  return jsonb_build_object('ok', true, 'code', l.code);
end $$;

create or replace function public.lobby_set_team(p_code text, p_team text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare l lobbies;
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found or l.status <> 'waiting' or l.game <> 'team_battle' or p_team not in ('Red', 'Blue') then return jsonb_build_object('ok', false); end if;
  update lobby_players set team = p_team where lobby_id = l.id and user_id = auth.uid();
  return jsonb_build_object('ok', true);
end $$;

-- People the host can invite: class-mates and people they follow.
create or replace function public.lobby_invitables() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'name', x.display_name, 'avatar', x.avatar, 'tag', x.tag) order by x.tag, x.display_name), '[]'::jsonb) from (
    select p.id, p.display_name, p.avatar, 'My class' tag from profiles p where p.cohort_id is not null and p.cohort_id = (select cohort_id from profiles where id = auth.uid()) and p.id <> auth.uid()
    union
    select p.id, p.display_name, p.avatar, 'Following' from follows f join profiles p on p.id = f.followee where f.follower = auth.uid()
      and not exists (select 1 from profiles m where m.id = auth.uid() and m.cohort_id is not null and m.cohort_id = p.cohort_id)
    limit 400) x
$$;

create or replace function public.lobby_invite(p_code text, p_users uuid[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies; u uuid; sent int := 0; nm text; gname text;
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found or l.host <> uid or l.status <> 'waiting' then return jsonb_build_object('ok', false); end if;
  select display_name into nm from profiles where id = uid;
  foreach u in array coalesce(p_users, '{}') loop
    exit when sent >= 200;
    continue when u = uid or exists (select 1 from lobby_players where lobby_id = l.id and user_id = u);
    continue when exists (select 1 from notifications where user_id = u and kind = 'lobby' and link = '/lobby/' || l.code);
    insert into notifications(user_id, kind, title, body, link, actor_id) values (u, 'lobby', 'Game invite', coalesce(nm, 'A friend') || ' invited you to play. Code ' || l.code, '/lobby/' || l.code, uid);
    sent := sent + 1;
  end loop;
  return jsonb_build_object('ok', true, 'sent', sent);
end $$;

create or replace function public.lobby_settle(p_lobby uuid) returns void
language plpgsql security definer set search_path = public as $$
declare l lobbies; m numeric; np int; n int; f numeric; wteam text; r record; best int; ans int; okc int; won boolean; v_xp int; v_gold int; v_gems int; ug int; ugm int; ux int; why text;
begin
  update lobbies set settled = true where id = p_lobby and not settled returning * into l;
  if not found then return; end if;
  n := coalesce(array_length(l.qids, 1), 0); m := game_mult(l.game);
  select count(*) into np from lobby_players where lobby_id = p_lobby;
  f := case when np <= 2 then 0.6 else 1 end;
  if l.game in ('team_battle', 'class_vs_class', 'school_vs_school') then
    select team into wteam from lobby_players where lobby_id = p_lobby and team is not null group by team
      order by (case when l.game = 'team_battle' then sum(score) else avg(score) end) desc limit 1;
  end if;
  for r in select p.user_id, p.score, p.team, rank() over (order by p.score desc) rk from lobby_players p where p.lobby_id = p_lobby loop
    select count(*), count(*) filter (where correct) into ans, okc from lobby_answers where lobby_id = p_lobby and user_id = r.user_id;
    continue when ans < 3;
    select coalesce(max(c), 0) into best from (select count(*) c from (select q_index - row_number() over (order by q_index) g from lobby_answers where lobby_id = p_lobby and user_id = r.user_id and correct) t group by g) u;
    won := case when wteam is not null then r.team = wteam else (r.rk = 1 and r.score > 0) end;
    v_xp := round((20 + case when won then 60 when wteam is null and r.rk = 2 then 40 when wteam is null and r.rk = 3 then 25 else 0 end) * m * f);
    v_gold := round((case when won then 10 when wteam is null and r.rk = 2 then 5 when wteam is null and r.rk = 3 then 3 else 1 end) * m * f)
      + case when best >= 10 then 10 when best >= 7 then 5 when best >= 5 then 3 when best >= 3 then 1 else 0 end;
    v_gems := (case when won then (case when np >= 4 then 3 else 1 end) else 0 end) + (case when n >= 5 and okc = n then 2 else 0 end);
    select coalesce(sum((prize->>'gold')::int), 0), coalesce(sum((prize->>'gems')::int), 0), coalesce(sum((prize->>'xp')::int), 0) into ug, ugm, ux
      from lobby_players lp join lobbies lb on lb.id = lp.lobby_id where lp.user_id = r.user_id and lp.prize is not null and lb.created_at > now() - interval '24 hours';
    v_gold := least(v_gold, greatest(0, 150 - ug)); v_gems := least(v_gems, greatest(0, 15 - ugm)); v_xp := least(v_xp, greatest(0, 600 - ux));
    if v_xp > 0 then perform _award(r.user_id, null, v_xp, 'lobby_game', 'lobby', p_lobby, 'lobby:' || p_lobby || ':' || r.user_id); end if;
    if v_gold > 0 or v_gems > 0 then
      update wallet set gold = wallet.gold + v_gold, gems = wallet.gems + v_gems where user_id = r.user_id;
      if not found then insert into wallet(user_id, gold, gems) values (r.user_id, v_gold, v_gems); end if;
    end if;
    update lobby_players set prize = jsonb_build_object('xp', v_xp, 'gold', v_gold, 'gems', v_gems, 'win', won, 'streak', best, 'rank', r.rk, 'correct', okc, 'answered', ans) where lobby_id = p_lobby and user_id = r.user_id;
  end loop;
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
    order by random() limit game_n(l.game)) t;
  if ids is null or array_length(ids, 1) < 3 then return jsonb_build_object('ok', false, 'why', 'noq'); end if;
  -- teams
  if l.game = 'team_battle' then
    update lobby_players set team = 'Blue' where lobby_id = l.id and team is null;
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
  roster jsonb; teams jsonb := null; slot numeric; win numeric; seat uuid := null; shown uuid; opts jsonb; me lobby_players; hide boolean; prz jsonb := null;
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
        'spot', case when phase = 'reveal' then (select jsonb_build_object('name', pr2.display_name, 'avatar', pr2.avatar, 'ms', a2.ms) from lobby_answers a2 join profiles pr2 on pr2.id = a2.user_id where a2.lobby_id = l.id and a2.q_index = idx and a2.correct order by a2.ms limit 1) else null end,
        'acc', case when phase = 'reveal' then (select round(100.0 * count(*) filter (where a3.correct) / greatest(count(*), 1)) from lobby_answers a3 where a3.lobby_id = l.id and a3.q_index = idx) else null end,
        'mine', (select a.option_id from lobby_answers a where a.lobby_id = l.id and a.user_id = uid and a.q_index = idx),
        'got', (select a.points from lobby_answers a where a.lobby_id = l.id and a.user_id = uid and a.q_index = idx),
        'did', exists (select 1 from lobby_answers a where a.lobby_id = l.id and a.user_id = uid and a.q_index = idx)) into q
      from questions qq where qq.id = l.qids[idx + 1];
    end if;
  elsif l.status = 'done' then phase := 'done'; end if;
  if phase = 'done' then perform lobby_settle(l.id); select prize into prz from lobby_players where lobby_id = l.id and user_id = uid; end if;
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
    'mine', jsonb_build_object('out', me.out, 'lives', me.lives, 'streak', me.streak, 'doubled', me.doubled, 'team', me.team), 'hidden', hide, 'prize', prz, 'format', l.format);
end $$;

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
  insert into lobby_answers(lobby_id, user_id, q_index, option_id, correct, points, ms) values (l.id, uid, idx, p_option, ok, pts, round(within * 1000)::int);
  update lobby_players set score = greatest(0, score + pts),
    streak = case when ok then streak + 1 else 0 end,
    doubled = doubled or dbl,
    lives = case when l.game = 'survivor' and not ok then lives - 1 else lives end,
    out = (l.game = 'sudden_death' and not ok) or (l.game = 'survivor' and not ok and lives - 1 <= 0)
  where lobby_id = l.id and user_id = uid;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.lobby_create(text, text, int, text), public.lobby_join(text), public.lobby_set_team(text, text), public.lobby_invitables(), public.lobby_invite(text, uuid[]), public.lobby_settle(uuid), public.lobby_answer(text, uuid, boolean, boolean), public.lobby_start(text), public.lobby_state(text) from public, anon;
grant execute on function public.lobby_create(text, text, int, text), public.lobby_join(text), public.lobby_set_team(text, text), public.lobby_invitables(), public.lobby_invite(text, uuid[]), public.lobby_answer(text, uuid, boolean, boolean), public.lobby_start(text), public.lobby_state(text) to authenticated;
