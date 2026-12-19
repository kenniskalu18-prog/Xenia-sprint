-- Image questions show their picture; Sudden Death drops anyone who runs out of time; single player against the computer.
create or replace function public.lobby_sweep(p_lobby uuid) returns void language plpgsql security definer set search_path = public as $$
declare l lobbies; el numeric; k int; n int; s numeric := 0;
begin
  select * into l from lobbies where id = p_lobby;
  if not found or l.game <> 'sudden_death' or l.status <> 'playing' then return; end if;
  n := coalesce(array_length(l.qids, 1), 0); el := extract(epoch from (now() - l.started_at)); if el < 0 then return; end if;
  s := game_slot(l.game); k := floor(el / s)::int;
  if el - k * s < game_win(l.game) then k := k - 1; end if;
  k := least(k, n - 1); if k < 0 then return; end if;
  update lobby_players p set out = true where p.lobby_id = l.id and not p.out
    and exists (select 1 from generate_series(0, k) g where not exists (select 1 from lobby_answers a where a.lobby_id = l.id and a.user_id = p.user_id and a.q_index = g));
end $$;
revoke all on function public.lobby_sweep(uuid) from public, anon, authenticated;

-- The computer opponent: answers are worked out from the lobby id, so they never need storing. It gets about 7 in 10 right and takes 2.5 to 11 seconds.
create or replace function public.bot_pt(p_lobby uuid, p_idx int, p_win numeric) returns table(ok boolean, ms int, pts int) language sql immutable as $$
  select (x.h % 100) < 70, x.ms, case when (x.h % 100) < 70 then 500 + round(500 * (p_win - x.ms / 1000.0) / p_win)::int else 0 end
  from (select ('x' || substr(md5(p_lobby::text || ':' || p_idx), 1, 7))::bit(28)::int h,
    2500 + (('x' || substr(md5(p_lobby::text || ':t' || p_idx), 1, 7))::bit(28)::int % greatest(1, round(p_win * 600)::int)) ms) x
$$;
create or replace function public.bot_total(p_lobby uuid, p_closed int, p_win numeric) returns int language sql stable as $$
  select coalesce(sum(b.pts), 0)::int from generate_series(0, greatest(p_closed, 0) - 1) g, lateral bot_pt(p_lobby, g, p_win) b
$$;

create or replace function public.lobby_create(p_game text, p_module text, p_max int default 40, p_format text default 'ffa', p_classes uuid[] default '{}') returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c text; i int; l uuid; mx int; g text := coalesce(nullif(p_game, ''), 'quick_quiz'); f text := coalesce(nullif(p_format, ''), 'ffa'); cl uuid[] := '{}'; mine uuid;
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'auth'); end if;
  if (select count(*) from lobbies where host = uid and created_at > now() - interval '1 hour') >= 10 then return jsonb_build_object('ok', false, 'why', 'slow'); end if;
  mx := greatest(2, least(200, coalesce(p_max, 40)));
  if f = 'duel' then mx := 2; end if;
  if f = 'solo' then g := 'vs_computer'; mx := 2; end if;
  if g in ('class_vs_class', 'school_vs_school') then
    select coalesce(array_agg(c2.id), '{}') into cl from cohorts c2 where c2.id = any(coalesce(p_classes, '{}')) and c2.school is not null;
    if coalesce(array_length(cl, 1), 0) < 2 or array_length(cl, 1) > 12 then return jsonb_build_object('ok', false, 'why', 'pick'); end if;
    if g = 'school_vs_school' and (select count(distinct c2.school) from cohorts c2 where c2.id = any(cl)) < 2 then return jsonb_build_object('ok', false, 'why', 'schools'); end if;
    select c2 into mine from unnest(cl) c2 where exists (select 1 from class_members m where m.cohort_id = c2 and m.user_id = uid) or exists (select 1 from cohorts k where k.id = c2 and k.owner_id = uid) limit 1;
    if mine is null then return jsonb_build_object('ok', false, 'why', 'notmine'); end if;
    mx := 200;
  end if;
  loop
    c := ''; for i in 1..6 loop c := c || substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1); end loop;
    exit when not exists (select 1 from lobbies where code = c);
  end loop;
  insert into lobbies(code, host, game, module_code, max_players, format, classes) values (c, uid, g, nullif(p_module, ''), mx, f, cl) returning id into l;
  insert into lobby_players(lobby_id, user_id, team, class_id) values (l, uid, case when g = 'team_battle' then 'Red' else null end, mine);
  return jsonb_build_object('ok', true, 'code', c);
