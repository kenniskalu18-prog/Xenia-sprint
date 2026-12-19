-- Classes belong to a school. Class and school games are played between classes picked by the host; only members of those classes can join.
alter table public.cohorts add column if not exists school text check (school is null or char_length(school) between 2 and 80);
alter table public.lobbies add column if not exists classes uuid[] not null default '{}';
alter table public.lobby_players add column if not exists class_id uuid references public.cohorts(id) on delete set null;
update public.cohorts c set school = p.school from public.profiles p where p.id = c.owner_id and c.school is null and p.school is not null;

drop function if exists public.create_class(text, text, boolean);
create or replace function public.create_class(p_name text, p_code text, p_approval boolean, p_school text default null)
returns uuid language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); cid uuid; c text := upper(regexp_replace(trim(p_code),'\s+','','g')); sc text := nullif(trim(coalesce(p_school, '')), '');
begin
  if uid is null then raise exception 'not signed in'; end if;
  if length(trim(p_name)) < 2 then raise exception 'Give the class a name'; end if;
  if sc is not null and char_length(sc) not between 2 and 80 then raise exception 'Pick the school this class belongs to'; end if;
  if c !~ '^[A-Z0-9_.!@#$%&*+=-]{4,20}$' then raise exception 'Code must be 4 to 20 letters, numbers or symbols'; end if;
  if exists (select 1 from invite_codes where upper(code)=c) then raise exception 'That code is taken, try another'; end if;
  if exists (select 1 from cohorts where lower(name)=lower(trim(p_name))) then raise exception 'That class name is taken'; end if;
  if (select count(*) from cohorts where owner_id=uid) >= 5 then raise exception 'You can run up to 5 classes'; end if;
  insert into cohorts(name, level, owner_id, join_mode, school) values (trim(p_name), 'custom', uid, case when p_approval then 'approval' else 'open' end, sc) returning id into cid;
  insert into invite_codes(code, cohort_id, active, created_by) values (c, cid, true, uid);
  insert into class_members(user_id, cohort_id) values (uid, cid) on conflict do nothing;
  update profiles set cohort_id = cid where id = uid and cohort_id is null;
  return cid;
end $$;
grant execute on function public.create_class(text, text, boolean, text) to authenticated;

create or replace function public.class_set_school(p_cohort uuid, p_school text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare sc text := nullif(trim(coalesce(p_school, '')), '');
begin
  if not _owns(p_cohort) then raise exception 'not allowed'; end if;
  if sc is not null and char_length(sc) not between 2 and 80 then raise exception 'Pick the school this class belongs to'; end if;
  update cohorts set school = sc where id = p_cohort;
end $$;
grant execute on function public.class_set_school(uuid, text) to authenticated;

create or replace function public.my_classes()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'avatar',c.avatar,'join_mode',c.join_mode,'school',c.school,'owner', c.owner_id = auth.uid(), 'active', c.id = (select cohort_id from profiles where id = auth.uid()),
    'members',(select count(*) from class_members m where m.cohort_id=c.id),
    'pending',case when c.owner_id = auth.uid() then (select count(*) from join_requests j where j.cohort_id=c.id and j.status='pending') else 0 end,
    'code',case when c.owner_id = auth.uid() then (select i.code from invite_codes i where i.cohort_id=c.id and i.active order by i.created_at desc limit 1) else null end) order by c.created_at),'[]'::jsonb)
  from cohorts c where c.owner_id = auth.uid() or exists (select 1 from class_members m where m.cohort_id = c.id and m.user_id = auth.uid())
$$;

-- Classes that can take part in a class or school game: name, school and size only.
create or replace function public.lobby_classes(p_q text default '') returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'school', x.school, 'members', x.n, 'mine', x.mine) order by x.mine desc, x.school, x.name), '[]'::jsonb) from (
    select c.id, c.name, c.school, (select count(*) from class_members m where m.cohort_id = c.id) n,
      (c.owner_id = auth.uid() or exists (select 1 from class_members m where m.cohort_id = c.id and m.user_id = auth.uid())) mine
    from cohorts c where auth.uid() is not null and c.school is not null
      and (coalesce(p_q, '') = '' or c.name ilike '%' || p_q || '%' or c.school ilike '%' || p_q || '%')
    order by 5 desc, c.school, c.name limit 120) x
$$;
grant execute on function public.lobby_classes(text) to authenticated;

drop function if exists public.lobby_create(text, text, int, text);
create or replace function public.lobby_create(p_game text, p_module text, p_max int default 40, p_format text default 'ffa', p_classes uuid[] default '{}') returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c text; i int; l uuid; mx int; g text := coalesce(nullif(p_game, ''), 'quick_quiz'); f text := coalesce(nullif(p_format, ''), 'ffa'); cl uuid[] := '{}'; mine uuid;
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'auth'); end if;
  if (select count(*) from lobbies where host = uid and created_at > now() - interval '1 hour') >= 10 then return jsonb_build_object('ok', false, 'why', 'slow'); end if;
  mx := greatest(2, least(200, coalesce(p_max, 40)));
  if f = 'duel' then mx := 2; end if;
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
grant execute on function public.lobby_create(text, text, int, text, uuid[]) to authenticated;

