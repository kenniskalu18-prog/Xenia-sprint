-- Accounts that have not finished signing up have no real name yet, so other people no longer see them.
do $$
declare r record; d text;
begin
  for r in select * from (values
    ('public.class_board(uuid)', '(p.id = uid or coalesce(p.show_on_leaderboards, true))', '(p.id = uid or (p.onboarded and coalesce(p.show_on_leaderboards, true)))'),
    ('public.class_board_scoped(uuid,text,uuid,uuid)', '(p.id = uid or coalesce(p.show_on_leaderboards, true))', '(p.id = uid or (p.onboarded and coalesce(p.show_on_leaderboards, true)))'),
    ('public.leaderboard(text,uuid,uuid)', '(p.show_on_leaderboards or p.id = auth.uid())', '((p.onboarded and p.show_on_leaderboards) or p.id = auth.uid())'),
    ('public.league_board()', '(s.user_id = uid or coalesce(p.show_on_general, true))', '(s.user_id = uid or (p.onboarded and coalesce(p.show_on_general, true)))'),
    ('public.month_board()', '(coalesce(p.show_on_general, true) or p.id = auth.uid())', '((p.onboarded and coalesce(p.show_on_general, true)) or p.id = auth.uid())'),
    ('public.find_people(text)', 'and show_on_leaderboards and', 'and onboarded and show_on_leaderboards and'),
    ('public.search_people(text)', 'and p.show_on_leaderboards and', 'and p.onboarded and p.show_on_leaderboards and'),
    ('public.people_suggestions()', 'and p.show_on_leaderboards order by', 'and p.show_on_leaderboards and p.onboarded order by')
  ) v(fn, old, new)
  loop
    d := pg_get_functiondef(r.fn::regprocedure);
    if position(r.old in d) = 0 then raise exception 'pattern missing in %', r.fn; end if;
    execute replace(d, r.old, r.new);
  end loop;
end $$;

-- Join notices written before the name was saved: show the real name.
update public.notifications n set title = p.display_name || substr(n.title, 14)
from public.profiles p
where p.id = n.actor_id and p.onboarded and n.title ~ '^Scholar-[0-9a-f]{5} ';
