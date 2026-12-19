-- Games end the moment the result is known: nobody waits for a clock that no longer matters. Single player earns no XP.
create or replace function public.lobby_close_now(p_lobby uuid) returns void language plpgsql security definer set search_path = public as $$
declare l lobbies; el numeric; idx int; within numeric; n int;
begin
  select * into l from lobbies where id = p_lobby;
  if not found or l.status <> 'playing' then return; end if;
  n := coalesce(array_length(l.qids, 1), 0); el := extract(epoch from (now() - l.started_at)); if el < 0 then return; end if;
  idx := floor(el / game_slot(l.game))::int; within := el - idx * game_slot(l.game);
  if idx >= n or within >= game_win(l.game) - 0.3 then return; end if;
  update lobbies set started_at = started_at - make_interval(secs => (game_win(l.game) - within)::double precision) where id = l.id;
end $$;
revoke all on function public.lobby_close_now(uuid) from public, anon, authenticated;

-- Sudden Death and Survivor stop once at most one player is left (or the only player is out); the question in play still shows its answer first.
create or replace function public.lobby_wrapup(p_lobby uuid) returns void language plpgsql security definer set search_path = public as $$
declare l lobbies; el numeric; alive int; total int; n int; cur int;
begin
  select * into l from lobbies where id = p_lobby;
  if not found or l.status <> 'playing' or l.game not in ('sudden_death', 'survivor') then return; end if;
  el := extract(epoch from (now() - l.started_at)); if el < 0 then return; end if;
  select count(*) filter (where not out), count(*) into alive, total from lobby_players where lobby_id = l.id;
  if not (alive = 0 or (total >= 2 and alive <= 1)) then return; end if;
  n := coalesce(array_length(l.qids, 1), 0); cur := floor(el / game_slot(l.game))::int;
  if cur >= n then return; end if;
  if cur + 1 < n then update lobbies set qids = l.qids[1:cur + 1] where id = l.id; end if;
  perform lobby_close_now(l.id);
end $$;
revoke all on function public.lobby_wrapup(uuid) from public, anon, authenticated;

create or replace function public.lobby_sweep(p_lobby uuid) returns void language plpgsql security definer set search_path = public as $$
declare l lobbies; el numeric; k int; n int; s numeric := 0;
begin
  select * into l from lobbies where id = p_lobby;
  if not found or l.status <> 'playing' then return; end if;
  if l.game = 'sudden_death' then
    n := coalesce(array_length(l.qids, 1), 0); el := extract(epoch from (now() - l.started_at));
    if el >= 0 then
      s := game_slot(l.game); k := floor(el / s)::int;
      if el - k * s < game_win(l.game) then k := k - 1; end if;
      k := least(k, n - 1);
      if k >= 0 then
        update lobby_players p set out = true where p.lobby_id = l.id and not p.out
          and exists (select 1 from generate_series(0, k) g where not exists (select 1 from lobby_answers a where a.lobby_id = l.id and a.user_id = p.user_id and a.q_index = g));
      end if;
    end if;
  end if;
  perform lobby_wrapup(l.id);
end $$;
revoke all on function public.lobby_sweep(uuid) from public, anon, authenticated;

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
    if l.format = 'solo' then v_xp := 0; end if;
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
  perform lobby_wrapup(l.id);
  -- Everyone who is still playing has answered: close the question now instead of waiting for the clock.
  if not exists (select 1 from lobby_players p where p.lobby_id = l.id and not p.out and (l.game <> 'hot_seat' or p.user_id = uid)
      and not exists (select 1 from lobby_answers a where a.lobby_id = l.id and a.user_id = p.user_id and a.q_index = idx)) then
    perform lobby_close_now(l.id);
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- A ten second countdown, so the rules can be read before the first question.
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
  -- Sample first with the cheap tests only, then run the costly per-question tests on that small sample (19k questions made this time out).
  with cand as materialized (
    select q.id, q.stem, q.image from questions q join lessons le on le.id = q.lesson_id join modules m on m.id = le.module_id
    where q.status = 'published' and le.status = 'published' and (l.module_code is null or m.code = l.module_code)
      and length(q.stem) >= 25 and q.stem ~ '[?.:)]\s*$' and coalesce(q.qtype, 'mcq') = 'mcq'
      and (q.image is not null or q.stem !~* '(this|the|above|below) (image|figure|diagram|picture|slide|photo)|shown|labell?ed|arrow|_{3,}|\.\.\.|which one of these|following (is|are) (true|false) *$')
    order by random() limit 300)
  select array_agg(id) into ids from (
    select c.id from cand c
    join (select question_id, count(*) n, count(distinct lower(trim(text))) nd, bool_or(length(trim(text)) < 2 or lower(trim(text)) in ('all of the above', 'none of the above', 'both a and b', 'a and b', 'all of these', 'none of these')) bad
          from question_options where question_id in (select id from cand) group by question_id) o on o.question_id = c.id
    join question_answers qa on qa.question_id = c.id
    where o.n between 3 and 6 and o.nd = o.n and not o.bad
    order by random() limit game_n(l.game)) t;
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
end $$;