create or replace function public.lobby_join(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies; red int; blue int; cid uuid;
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'auth'); end if;
  select * into l from lobbies where code = upper(trim(p_code));
  if not found then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  if exists (select 1 from lobby_players where lobby_id = l.id and user_id = uid) then return jsonb_build_object('ok', true, 'code', l.code); end if;
  if l.status <> 'waiting' then return jsonb_build_object('ok', false, 'why', 'started'); end if;
  if (select count(*) from lobby_players where lobby_id = l.id) >= l.max_players then return jsonb_build_object('ok', false, 'why', 'full'); end if;
  if coalesce(array_length(l.classes, 1), 0) > 0 then
    select c2 into cid from unnest(l.classes) c2 where exists (select 1 from class_members m where m.cohort_id = c2 and m.user_id = uid) limit 1;
    if cid is null then return jsonb_build_object('ok', false, 'why', 'class'); end if;
  end if;
  select count(*) filter (where team = 'Red'), count(*) filter (where team = 'Blue') into red, blue from lobby_players where lobby_id = l.id;
  insert into lobby_players(lobby_id, user_id, team, class_id) values (l.id, uid, case when l.game <> 'team_battle' then null when red <= blue then 'Red' else 'Blue' end, cid);
  return jsonb_build_object('ok', true, 'code', l.code);
end $$;

-- People the host can invite. For a class or school game: the members of the picked classes, grouped by class.
drop function if exists public.lobby_invitables();
create or replace function public.lobby_invitables(p_code text default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare l lobbies; out jsonb;
begin
  if p_code is not null then select * into l from lobbies where code = upper(trim(p_code)); end if;
  if l.id is not null and l.host = auth.uid() and coalesce(array_length(l.classes, 1), 0) > 0 then
    select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.display_name, 'avatar', p.avatar, 'tag', c.name) order by c.name, p.display_name), '[]'::jsonb) into out
    from class_members m join cohorts c on c.id = m.cohort_id join profiles p on p.id = m.user_id
    where m.cohort_id = any(l.classes) and p.id <> auth.uid() and not exists (select 1 from lobby_players lp where lp.lobby_id = l.id and lp.user_id = p.id);
    return out;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'name', x.display_name, 'avatar', x.avatar, 'tag', x.tag) order by x.tag, x.display_name), '[]'::jsonb) into out from (
    select p.id, p.display_name, p.avatar, 'My class' tag from profiles p where p.cohort_id is not null and p.cohort_id = (select cohort_id from profiles where id = auth.uid()) and p.id <> auth.uid()
    union
    select p.id, p.display_name, p.avatar, 'Following' from follows f join profiles p on p.id = f.followee where f.follower = auth.uid()
      and not exists (select 1 from profiles m where m.id = auth.uid() and m.cohort_id is not null and m.cohort_id = p.cohort_id)
    limit 400) x;
  return out;
end $$;
grant execute on function public.lobby_invitables(text) to authenticated;

create or replace function public.lobby_start(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l lobbies; ids uuid[];
begin
  select * into l from lobbies where code = upper(trim(p_code));
  if not found or l.host <> uid then return jsonb_build_object('ok', false, 'why', 'host'); end if;
  if l.status <> 'waiting' then return jsonb_build_object('ok', false, 'why', 'started'); end if;
  if (select count(*) from lobby_players where lobby_id = l.id) < 2 then return jsonb_build_object('ok', false, 'why', 'alone'); end if;
  if l.game in ('class_vs_class', 'school_vs_school') then
    if (select count(distinct coalesce(case when l.game = 'school_vs_school' then c.school end, c.name)) from lobby_players p join cohorts c on c.id = p.class_id where p.lobby_id = l.id) < 2 then return jsonb_build_object('ok', false, 'why', 'teams'); end if;
  end if;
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
    update lobby_players p set team = coalesce((select c.name from cohorts c where c.id = p.class_id), (select c.name from profiles pr join cohorts c on c.id = pr.cohort_id where pr.id = p.user_id), 'No class') where p.lobby_id = l.id;
  elsif l.game = 'school_vs_school' then
    update lobby_players p set team = coalesce((select coalesce(c.school, c.name) from cohorts c where c.id = p.class_id), (select pr.school from profiles pr where pr.id = p.user_id), 'No school') where p.lobby_id = l.id;
  end if;
  update lobbies set status = 'playing', qids = ids, started_at = now() + interval '4 seconds' where id = l.id;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.lobby_start(text) from public, anon;
grant execute on function public.lobby_start(text) to authenticated;
