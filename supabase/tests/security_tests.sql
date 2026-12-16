-- Run in the Supabase SQL editor (or via MCP execute_sql). Everything rolls back: the final RAISE reports results.
do $$
declare
  res text := ''; a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); e uuid := gen_random_uuid();
  ad uuid := gen_random_uuid(); sa uuid := gen_random_uuid(); cohort uuid; mod uuid; les uuid; draft uuid; anat uuid;
  r jsonb; n int; r2 jsonb; tot int; qs jsonb := '{}'; q record; nl text := E'\n';
begin
  -- helpers via inline blocks
  insert into auth.users (id, email, aud, role) select u, u || '@test.invalid', 'authenticated', 'authenticated' from unnest(array[a,b,e,ad,sa]) u;
  insert into user_roles values (e,'editor'), (ad,'admin'), (sa,'super_admin');
  select id into cohort from cohorts limit 1;
  insert into invite_codes (code, cohort_id, created_by) values ('TESTCODE1', cohort, sa);
  select m.id, c.id into mod, anat from modules m join courses c on c.id = m.course_id where c.slug = 'anatomy';
  select id into les from lessons where module_id = mod order by position limit 1;
  insert into lessons (module_id, title, status) values (mod, 'hidden draft', 'draft') returning id into draft;
  insert into lesson_progress (user_id, lesson_id) values (b, les);

  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;

  -- student A
  begin update profiles set cohort_id = cohort where id = a; res := res || nl || 'FAIL student set own cohort'; exception when others then res := res || nl || 'PASS student cannot self-assign cohort'; end;
  begin insert into user_roles values (a, 'super_admin'); res := res || nl || 'FAIL student granted self role'; exception when others then res := res || nl || 'PASS student cannot write user_roles'; end;
  begin insert into xp_events (user_id, amount, reason, source_type, idempotency_key) values (a, 999, 'x', 'x', 'hack'); res := res || nl || 'FAIL student wrote XP'; exception when others then res := res || nl || 'PASS student cannot write xp_events'; end;
  begin perform public.bootstrap_super_admin('x@y.z'); res := res || nl || 'FAIL bootstrap callable'; exception when others then res := res || nl || 'PASS bootstrap_super_admin not callable by clients'; end;
  begin perform public.admin_stats(); res := res || nl || 'FAIL admin_stats open'; exception when others then res := res || nl || 'PASS admin_stats denied to students'; end;
  begin perform public.set_user_role(a, 'admin', true); res := res || nl || 'FAIL self-promote'; exception when others then res := res || nl || 'PASS student cannot call set_user_role'; end;
  update profiles set display_name = 'Test Scholar A' where id = a;
  select count(*) into n from profiles where display_name = 'Test Scholar A'; res := res || nl || case when n = 1 then 'PASS student updates own display name' else 'FAIL display name' end;
  select count(*) into n from question_answers; res := res || nl || case when n = 0 then 'PASS answer keys hidden from students' else 'FAIL answer keys visible' end;
  select count(*) into n from lessons where id = draft; res := res || nl || case when n = 0 then 'PASS draft lesson hidden from students' else 'FAIL draft visible' end;
  select count(*) into n from lesson_progress where user_id = b; res := res || nl || case when n = 0 then 'PASS cannot read others progress' else 'FAIL progress leak' end;
  select count(*) into n from audit_logs; res := res || nl || case when n = 0 then 'PASS audit log hidden from students' else 'FAIL audit visible' end;
  begin perform public.submit_quiz(les, '{}'::jsonb); res := res || nl || 'FAIL quiz without cohort'; exception when others then res := res || nl || 'PASS quiz blocked before joining a cohort'; end;
  perform public.redeem_invite('testcode1');
  insert into course_enrollments values (a, anat);
  reset role;
  -- build correct answers as postgres, then replay as student
  qs := '{}';
  for q in select qu.id, a2.correct_option_id from questions qu join question_answers a2 on a2.question_id = qu.id where qu.lesson_id = les loop
    qs := qs || jsonb_build_object(q.id::text, q.correct_option_id);
  end loop;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  r := public.submit_quiz(les, qs);
  res := res || nl || case when (r->>'xp_awarded')::int = 31 and (r->>'score')::int = 3 then 'PASS perfect first quiz awards 31 XP' else 'FAIL xp ' || (r->>'xp_awarded') end;
  r2 := public.submit_quiz(les, qs);
  res := res || nl || case when (r2->>'xp_awarded')::int = 0 then 'PASS retry awards no duplicate XP' else 'FAIL retry xp ' || (r2->>'xp_awarded') end;
  select coalesce(sum(amount),0) into tot from xp_events where user_id = a;
  res := res || nl || case when tot = 31 then 'PASS ledger total is 31' else 'FAIL ledger ' || tot end;
  res := res || nl || case when (public.my_stats()->>'current_streak')::int = 1 then 'PASS streak is 1 after first lesson' else 'FAIL streak' end;
  select count(*) into n from user_achievements where code in ('first_steps','perfectionist'); res := res || nl || case when n = 2 then 'PASS badges unlocked by criteria' else 'FAIL badges ' || n end;
  select count(*) into n from public.leaderboard('week', null) lb where lb.is_me and lb.rank = 1 and lb.xp = 31; res := res || nl || case when n = 1 then 'PASS weekly leaderboard shows me' else 'FAIL leaderboard' end;
  select count(*) into n from public.leaderboard('week', null) l where l.display_name like '%@%'; res := res || nl || case when n = 0 then 'PASS leaderboard exposes display names only' else 'FAIL' end;

  -- editor
  reset role; perform set_config('request.jwt.claims', json_build_object('sub', e, 'role', 'authenticated')::text, true); set local role authenticated;
  begin insert into lessons (module_id, title) values (mod, 'editor draft'); res := res || nl || 'PASS editor creates draft'; exception when others then res := res || nl || 'FAIL editor draft: ' || sqlerrm; end;
  begin update lessons set status = 'published' where id = draft; res := res || nl || 'FAIL editor published'; exception when others then res := res || nl || 'PASS editor cannot publish'; end;
  update lessons set status = 'in_review' where id = draft; get diagnostics n = row_count; res := res || nl || case when n = 1 then 'PASS editor submits for review' else 'FAIL submit review' end;
  update lessons set title = 'tamper' where id = les; get diagnostics n = row_count; res := res || nl || case when n = 0 then 'PASS editor cannot edit published lesson' else 'FAIL editor edited published' end;
  begin insert into user_roles values (e, 'admin'); res := res || nl || 'FAIL editor granted role'; exception when others then res := res || nl || 'PASS editor cannot grant roles'; end;

  -- admin
  reset role; perform set_config('request.jwt.claims', json_build_object('sub', ad, 'role', 'authenticated')::text, true); set local role authenticated;
  update lessons set status = 'published' where id = draft; get diagnostics n = row_count; res := res || nl || case when n = 1 then 'PASS admin publishes content' else 'FAIL admin publish' end;
  begin perform public.set_user_role(b, 'admin', true); res := res || nl || 'FAIL admin granted admin'; exception when others then res := res || nl || 'PASS admin cannot mint admins (super admin only)'; end;
  perform public.set_user_role(b, 'editor', true); res := res || nl || 'PASS admin grants editor';
  begin perform public.set_user_role(ad, 'super_admin', true); res := res || nl || 'FAIL self-grant'; exception when others then res := res || nl || 'PASS admin cannot change own roles'; end;
  res := res || nl || case when (public.admin_stats()->>'students')::int >= 5 then 'PASS admin stats readable' else 'FAIL stats' end;
  reset role; perform set_config('request.jwt.claims', json_build_object('sub', sa, 'role', 'authenticated')::text, true); set local role authenticated;
  perform public.set_user_role(b, 'admin', true); res := res || nl || 'PASS super admin grants admin';

  reset role;
  select count(*) into n from audit_logs where entity = 'user_roles'; res := res || nl || case when n >= 2 then 'PASS role changes and status changes are audited' else 'FAIL audit ' || n end;
  begin insert into monthly_awards (month, cohort_id, prize_type, approved_value_ngn, approval_status) values ('2027-01-01', cohort, 'cash', 2500, 'approved'); res := res || nl || 'FAIL prize over cap'; exception when check_violation then res := res || nl || 'PASS monthly prize capped at NGN 2,000'; end;
  begin update xp_events set amount = 1 where user_id = a; res := res || nl || 'FAIL xp mutable'; exception when others then res := res || nl || 'PASS xp ledger rows are immutable'; end;

  raise exception 'RESULTS%', res;
end $$;
