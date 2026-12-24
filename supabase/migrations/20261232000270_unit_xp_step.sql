-- A lesson further along the path is worth a little more: 3 XP for each unit (about six lessons) already passed, at most 30.
do $do$ declare d text; a text; b text; begin
  d := pg_get_functiondef('public._complete_lesson(uuid,uuid,boolean)'::regprocedure);
  a := '(v_rules->>''lesson_complete'')::int, ''lesson_complete''';
  b := '(v_rules->>''lesson_complete'')::int + least(30, 3 * ((select greatest(position - 1, 0) / 6 from public.lessons where id = p_lesson))), ''lesson_complete''';
  if position(a in d) = 0 then raise exception '_complete_lesson has changed'; end if;
  execute replace(d, a, b);
end $do$;
