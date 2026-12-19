-- Public profiles like Duolingo: private accounts, block, report, weekly chart data.
alter table public.profiles add column if not exists is_private boolean not null default false;
create table if not exists public.user_blocks (blocker uuid not null references auth.users(id) on delete cascade, blocked uuid not null references auth.users(id) on delete cascade, created_at timestamptz not null default now(), primary key (blocker, blocked));
alter table public.user_blocks enable row level security;
create table if not exists public.user_reports (id uuid primary key default gen_random_uuid(), reporter uuid not null references auth.users(id) on delete cascade, reported uuid not null references auth.users(id) on delete cascade, reason text not null default '', created_at timestamptz not null default now(), resolved boolean not null default false);
alter table public.user_reports enable row level security;
create policy "staff read user reports" on public.user_reports for select using (public.is_staff());

create or replace function public._week_xp(p_user uuid) returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(coalesce((select sum(a.amount) from xp_events a where a.user_id = p_user and (a.created_at at time zone 'UTC')::date = d.day), 0)::int order by d.day), '[]'::jsonb)
  from (select ((date_trunc('week', now() + interval '1 day') - interval '1 day')::date + g) as day from generate_series(0, 6) g) d
$$;

create or replace function public.person_profile(p_username text) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me uuid := auth.uid(); r profiles; base jsonb; cur int; best int; tier int; lrn jsonb; crs jsonb; bdg jsonb; totalxp int; myweek jsonb;
begin
  if me is null then return null; end if;
  select * into r from profiles where lower(username) = lower(trim(coalesce(p_username, '')));
  if r.id is null or coalesce(r.status, 'active') <> 'active' then return null; end if;
  base := jsonb_build_object('id', r.id, 'name', r.display_name, 'avatar', r.avatar, 'username', r.username, 'joined', r.created_at, 'me', r.id = me, 'private', r.is_private,
    'followers', (select count(*) from follows where followee = r.id), 'following', (select count(*) from follows where follower = r.id),
    'i_follow', exists (select 1 from follows where follower = me and followee = r.id),
    'i_blocked', exists (select 1 from user_blocks where blocker = me and blocked = r.id));
  if r.id <> me and (r.is_private or exists (select 1 from user_blocks where blocker = r.id and blocked = me)) and not public.is_staff() then return base || jsonb_build_object('locked', true); end if;
  select c.cur, c.best into cur, best from public._streak_cur(r.id, current_date) c;
  select ls.tier into tier from league_state ls where ls.user_id = r.id;
  select coalesce(sum(amount), 0)::int into totalxp from xp_events where user_id = r.id;
  select jsonb_build_object('code', m.code, 'title', m.title) into lrn from lesson_progress lp join lessons l on l.id = lp.lesson_id join modules m on m.id = l.module_id where lp.user_id = r.id order by lp.completed_at desc limit 1;
  select coalesce(jsonb_agg(c.title order by c.position), '[]'::jsonb) into crs from course_enrollments ce join courses c on c.id = ce.course_id where ce.user_id = r.id;
  select coalesce(jsonb_agg(jsonb_build_object('code', ua.code, 'name', a.name) order by ua.earned_at desc), '[]'::jsonb) into bdg from user_achievements ua join achievements a on a.code = ua.code where ua.user_id = r.id;
  return base || jsonb_build_object('streak', coalesce(cur, 0), 'best', coalesce(best, 0), 'tier', coalesce(tier, 0), 'xp', totalxp, 'week', public._week_xp(r.id), 'my_week', public._week_xp(me),
    'learning', lrn, 'courses', crs, 'badges', bdg);
end $$;

create or replace function public.block_user(p_uid uuid, p_on boolean default true) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null or p_uid = me then return; end if;
  if p_on then
    insert into user_blocks (blocker, blocked) values (me, p_uid) on conflict do nothing;
    delete from follows where (follower = me and followee = p_uid) or (follower = p_uid and followee = me);
  else delete from user_blocks where blocker = me and blocked = p_uid; end if;
end $$;

create or replace function public.report_user(p_uid uuid, p_reason text default '') returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or p_uid = auth.uid() then return; end if;
  insert into user_reports (reporter, reported, reason) values (auth.uid(), p_uid, left(coalesce(p_reason, ''), 500));
end $$;

create or replace function public.league_board() returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); t int; ws timestamptz := public.week_start();
begin
  if uid is null then return '[]'::jsonb; end if;
  perform public.league_enrol(uid);
  select tier into t from league_state where user_id = uid;
  return coalesce((select jsonb_agg(jsonb_build_object('rank', rk, 'name', display_name, 'username', username, 'avatar', avatar, 'xp', xp, 'is_me', is_me, 'status', mood) order by rk)
    from (select row_number() over (order by xp desc, display_name) rk, * from (
      select p.display_name, p.username, p.avatar, p.mood, s.user_id = uid is_me,
        coalesce((select sum(a.amount) from xp_events a where a.user_id = s.user_id and a.created_at >= ws), 0)::int xp
      from league_state s join profiles p on p.id = s.user_id
      where s.tier = t and (s.user_id = uid or coalesce(p.show_on_leaderboards, true))) q) r), '[]'::jsonb);
end $$;

revoke all on function public.person_profile(text), public.block_user(uuid, boolean), public.report_user(uuid, text), public._week_xp(uuid) from public, anon;
grant execute on function public.person_profile(text), public.block_user(uuid, boolean), public.report_user(uuid, text) to authenticated;

-- Following refuses private accounts and blocked pairs.
create or replace function public.follow_user(p_user uuid, p_on boolean) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid();
begin
  if uid is null or p_user = uid then return jsonb_build_object('ok', false); end if;
  if p_on then
    if exists (select 1 from profiles where id = p_user and is_private) or exists (select 1 from user_blocks where (blocker = p_user and blocked = uid) or (blocker = uid and blocked = p_user)) then return jsonb_build_object('ok', false); end if;
    insert into follows(follower, followee) values (uid, p_user) on conflict do nothing;
  else delete from follows where follower = uid and followee = p_user; end if;
  return jsonb_build_object('ok', true);
end $$;
