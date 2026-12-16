-- Streak bonus XP at quiz finish: 5 / 10 / 15 / 20 correct in a row (3 / 7 / 12 / 20 XP). The streak resets on a wrong answer, and after 20.
-- Goes through _award, so the daily cap still applies. Patches quiz_finish in place.
create or replace function public._streak_bonus(p_uid uuid, p_course uuid, p_lesson uuid, p_since timestamptz, p_attempt uuid)
returns integer language plpgsql security definer set search_path = public as $$
declare r record; run int := 0; tot int := 0; n int := 0; amt int;
begin
  for r in select correct from answer_log where user_id = p_uid and lesson_id = p_lesson and created_at >= p_since order by created_at, id loop
    if r.correct then
      run := run + 1;
      if run in (5, 10, 15, 20) then
        amt := case run when 5 then 3 when 10 then 7 when 15 then 12 else 20 end;
        n := n + 1;
        tot := tot + public._award(p_uid, p_course, amt, 'streak_' || run, 'lesson', p_lesson, 'streak:' || p_attempt || ':' || n);
        if run = 20 then run := 0; end if;
      end if;
    else run := 0; end if;
  end loop;
  return tot;
end $$;
revoke execute on function public._streak_bonus(uuid, uuid, uuid, timestamptz, uuid) from public, anon, authenticated;
-- In quiz_finish, after "update quiz_attempts set score = v_score, total = v_total where id = v_attempt;" add:
--   v_xp := v_xp + public._streak_bonus(uid, v_course, p_lesson, s.started_at, v_attempt);
