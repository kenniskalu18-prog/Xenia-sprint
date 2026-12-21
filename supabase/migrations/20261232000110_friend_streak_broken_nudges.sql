-- Friend streaks: broken-streak state, nudges, and daily reminders to both friends.
create table if not exists public.friend_streak_seen (
  user_id uuid not null references public.profiles(id) on delete cascade,
  friend_id uuid not null references public.profiles(id) on delete cascade,
  last_day date not null,
  primary key (user_id, friend_id, last_day)
);
alter table public.friend_streak_seen enable row level security;

-- One pair: current run, the most recent broken run (2+ days), and who has done today.
create or replace function public._fs_pair(a uuid, b uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  with d as (
    select e.user_id, (e.created_at at time zone 'Africa/Lagos')::date as day
    from xp_events e where e.user_id in (a, b) and e.created_at > now() - interval '400 days' group by 1, 2
  ), c as (
    select x.day from d x join d y on y.day = x.day and y.user_id = b where x.user_id = a
  ), t as (select (now() at time zone 'Africa/Lagos')::date as t),
  isl as (select day, day - (row_number() over (order by day))::int as g from c),
  runs as (select min(day) s, max(day) e, count(*)::int n from isl group by g),
  cur as (select n from runs, t where e >= t.t - 1 order by e desc limit 1),
  brk as (select n, e from runs, t where e < t.t - 1 and n >= 2 order by e desc limit 1)
  select jsonb_build_object(
    'streak', coalesce((select n from cur), 0),
    'broken', coalesce((select n from brk), 0),
    'broken_last', (select e from brk),
    'a_today', exists (select 1 from d, t where d.user_id = a and d.day = t.t),
    'b_today', exists (select 1 from d, t where d.user_id = b and d.day = t.t)
  );
$$;

create or replace function public.friend_streaks() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); out jsonb;
begin
  if uid is null then raise exception 'not signed in'; end if;
  with fr as (
    select f.followee as fid from follows f join follows b on b.follower = f.followee and b.followee = f.follower where f.follower = uid
  ), info as (
    select fr.fid, _fs_pair(uid, fr.fid) as j from fr
  )
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', p.id, 'name', p.display_name, 'avatar', p.avatar, 'username', p.username,
      'streak', (i.j->>'streak')::int,
      'me_today', (i.j->>'a_today')::boolean, 'they_today', (i.j->>'b_today')::boolean,
      'broken', case when exists (select 1 from friend_streak_seen s where s.user_id = uid and s.friend_id = p.id and s.last_day = (i.j->>'broken_last')::date) then 0 else (i.j->>'broken')::int end
    ) order by (i.j->>'streak')::int desc, p.display_name), '[]'::jsonb) into out
  from info i join profiles p on p.id = i.fid;
  return out;
end $$;

create or replace function public.friend_streak_with(p_user uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce((_fs_pair(auth.uid(), p_user)->>'streak')::int, 0);
$$;

-- The broken-streak pop-up has been seen: do not show it again for that run.
create or replace function public.friend_streak_ack(p_friend uuid) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l date;
begin
  if uid is null then return; end if;
  l := (_fs_pair(uid, p_friend)->>'broken_last')::date;
  if l is not null then insert into friend_streak_seen(user_id, friend_id, last_day) values (uid, p_friend, l) on conflict do nothing; end if;
end $$;

-- Nudge a friend whose day is still open. One nudge per friend every two hours.
create or replace function public.friend_nudge(p_friend uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); nm text; j jsonb;
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'Sign in first'); end if;
  if not exists (select 1 from follows a join follows b on b.follower = a.followee and b.followee = a.follower where a.follower = uid and a.followee = p_friend) then
    return jsonb_build_object('ok', false, 'why', 'You are not friends');
  end if;
  if exists (select 1 from user_blocks b where (b.blocker = p_friend and b.blocked = uid) or (b.blocker = uid and b.blocked = p_friend)) then return jsonb_build_object('ok', false, 'why', 'Not available'); end if;
  j := _fs_pair(p_friend, uid);
  if (j->>'a_today')::boolean then return jsonb_build_object('ok', false, 'why', 'They have already done their day'); end if;
  if exists (select 1 from notifications where user_id = p_friend and actor_id = uid and kind = 'streak_nudge' and created_at > now() - interval '2 hours') then
    return jsonb_build_object('ok', false, 'why', 'You nudged them a moment ago');
  end if;
  select display_name into nm from profiles where id = uid;
  insert into notifications(user_id, kind, title, body, link, actor_id)
    values (p_friend, 'streak_nudge', coalesce(nm, 'A friend') || ' nudged you', case when (j->>'streak')::int > 0 then 'Do your day to keep your ' || (j->>'streak') || '-day Friend Streak alive.' else 'Do your day and start a Friend Streak together.' end, '/streak', uid);
  return jsonb_build_object('ok', true);
end $$;

