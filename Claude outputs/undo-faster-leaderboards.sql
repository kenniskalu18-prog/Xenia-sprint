-- Puts back the two functions as they were on the live database on 2 January 2027.
create or replace function public._ranks(p_lo timestamptz, p_hi timestamptz)
returns table(user_id uuid, xp integer, answered integer, accuracy numeric, secs numeric, score numeric)
language sql stable security definer set search_path to 'public' as $$
  with x as (select e.user_id, sum(e.amount)::int xp from xp_events e join profiles me on me.id = e.user_id and coalesce(me.track,'mbbs') = e.track where e.created_at >= p_lo and e.created_at < p_hi group by 1 having sum(e.amount) > 0),
  f as (select distinct on (l.user_id, l.question_id) l.user_id, l.correct, l.created_at, least(l.ms, q.time_limit * 1000)::numeric ms, q.time_limit * 1000 lim
          from answer_log l join questions q on q.id = l.question_id where l.user_id in (select x.user_id from x) order by l.user_id, l.question_id, l.id),
  a as (select f.user_id, count(*)::int n, avg(f.correct::int) acc, avg(f.ms) / 1000 secs
          from f where f.created_at >= p_lo and f.created_at < p_hi group by 1)
  -- Plain XP is the score on every board. Accuracy and speed are shown, but no longer change the ranking.
  select x.user_id, x.xp, coalesce(a.n, 0), round(a.acc * 100), round(a.secs, 1), x.xp::numeric
  from x left join a on a.user_id = x.user_id $$;

create or replace function public.month_board() returns jsonb language sql stable security definer set search_path to 'public' as $$
  with k as (select * from _ranks(date_trunc('month', now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos', now() + interval '1 second')),
  r as (select row_number() over (order by k.score desc nulls last, k.xp desc nulls last, k.secs asc nulls last, p.display_name, p.id) rk,
      p.display_name, p.username, p.avatar, case when p.show_school then p.school end school, coalesce(s.tier, 0) tier, coalesce(k.xp, 0) xp, k.score, k.accuracy, k.secs, p.id = auth.uid() is_me, (public._sees_boards() and not coalesce(p.show_on_general, true)) hidden
    from profiles p left join k on k.user_id = p.id left join league_state s on s.user_id = p.id
    where p.status = 'active' and coalesce(p.track,'mbbs') = public.my_track() and ((coalesce(p.show_on_general, true) or public._sees_boards() or p.id = auth.uid()) and (p.display_name !~ '^Scholar-[0-9a-f]{5}$' or p.id = auth.uid())))
  select case when auth.uid() is null then '[]'::jsonb else coalesce((select jsonb_agg(jsonb_build_object('rank', rk, 'name', display_name, 'username', username, 'avatar', avatar, 'tier', tier, 'school', school, 'xp', xp, 'score', score, 'accuracy', accuracy, 'secs', secs, 'is_me', is_me, 'hidden', hidden) order by rk)
    from r where rk <= 200 or is_me or public._sees_boards()), '[]'::jsonb) end $$;