end $$;

create or replace function public.lobby_join(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies; red int; blue int; cid uuid;
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'auth'); end if;
  select * into l from lobbies where code = upper(trim(p_code));
  if not found then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  if exists (select 1 from lobby_players where lobby_id = l.id and user_id = uid) then return jsonb_build_object('ok', true, 'code', l.code); end if;
  if l.status <> 'waiting' then return jsonb_build_object('ok', false, 'why', 'started'); end if;
  if l.format = 'solo' then return jsonb_build_object('ok', false, 'why', 'full'); end if;
  if (select count(*) from lobby_players where lobby_id = l.id) >= l.max_players then return jsonb_build_object('ok', false, 'why', 'full'); end if;
  if coalesce(array_length(l.classes, 1), 0) > 0 then
    select c2 into cid from unnest(l.classes) c2 where exists (select 1 from class_members m where m.cohort_id = c2 and m.user_id = uid) limit 1;
    if cid is null then return jsonb_build_object('ok', false, 'why', 'class'); end if;
  end if;
  select count(*) filter (where team = 'Red'), count(*) filter (where team = 'Blue') into red, blue from lobby_players where lobby_id = l.id;
  insert into lobby_players(lobby_id, user_id, team, class_id) values (l.id, uid, case when l.game <> 'team_battle' then null when red <= blue then 'Red' else 'Blue' end, cid);
  return jsonb_build_object('ok', true, 'code', l.code);
end $$;