-- Daily reminders: when exactly one friend has done their day, both are told. Runs from pg_cron.
create or replace function public._fs_remind(slot text) returns int
language plpgsql security definer set search_path = public as $$
declare r record; j jsonb; n int := 0; dkey text := to_char((now() at time zone 'Africa/Lagos')::date, 'YYYYMMDD'); doer uuid; waiter uuid; dn text; wn text; rf text;
begin
  for r in select f.follower as a, f.followee as b from follows f join follows g on g.follower = f.followee and g.followee = f.follower where f.follower < f.followee loop
    j := _fs_pair(r.a, r.b);
    if (j->>'streak')::int < 1 or (j->>'a_today')::boolean = (j->>'b_today')::boolean then continue; end if;
    if (j->>'a_today')::boolean then doer := r.a; waiter := r.b; else doer := r.b; waiter := r.a; end if;
    rf := 'fsr:' || dkey || ':' || slot || ':' || r.a || ':' || r.b;
    if exists (select 1 from notifications where ref = rf and kind = 'streak_remind') then continue; end if;
    select display_name into dn from profiles where id = doer;
    select display_name into wn from profiles where id = waiter;
    insert into notifications(user_id, kind, title, body, link, actor_id, ref) values
      (waiter, 'streak_remind', 'Your Friend Streak with ' || coalesce(dn, 'a friend') || ' is about to break', coalesce(dn, 'They') || ' has done their day. Do yours before midnight to keep the ' || (j->>'streak') || '-day streak.', '/streak', doer, rf),
      (doer, 'streak_remind', coalesce(wn, 'Your friend') || ' has not done their day yet', 'Nudge them so your ' || (j->>'streak') || '-day Friend Streak does not break.', '/streak', waiter, rf);
    n := n + 2;
  end loop;
  return n;
end $$;
revoke all on function public._fs_remind(text), public._fs_pair(uuid, uuid) from public, anon, authenticated;
grant execute on function public.friend_streaks(), public.friend_streak_with(uuid), public.friend_streak_ack(uuid), public.friend_nudge(uuid) to authenticated;

select cron.schedule('friend-streak-remind-evening', '0 16 * * *', $$select public._fs_remind('a')$$);
select cron.schedule('friend-streak-remind-late', '0 21 * * *', $$select public._fs_remind('b')$$);

-- Study partners: when one has ticked a session today and the other has not, both are reminded. A nudge button uses partner_nudge.
create or replace function public._sp_remind(slot text) returns int
language plpgsql security definer set search_path = public as $$
declare r record; n int := 0; dkey text := to_char(current_date, 'YYYYMMDD'); ta boolean; tb boolean; dn text; wn text; rf text;
begin
  for r in select * from study_partners where status = 'active' loop
    ta := exists (select 1 from partner_ticks where partner_id = r.id and user_id = r.a and day = current_date);
    tb := exists (select 1 from partner_ticks where partner_id = r.id and user_id = r.b and day = current_date);
    if ta = tb then continue; end if;
    rf := 'spr:' || dkey || ':' || slot || ':' || r.id;
    if exists (select 1 from notifications where ref = rf and kind = 'partner_remind') then continue; end if;
    select display_name into dn from profiles where id = case when ta then r.a else r.b end;
    select display_name into wn from profiles where id = case when ta then r.b else r.a end;
    insert into notifications(user_id, kind, title, body, link, actor_id, ref) values
      (case when ta then r.b else r.a end, 'partner_remind', coalesce(dn, 'Your partner') || ' has studied today', 'Tick off a session so you keep up together.', '/planner/partners', case when ta then r.a else r.b end, rf),
      (case when ta then r.a else r.b end, 'partner_remind', coalesce(wn, 'Your partner') || ' has not studied yet', 'Nudge them to do today''s session.', '/planner/partners', case when ta then r.b else r.a end, rf);
    n := n + 2;
  end loop;
  return n;
end $$;
revoke all on function public._sp_remind(text) from public, anon, authenticated;

create or replace function public.partner_nudge(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); r study_partners%rowtype; other uuid; nm text;
begin
  select * into r from study_partners where id = p_id and status = 'active' and (a = me or b = me);
  if not found then return jsonb_build_object('ok', false, 'why', 'Not found'); end if;
  other := case when r.a = me then r.b else r.a end;
  if exists (select 1 from partner_ticks where partner_id = p_id and user_id = other and day = current_date) then return jsonb_build_object('ok', false, 'why', 'They have already studied today'); end if;
  if exists (select 1 from notifications where user_id = other and actor_id = me and kind = 'partner_nudge' and created_at > now() - interval '2 hours') then return jsonb_build_object('ok', false, 'why', 'You nudged them a moment ago'); end if;
  select display_name into nm from profiles where id = me;
  insert into notifications(user_id, kind, title, body, link, actor_id) values (other, 'partner_nudge', coalesce(nm, 'Your partner') || ' nudged you', 'Time for today''s study session.', '/planner/partners', me);
  return jsonb_build_object('ok', true);
end $$;
grant execute on function public.partner_nudge(uuid) to authenticated;

select cron.schedule('partner-remind-evening', '0 16 * * *', $$select public._sp_remind('a')$$);
select cron.schedule('partner-remind-late', '0 21 * * *', $$select public._sp_remind('b')$$);
