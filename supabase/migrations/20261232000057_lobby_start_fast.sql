-- lobby_start timed out on the full question bank: sample cheaply first, then test the sample.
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
  update lobbies set status = 'playing', qids = ids, started_at = now() + interval '4 seconds' where id = l.id;
  return jsonb_build_object('ok', true);
end $$;

-- Single player can play any game against the computer.
create or replace function public.lobby_create(p_game text, p_module text, p_max int default 40, p_format text default 'ffa', p_classes uuid[] default '{}') returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c text; i int; l uuid; mx int; g text := coalesce(nullif(p_game, ''), 'quick_quiz'); f text := coalesce(nullif(p_format, ''), 'ffa'); cl uuid[] := '{}'; mine uuid;
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'auth'); end if;
  if (select count(*) from lobbies where host = uid and created_at > now() - interval '1 hour') >= 10 then return jsonb_build_object('ok', false, 'why', 'slow'); end if;
  mx := greatest(2, least(200, coalesce(p_max, 40)));
  if f = 'duel' then mx := 2; end if;
  if f = 'solo' then mx := 2; if g in ('class_vs_class', 'school_vs_school', 'team_battle') then g := 'quick_quiz'; end if; end if;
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
