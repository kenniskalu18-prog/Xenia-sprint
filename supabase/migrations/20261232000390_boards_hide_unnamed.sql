-- An account that has not typed a name yet is still called "Scholar-xxxxx". It stays off the boards until the person picks a name
-- (the name is now saved on the first sign-up question, so this lasts seconds, not days).
do $$
declare r record; d text; n text; nm text := 'p.display_name !~ ''^Scholar-[0-9a-f]{5}$''';
begin
  for r in select * from (values
    ('public.class_board(uuid)', '(p.id = uid or coalesce(p.show_on_leaderboards, true))'),
    ('public.class_board_scoped(uuid,text,uuid,uuid)', '(p.id = uid or coalesce(p.show_on_leaderboards, true))'),
    ('public.leaderboard(text,uuid,uuid)', '(p.show_on_leaderboards or p.id = auth.uid())'),
    ('public.league_board()', '(s.user_id = uid or coalesce(p.show_on_general, true))'),
    ('public.month_board()', '(coalesce(p.show_on_general, true) or p.id = auth.uid())')
  ) v(fn, old) loop
    d := pg_get_functiondef(r.fn::regprocedure);
    if position(r.old in d) = 0 then raise exception 'pattern missing in %', r.fn; end if;
    n := replace(d, r.old, '(' || r.old || ' and (' || nm || ' or ' || case when r.fn like 'public.league_board%' then 's.user_id = uid' when r.fn like 'public.leaderboard%' or r.fn like 'public.month_board%' then 'p.id = auth.uid()' else 'p.id = uid' end || '))');
    execute n;
  end loop;
end $$;
