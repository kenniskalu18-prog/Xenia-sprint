-- Lobby pool: stems must read as finished questions (end with ? . : or )), options must be distinct and not "all/none of the above".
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
      and length(q.stem) >= 25 and q.stem ~ '[?.:)]\s*$'
      and q.stem !~* '(this|the|above|below) (image|figure|diagram|picture|slide|photo)|shown|labell?ed|arrow|_{3,}|\.\.\.|which one of these|following (is|are) (true|false) *$'
      and (select count(*) from question_options o where o.question_id = q.id) between 3 and 6
      and not exists (select 1 from question_options o where o.question_id = q.id and (length(trim(o.text)) < 2 or lower(trim(o.text)) in ('all of the above', 'none of the above', 'both a and b', 'a and b', 'all of these', 'none of these')))
      and (select count(distinct lower(trim(o.text))) from question_options o where o.question_id = q.id) = (select count(*) from question_options o where o.question_id = q.id)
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
revoke all on function public.lobby_start(text) from public, anon;
grant execute on function public.lobby_start(text) to authenticated;
