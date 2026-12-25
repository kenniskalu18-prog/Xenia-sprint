-- 1) Finishing a lesson always pays its lesson XP (and the unit bonus), whichever attempt passed it.
--    Before, only a pass on the very first run paid; a learner who passed on the second run got the lesson but no XP.
--    The award is still once per lesson (idempotent), so replaying never pays twice.
do $$
declare d text;
begin
  d := pg_get_functiondef('public.quiz_finish(uuid)'::regprocedure);
  if position('_complete_lesson(uid, p_lesson, v_trial)' in d) > 0 then
    execute replace(d, '_complete_lesson(uid, p_lesson, v_trial)', '_complete_lesson(uid, p_lesson, true)');
  end if;
end $$;

-- 2) Everyone appears on the leaderboards, including accounts that have not finished signing up.
--    People who ticked "hide me" still stay hidden.
do $$
declare r record; d text;
begin
  for r in select * from (values
    ('public.class_board(uuid)', '(p.id = uid or (p.onboarded and coalesce(p.show_on_leaderboards, true)))', '(p.id = uid or coalesce(p.show_on_leaderboards, true))'),
    ('public.class_board_scoped(uuid,text,uuid,uuid)', '(p.id = uid or (p.onboarded and coalesce(p.show_on_leaderboards, true)))', '(p.id = uid or coalesce(p.show_on_leaderboards, true))'),
    ('public.leaderboard(text,uuid,uuid)', '((p.onboarded and p.show_on_leaderboards) or p.id = auth.uid())', '(p.show_on_leaderboards or p.id = auth.uid())'),
    ('public.league_board()', '(s.user_id = uid or (p.onboarded and coalesce(p.show_on_general, true)))', '(s.user_id = uid or coalesce(p.show_on_general, true))'),
    ('public.month_board()', '((p.onboarded and coalesce(p.show_on_general, true)) or p.id = auth.uid())', '(coalesce(p.show_on_general, true) or p.id = auth.uid())')
  ) v(fn, old, new)
  loop
    d := pg_get_functiondef(r.fn::regprocedure);
    if position(r.old in d) > 0 then execute replace(d, r.old, r.new); end if;
  end loop;
end $$;
