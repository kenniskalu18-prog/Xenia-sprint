-- Lobby question pool: only complete, self-contained multiple-choice questions (3 to 6 options, no picture references, no blanks).
-- lobby_start is replaced by the version below; lobby_awards gives per-player stats for the results screen.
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
      and length(q.stem) >= 25 and q.stem !~* '(this|the|above|below) (image|figure|diagram|picture|slide|photo)|shown|labell?ed|arrow|_{3,}|\.\.\.'
      and (select count(*) from question_options o where o.question_id = q.id) between 3 and 6
      and not exists (select 1 from question_options o where o.question_id = q.id and length(trim(o.text)) < 2)
    order by random() limit game_n(l.game)) t;
  if ids is null or array_length(ids, 1) < 3 then return jsonb_build_object('ok', false, 'why', 'noq'); end if;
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

create or replace function public.lobby_awards(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare l lobbies;
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found or l.status <> 'done' or not exists (select 1 from lobby_players where lobby_id = l.id and user_id = auth.uid()) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', p.user_id, 'name', coalesce(pr.display_name, 'Player'), 'avatar', pr.avatar, 'score', p.score, 'team', p.team,
      'answered', s.n, 'correct', s.c, 'avgms', s.ms, 'prize', p.prize) order by p.score desc, p.joined_at)
    from lobby_players p left join profiles pr on pr.id = p.user_id
    left join lateral (select count(*) n, count(*) filter (where correct) c, coalesce(round(avg(ms) filter (where correct)), 0) ms from lobby_answers a where a.lobby_id = l.id and a.user_id = p.user_id) s on true
    where p.lobby_id = l.id), '[]'::jsonb);
end $$;
revoke all on function public.lobby_awards(text), public.lobby_start(text) from public, anon;
grant execute on function public.lobby_awards(text), public.lobby_start(text) to authenticated;
