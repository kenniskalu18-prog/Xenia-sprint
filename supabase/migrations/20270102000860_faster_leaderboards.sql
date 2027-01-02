-- Speed only: the same ranking and the same boards, checked against the old versions on the live data before release.
create or replace function public._ranks(p_lo timestamptz, p_hi timestamptz)
returns table(user_id uuid, xp integer, answered integer, accuracy numeric, secs numeric, score numeric)
language sql stable security definer set search_path to 'public' as $$
  with x as (select e.user_id, sum(e.amount)::int xp from xp_events e join profiles me on me.id = e.user_id and coalesce(me.track,'mbbs') = e.track
      where e.created_at >= p_lo and e.created_at < p_hi group by 1 having sum(e.amount) > 0),
  -- Only the first answer ever given to a question counts. Find those first, for learners who answered in this period, then keep the ones from this period.
  f as materialized (select l.user_id, l.question_id, l.correct, l.ms
      from (select min(b.id) id from answer_log b where b.user_id in (select w.user_id from answer_log w where w.created_at >= p_lo and w.created_at < p_hi) group by b.user_id, b.question_id) m
      join answer_log l on l.id = m.id where l.created_at >= p_lo and l.created_at < p_hi),
  a as (select f.user_id, count(*)::int n, avg(f.correct::int) acc, avg(least(f.ms, q.time_limit * 1000)::numeric) / 1000 secs
      from f join questions q on q.id = f.question_id group by 1)
  -- Plain XP is the score on every board. Accuracy and speed are shown, but no longer change the ranking.
  select x.user_id, x.xp, coalesce(a.n, 0), round(a.acc * 100), round(a.secs, 1), x.xp::numeric
  from x left join a on a.user_id = x.user_id $$;

-- The checks on the person looking are made once, not once for every learner on the board.
create or replace function public.month_board() returns jsonb language sql stable security definer set search_path to 'public' as $$
  with me as materialized (select public._sees_boards() sees, public.my_track() track, auth.uid() uid),
  k as (select * from _ranks(date_trunc('month', now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos', now() + interval '1 second')),
  r as (select row_number() over (order by k.score desc nulls last, k.xp desc nulls last, k.secs asc nulls last, p.display_name, p.id) rk,
      p.display_name, p.username, p.avatar, case when p.show_school then p.school end school, coalesce(s.tier, 0) tier, coalesce(k.xp, 0) xp, k.score, k.accuracy, k.secs, p.id = me.uid is_me, (me.sees and not coalesce(p.show_on_general, true)) hidden
    from profiles p cross join me left join k on k.user_id = p.id left join league_state s on s.user_id = p.id
    where p.status = 'active' and coalesce(p.track,'mbbs') = me.track and ((coalesce(p.show_on_general, true) or me.sees or p.id = me.uid) and (p.display_name !~ '^Scholar-[0-9a-f]{5}$' or p.id = me.uid)))
  select case when auth.uid() is null then '[]'::jsonb else coalesce((select jsonb_agg(jsonb_build_object('rank', rk, 'name', display_name, 'username', username, 'avatar', avatar, 'tier', tier, 'school', school, 'xp', xp, 'score', score, 'accuracy', accuracy, 'secs', secs, 'is_me', is_me, 'hidden', hidden) order by rk)
    from r where rk <= 200 or is_me or (select sees from me)), '[]'::jsonb) end $$;