create or replace function public.lobby_settle(p_lobby uuid) returns void
language plpgsql security definer set search_path = public as $$
declare l lobbies; m numeric; np int; n int; f numeric; wteam text; r record; best int; ans int; okc int; won boolean; v_xp int; v_gold int; v_gems int; ug int; ugm int; ux int; why text;
begin
  update lobbies set settled = true where id = p_lobby and not settled returning * into l;
  if not found then return; end if;
  n := coalesce(array_length(l.qids, 1), 0); m := game_mult(l.game);
  select count(*) into np from lobby_players where lobby_id = p_lobby;
  f := case when l.format = 'solo' then 0.5 when np <= 2 then 0.6 else 1 end;
  if l.game in ('team_battle', 'class_vs_class', 'school_vs_school') then
    select team into wteam from lobby_players where lobby_id = p_lobby and team is not null group by team
      order by (case when l.game = 'team_battle' then sum(score) else avg(score) end) desc limit 1;
  end if;
  for r in select p.user_id, p.score, p.team, rank() over (order by p.score desc) rk from lobby_players p where p.lobby_id = p_lobby loop
    select count(*), count(*) filter (where correct) into ans, okc from lobby_answers where lobby_id = p_lobby and user_id = r.user_id;
    continue when ans < 3;
    select coalesce(max(c), 0) into best from (select count(*) c from (select q_index - row_number() over (order by q_index) g from lobby_answers where lobby_id = p_lobby and user_id = r.user_id and correct) t group by g) u;
    won := case when l.format = 'solo' then r.score > bot_total(l.id, n, game_win(l.game)) when wteam is not null then r.team = wteam else (r.rk = 1 and r.score > 0) end;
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
declare uid uuid := auth.uid(); l lobbies; ids uuid[]; minp int;
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found or l.host <> uid then return jsonb_build_object('ok', false, 'why', 'host'); end if;
  if l.status <> 'waiting' then return jsonb_build_object('ok', false, 'why', 'started'); end if;
  minp := case when l.format = 'solo' then 1 else 2 end;
  if (select count(*) from lobby_players where lobby_id = l.id) < minp then return jsonb_build_object('ok', false, 'why', 'alone'); end if;
  if l.game in ('class_vs_class', 'school_vs_school') then
    if (select count(distinct coalesce(case when l.game = 'school_vs_school' then c.school end, c.name)) from lobby_players p join cohorts c on c.id = p.class_id where p.lobby_id = l.id) < 2 then return jsonb_build_object('ok', false, 'why', 'teams'); end if;
  end if;
  select array_agg(id) into ids from (
    select q.id from questions q join lessons le on le.id = q.lesson_id join modules m on m.id = le.module_id
    join question_answers qa on qa.question_id = q.id
    where q.status = 'published' and le.status = 'published' and (l.module_code is null or m.code = l.module_code)
      and length(q.stem) >= 25 and q.stem ~ '[?.:)]\s*$'
      and coalesce(q.qtype, 'mcq') = 'mcq'
      and (q.image is not null or q.stem !~* '(this|the|above|below) (image|figure|diagram|picture|slide|photo)|shown|labell?ed|arrow|_{3,}|\.\.\.|which one of these|following (is|are) (true|false) *$')
      and (select count(*) from question_options o where o.question_id = q.id) between 3 and 6
      and not exists (select 1 from question_options o where o.question_id = q.id and (length(trim(o.text)) < 2 or lower(trim(o.text)) in ('all of the above', 'none of the above', 'both a and b', 'a and b', 'all of these', 'none of these')))
      and (select count(distinct lower(trim(o.text))) from question_options o where o.question_id = q.id) = (select count(*) from question_options o where o.question_id = q.id)
    order by random() limit game_n(l.game)) t;
  if ids is null or array_length(ids, 1) < 3 then return jsonb_build_object('ok', false, 'why', 'noq'); end if;
  if l.game = 'team_battle' then
    update lobby_players set team = 'Blue' where lobby_id = l.id and team is null;
  elsif l.game = 'class_vs_class' then
    update lobby_players p set team = coalesce((select c.name from cohorts c where c.id = p.class_id), (select c.name from profiles pr join cohorts c on c.id = pr.cohort_id where pr.id = p.user_id), 'No class') where p.lobby_id = l.id;
  elsif l.game = 'school_vs_school' then
    update lobby_players p set team = coalesce((select coalesce(c.school, c.name) from cohorts c where c.id = p.class_id), (select pr.school from profiles pr where pr.id = p.user_id), 'No school') where p.lobby_id = l.id;
  end if;
  update lobbies set status = 'playing', qids = ids, started_at = now() + interval '4 seconds' where id = l.id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.lobby_state(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies; el numeric := 0; idx int := 0; within numeric := 0; n int; q jsonb := null; phase text := 'lobby'; corr uuid;
  roster jsonb; teams jsonb := null; slot numeric; win numeric; seat uuid := null; bt int := 0; bms int := 0; closed int := 0; shown uuid; opts jsonb; me lobby_players; hide boolean; prz jsonb := null;
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  select * into me from lobby_players where lobby_id = l.id and user_id = uid;
  if not found then return jsonb_build_object('ok', false, 'why', 'notin'); end if;
  perform lobby_sweep(l.id);
  select * into me from lobby_players where lobby_id = l.id and user_id = uid;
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
      select jsonb_build_object('index', idx, 'total', n, 'stem', qq.stem, 'image', qq.image, 'options', opts, 'tf', l.game = 'true_false', 'win', win,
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
  if l.format = 'solo' then
    closed := case phase when 'q' then idx when 'reveal' then idx + 1 when 'done' then n else 0 end;
    bt := bot_total(l.id, closed, win);
    if phase = 'q' then select b.ms into bms from bot_pt(l.id, idx, win) b; end if;
  end if;
  select jsonb_agg(x.j order by x.o desc, x.t) into roster from (
    select jsonb_build_object('id', p.user_id, 'name', coalesce(pr.display_name, 'Player'), 'avatar', pr.avatar, 'score', case when hide then null else p.score end, 'host', p.user_id = l.host, 'out', p.out, 'lives', p.lives, 'team', p.team,
      'answered', case when q is not null and not hide then exists (select 1 from lobby_answers a where a.lobby_id = l.id and a.user_id = p.user_id and a.q_index = (q->>'index')::int) else false end) j,
      case when hide then 0 else p.score end o, p.joined_at t
    from lobby_players p left join profiles pr on pr.id = p.user_id where p.lobby_id = l.id
    union all
    select jsonb_build_object('id', 'bot', 'name', 'Xenia Bot', 'avatar', 'bee-neura', 'score', bt, 'host', false, 'out', false, 'lives', 3, 'team', null,
      'answered', (phase = 'q' and bms / 1000.0 <= within) or phase = 'reveal'), bt, now()
    where l.format = 'solo' and phase in ('countdown', 'q', 'reveal', 'done')) x;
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
  perform lobby_sweep(l.id);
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

revoke all on function public.lobby_create(text, text, int, text, uuid[]), public.lobby_join(text), public.lobby_settle(uuid), public.lobby_answer(text, uuid, boolean, boolean), public.lobby_start(text), public.lobby_state(text) from public, anon;
grant execute on function public.lobby_create(text, text, int, text, uuid[]), public.lobby_join(text), public.lobby_answer(text, uuid, boolean, boolean), public.lobby_start(text), public.lobby_state(text) to authenticated;
