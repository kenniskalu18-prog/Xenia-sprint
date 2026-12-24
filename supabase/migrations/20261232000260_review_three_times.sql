-- A review is 20 questions and pays 5 XP for the first three passes of a lesson, not once a day for ever.
do $do$ declare d text; a text; b text; begin
  d := pg_get_functiondef('public.replay_award'::regproc);
  a := 'key := ''review:''||uid||'':''||p_lesson||'':''||(now() at time zone ''utc'')::date;';
  b := 'key := ''review:''||uid||'':''||p_lesson||'':n''||(select count(*) + 1 from xp_events where user_id = uid and reason = ''review'' and source_id = p_lesson);
    ok := ok and p_total >= 20;';
  if position(a in d) = 0 then raise exception 'replay_award has changed'; end if;
  d := replace(d, a, b);
  a := 'if ok then insert into xp_events(user_id, course_id, amount, reason, source_type, source_id, idempotency_key) values (uid, cid, 5,';
  if position(a in d) = 0 then raise exception 'replay_award has changed'; end if;
  d := replace(d, a, 'if ok and (select count(*) from xp_events where user_id = uid and reason = ''review'' and source_id = p_lesson) < 3 then insert into xp_events(user_id, course_id, amount, reason, source_type, source_id, idempotency_key) values (uid, cid, 5,');
  execute d;
end $do$;
