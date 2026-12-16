-- Helpers -------------------------------------------------------------------
create function public.has_role(r public.app_role[]) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.user_roles where user_id = auth.uid() and role = any(r)) $$;
create function public.is_staff() returns boolean language sql stable security definer set search_path = public as
$$ select public.has_role(array['editor','moderator','admin','super_admin']::public.app_role[]) $$;
create function public.is_editor() returns boolean language sql stable security definer set search_path = public as
$$ select public.has_role(array['editor','admin','super_admin']::public.app_role[]) $$;
create function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select public.has_role(array['admin','super_admin']::public.app_role[]) $$;
create function public.cohort_tz() returns text language sql stable as $$ select timezone from public.app_settings limit 1 $$;
create function public.local_day(ts timestamptz) returns date language sql stable as
$$ select (ts at time zone public.cohort_tz())::date $$;
create function public.week_start(ts timestamptz default now()) returns timestamptz language sql stable as
$$ select date_trunc('week', ts at time zone public.cohort_tz()) at time zone public.cohort_tz() $$;

-- New user -> profile + student role -----------------------------------------
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, 'Scholar-' || substr(md5(new.id::text), 1, 5));
  insert into public.user_roles (user_id, role) values (new.id, 'student');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Guards ----------------------------------------------------------------------
create function public.guard_profile() returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated','anon') and not public.is_admin()
     and (new.cohort_id is distinct from old.cohort_id or new.status is distinct from old.status) then
    raise exception 'cohort and status are managed by administrators';
  end if;
  return new;
end $$;
create trigger guard_profile before update on public.profiles for each row execute function public.guard_profile();

create function public.guard_content_status() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if new.status <> 'draft' and not public.is_admin() then raise exception 'new content must start as draft'; end if;
  elsif new.status is distinct from old.status then
    if new.status in ('approved','published','archived') and not public.is_admin() then
      raise exception 'only administrators can approve, publish or archive content';
    end if;
  end if;
  return new;
end $$;
create function public.stamp_review() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status in ('approved','published') and (tg_op = 'INSERT' or old.status is distinct from new.status) then
    new.reviewed_by := coalesce(auth.uid(), new.reviewed_by); new.reviewed_at := now();
  end if;
  return new;
end $$;
create function public.guard_question_publish() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status in ('approved','published') and (tg_op = 'INSERT' or old.status is distinct from new.status) then
    if not exists (select 1 from public.question_answers where question_id = new.id)
       or (select count(*) from public.question_options where question_id = new.id) < 2 then
      raise exception 'a question needs at least two options and an answer key before approval';
    end if;
  end if;
  return new;
end $$;
create function public.immutable_row() returns trigger language plpgsql as $$
begin raise exception '% rows are immutable', tg_table_name; end $$;

do $$ declare t text; begin
  foreach t in array array['courses','modules','lessons','questions'] loop
    execute format('create trigger guard_status before insert or update on public.%I for each row execute function public.guard_content_status()', t);
  end loop;
  foreach t in array array['lessons','questions'] loop
    execute format('create trigger stamp_review before insert or update on public.%I for each row execute function public.stamp_review()', t);
  end loop;
end $$;
create trigger guard_question_publish before insert or update on public.questions for each row execute function public.guard_question_publish();
create trigger xp_events_immutable before update on public.xp_events for each row execute function public.immutable_row();
create trigger audit_logs_immutable before update or delete on public.audit_logs for each row execute function public.immutable_row();

-- Audit -------------------------------------------------------------------------
create function public._audit() returns trigger language plpgsql security definer set search_path = public as $$
declare j jsonb := to_jsonb(coalesce(new, old));
begin
  insert into public.audit_logs (actor_id, action, entity, entity_id, detail) values (
    auth.uid(), tg_op, tg_table_name, coalesce(j->>'id', j->>'user_id'),
    jsonb_build_object('old', case when tg_op <> 'INSERT' then to_jsonb(old) end,
                       'new', case when tg_op <> 'DELETE' then to_jsonb(new) end));
  return coalesce(new, old);
end $$;
do $$ declare t text; begin
  foreach t in array array['courses','modules','lessons','questions'] loop
    execute format('create trigger audit_status after update on public.%I for each row when (old.status is distinct from new.status) execute function public._audit()', t);
  end loop;
  foreach t in array array['user_roles','monthly_awards','invite_codes','app_settings'] loop
    execute format('create trigger audit_all after insert or update or delete on public.%I for each row execute function public._audit()', t);
  end loop;
end $$;

-- XP ----------------------------------------------------------------------------
create function public._award(p_uid uuid, p_course uuid, p_amount int, p_reason text, p_type text, p_src uuid, p_key text)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if p_amount is null or p_amount <= 0 then return 0; end if;
  insert into public.xp_events (user_id, course_id, amount, reason, source_type, source_id, idempotency_key)
  values (p_uid, p_course, p_amount, p_reason, p_type, p_src, p_key) on conflict (idempotency_key) do nothing;
  get diagnostics n = row_count;
  return case when n = 1 then p_amount else 0 end;
end $$;

create function public._learner_course(p_uid uuid, p_lesson uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_course uuid; v_pre uuid;
begin
  if p_uid is null then raise exception 'not signed in'; end if;
  if not exists (select 1 from public.profiles where id = p_uid and status = 'active' and cohort_id is not null) then
    raise exception 'join a cohort first';
  end if;
  select c.id, l.prerequisite_lesson_id into v_course, v_pre
  from public.lessons l join public.modules m on m.id = l.module_id join public.courses c on c.id = m.course_id
  where l.id = p_lesson and l.status = 'published' and m.status = 'published' and c.status = 'published';
  if v_course is null then raise exception 'lesson not available'; end if;
  if not exists (select 1 from public.course_enrollments where user_id = p_uid and course_id = v_course) then
    raise exception 'enrol in this course first';
  end if;
  if v_pre is not null and not exists (select 1 from public.lesson_progress where user_id = p_uid and lesson_id = v_pre) then
    raise exception 'complete the previous lesson first';
  end if;
  return v_course;
end $$;

create function public._eval_achievements(p_uid uuid) returns void language plpgsql security definer set search_path = public as $$
declare v_lessons int; v_best int; v_perfect int; s text; v_units int;
begin
  select count(*) into v_lessons from public.lesson_progress where user_id = p_uid;
  if v_lessons >= 1 then insert into public.user_achievements values (p_uid,'first_steps') on conflict do nothing; end if;
  if v_lessons >= 100 then insert into public.user_achievements values (p_uid,'century_club') on conflict do nothing; end if;
  select coalesce(max(n),0) into v_best from (
    select count(*) n from (select day, day - (row_number() over (order by day))::int g
      from public.daily_activity where user_id = p_uid and lessons >= 1) x group by g) y;
  if v_best >= 7 then insert into public.user_achievements values (p_uid,'streak_7') on conflict do nothing; end if;
  select count(*) into v_perfect from public.quiz_attempts where user_id = p_uid and total >= 3 and score = total;
  if v_perfect >= 1 then insert into public.user_achievements values (p_uid,'perfectionist') on conflict do nothing; end if;
  if v_perfect >= 5 then insert into public.user_achievements values (p_uid,'brain_power') on conflict do nothing; end if;
  if exists (select 1 from public.lesson_progress lp, public.app_settings a
    where lp.user_id = p_uid and extract(hour from lp.completed_at at time zone a.timezone) < a.early_start_hour) then
    insert into public.user_achievements values (p_uid,'early_start') on conflict do nothing;
  end if;
  foreach s in array array['anatomy','physiology','biochemistry'] loop
    if exists (select 1 from public.courses c where c.slug = s and c.status = 'published'
         and exists (select 1 from public.lessons l join public.modules m on m.id = l.module_id and m.course_id = c.id and l.status = 'published')
         and not exists (select 1 from public.lessons l join public.modules m on m.id = l.module_id and m.course_id = c.id
                         where l.status = 'published' and not exists (select 1 from public.lesson_progress lp where lp.user_id = p_uid and lp.lesson_id = l.id))) then
      insert into public.user_achievements values (p_uid, 'master_' || s) on conflict do nothing;
    end if;
  end loop;
  select count(distinct x.course_id) into v_units from public.xp_events x join public.courses c on c.id = x.course_id
   where x.user_id = p_uid and x.reason = 'unit_complete' and c.slug in ('anatomy','physiology','biochemistry');
  if v_units = 3 then insert into public.user_achievements values (p_uid,'triple_threat') on conflict do nothing; end if;
end $$;

create function public._complete_lesson(p_uid uuid, p_lesson uuid) returns int
language plpgsql security definer set search_path = public as $$
declare v_course uuid; v_module uuid; v_rules jsonb; v_xp int := 0; n int; v_total int; v_done int;
begin
  select m.course_id, l.module_id into v_course, v_module from public.lessons l join public.modules m on m.id = l.module_id where l.id = p_lesson;
  select xp_rules into v_rules from public.app_settings;
  insert into public.lesson_progress (user_id, lesson_id) values (p_uid, p_lesson) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then return 0; end if;
  v_xp := public._award(p_uid, v_course, (v_rules->>'lesson_complete')::int, 'lesson_complete', 'lesson', p_lesson, 'lesson:' || p_uid || ':' || p_lesson);
  insert into public.daily_activity (user_id, day, lessons) values (p_uid, public.local_day(now()), 1)
    on conflict (user_id, day) do update set lessons = public.daily_activity.lessons + 1;
  select count(*), count(lp.lesson_id) into v_total, v_done from public.lessons l
    left join public.lesson_progress lp on lp.lesson_id = l.id and lp.user_id = p_uid
    where l.module_id = v_module and l.status = 'published';
  if v_total > 0 and v_total = v_done then
    v_xp := v_xp + public._award(p_uid, v_course, (v_rules->>'unit_complete')::int, 'unit_complete', 'module', v_module, 'unit:' || p_uid || ':' || v_module);
  end if;
  perform public._eval_achievements(p_uid);
  return v_xp;
end $$;

create function public.complete_lesson(p_lesson uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_course uuid;
begin
  v_course := public._learner_course(uid, p_lesson);
  if exists (select 1 from public.questions where lesson_id = p_lesson and status = 'published') then
    raise exception 'this lesson is completed by taking its quiz';
  end if;
  return jsonb_build_object('xp_awarded', public._complete_lesson(uid, p_lesson));
end $$;

create function public.submit_quiz(p_lesson uuid, p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_course uuid; v_rules jsonb; v_attempt uuid := gen_random_uuid(); q record; a record;
  v_opt uuid; v_ok boolean; v_score int := 0; v_total int := 0; v_xp int := 0; v_prev int; v_first boolean; v_out jsonb := '[]';
begin
  v_course := public._learner_course(uid, p_lesson);
  select xp_rules into v_rules from public.app_settings;
  select count(*) into v_prev from public.quiz_attempts where user_id = uid and lesson_id = p_lesson;
  if not exists (select 1 from public.questions where lesson_id = p_lesson and status = 'published') then raise exception 'no quiz for this lesson'; end if;
  insert into public.quiz_attempts (id, user_id, lesson_id, score, total) values (v_attempt, uid, p_lesson, 0, 0);
  for q in select id from public.questions where lesson_id = p_lesson and status = 'published' order by position, created_at loop
    select * into a from public.question_answers where question_id = q.id;
    v_opt := nullif(p_answers ->> q.id::text, '')::uuid;
    if v_opt is not null and not exists (select 1 from public.question_options where id = v_opt and question_id = q.id) then
      raise exception 'invalid option';
    end if;
    v_ok := v_opt is not null and v_opt = a.correct_option_id;
    v_first := not exists (select 1 from public.quiz_responses r join public.quiz_attempts t on t.id = r.attempt_id where t.user_id = uid and r.question_id = q.id);
    insert into public.quiz_responses values (v_attempt, q.id, v_opt, v_ok);
    v_total := v_total + 1;
    if v_ok then
      v_score := v_score + 1;
      if v_first then v_xp := v_xp + public._award(uid, v_course, (v_rules->>'correct_answer')::int, 'correct_answer', 'question', q.id, 'qxp:' || uid || ':' || q.id); end if;
    end if;
    v_out := v_out || jsonb_build_object('question_id', q.id, 'chosen', v_opt, 'is_correct', v_ok,
      'correct_option_id', a.correct_option_id, 'explanation', a.explanation, 'option_notes', a.option_notes);
  end loop;
  update public.quiz_attempts set score = v_score, total = v_total where id = v_attempt;
  v_xp := v_xp + public._award(uid, v_course, (v_rules->>'quiz_complete')::int, 'quiz_complete', 'lesson', p_lesson, 'quizdone:' || uid || ':' || p_lesson);
  if v_prev = 0 and v_score = v_total then
    v_xp := v_xp + public._award(uid, v_course, (v_rules->>'perfect_quiz')::int, 'perfect_quiz', 'lesson', p_lesson, 'perfect:' || uid || ':' || p_lesson);
  end if;
  v_xp := v_xp + public._complete_lesson(uid, p_lesson);
  perform public._eval_achievements(uid);
  return jsonb_build_object('attempt_id', v_attempt, 'score', v_score, 'total', v_total, 'xp_awarded', v_xp, 'results', v_out);
end $$;

-- Cohort, stats, leaderboards -------------------------------------------------------
create function public.redeem_invite(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); i public.invite_codes; cur uuid;
begin
  if uid is null then raise exception 'not signed in'; end if;
  select * into i from public.invite_codes where code = upper(trim(p_code)) for update;
  if not found or not i.active or (i.expires_at is not null and i.expires_at < now()) or (i.max_uses is not null and i.uses >= i.max_uses) then
    raise exception 'invalid or expired invite code';
  end if;
  select cohort_id into cur from public.profiles where id = uid;
  if cur = i.cohort_id then return cur; end if;
  if cur is not null then raise exception 'already in a different cohort'; end if;
  update public.profiles set cohort_id = i.cohort_id where id = uid;
  update public.invite_codes set uses = uses + 1 where id = i.id;
  return i.cohort_id;
end $$;

create function public.my_stats() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); today date := public.local_day(now()); v_best int; v_cur int; v_today int; v_goal int;
begin
  with d as (select day from public.daily_activity where user_id = uid and lessons >= 1),
  g as (select day, day - (row_number() over (order by day))::int grp from d),
  isl as (select count(*) n, max(day) last_day from g group by grp)
  select coalesce(max(n),0), coalesce(max(n) filter (where last_day >= today - 1),0) into v_best, v_cur from isl;
  select coalesce(sum(lessons),0) into v_today from public.daily_activity where user_id = uid and day = today;
  select daily_goal_lessons into v_goal from public.profiles where id = uid;
  return jsonb_build_object('total_xp', (select coalesce(sum(amount),0) from public.xp_events where user_id = uid),
    'week_xp', (select coalesce(sum(amount),0) from public.xp_events where user_id = uid and created_at >= public.week_start()),
    'current_streak', v_cur, 'best_streak', v_best, 'today_lessons', v_today, 'daily_goal', v_goal, 'goal_met', v_today >= v_goal,
    'timezone', public.cohort_tz());
end $$;

-- Rank: XP desc, then quiz accuracy desc, then who reached their XP first. Same cohort only; opted-out users hidden except self.
create function public.leaderboard(p_scope text default 'week', p_course uuid default null)
returns table (rank bigint, display_name text, avatar text, xp bigint, accuracy numeric, is_me boolean)
language sql stable security definer set search_path = public as $$
  with me as (select cohort_id from public.profiles where id = auth.uid()),
  since as (select case when p_scope = 'week' then public.week_start() else '-infinity'::timestamptz end ts),
  x as (select e.user_id, sum(e.amount) xp, max(e.created_at) reached from public.xp_events e, since
        where e.created_at >= since.ts and (p_course is null or e.course_id = p_course) group by e.user_id),
  acc as (select t.user_id, sum(t.score)::numeric / nullif(sum(t.total), 0) a from public.quiz_attempts t
          join public.lessons l on l.id = t.lesson_id join public.modules m on m.id = l.module_id, since
          where t.created_at >= since.ts and (p_course is null or m.course_id = p_course) group by t.user_id)
  select row_number() over (order by x.xp desc, coalesce(acc.a,0) desc, x.reached asc, p.id) rank,
         p.display_name, p.avatar, x.xp, round(coalesce(acc.a,0) * 100, 0), p.id = auth.uid()
  from x join public.profiles p on p.id = x.user_id left join acc on acc.user_id = x.user_id, me
  where auth.uid() is not null and p.cohort_id = me.cohort_id and p.status = 'active' and (p.show_on_leaderboards or p.id = auth.uid())
  order by 1 limit 50
$$;

create function public.admin_stats() returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_staff() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'students', (select count(*) from public.profiles),
    'active_7d', (select count(distinct user_id) from public.xp_events where created_at > now() - interval '7 days'),
    'enrolments', (select coalesce(jsonb_object_agg(c.title, c.n), '{}') from (select c.title, count(e.user_id) n from public.courses c left join public.course_enrollments e on e.course_id = c.id group by c.title) c),
    'lessons_completed_7d', (select count(*) from public.lesson_progress where completed_at > now() - interval '7 days'),
    'quiz_accuracy_pct', (select round(100.0 * sum(score) / nullif(sum(total),0)) from public.quiz_attempts),
    'in_review', (select (select count(*) from public.lessons where status = 'in_review') + (select count(*) from public.questions where status = 'in_review')),
    'open_reports', (select count(*) from public.reports where not resolved),
    'streak_distribution', (select coalesce(jsonb_object_agg(z.s::text, z.n), '{}') from (select least(lessons,5) s, count(*) n from public.daily_activity where day = public.local_day(now()) group by 1) z));
end $$;

-- Roles ---------------------------------------------------------------------------------
create function public.set_user_role(p_user uuid, p_role public.app_role, p_grant boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_user = auth.uid() then raise exception 'you cannot change your own roles'; end if;
  if p_role in ('admin','super_admin') then
    if not public.has_role(array['super_admin']::public.app_role[]) then raise exception 'only a super admin can manage admin roles'; end if;
  elsif not public.is_admin() then raise exception 'forbidden'; end if;
  if p_grant then insert into public.user_roles (user_id, role, granted_by) values (p_user, p_role, auth.uid()) on conflict do nothing;
  else delete from public.user_roles where user_id = p_user and role = p_role and p_role <> 'student'; end if;
end $$;

create function public.bootstrap_super_admin(p_email text) returns void
language plpgsql security definer set search_path = public, auth as $$
declare uid uuid;
begin
  select id into uid from auth.users where lower(email) = lower(p_email);
  if uid is null then raise exception 'no account with that email: sign up first'; end if;
  insert into public.user_roles (user_id, role) values (uid, 'super_admin') on conflict do nothing;
end $$;

-- Row Level Security ----------------------------------------------------------------------
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;
revoke all on all sequences in schema public from anon, authenticated;

-- server-managed tables: read-only for clients
revoke insert, update, delete on public.xp_events, public.lesson_progress, public.quiz_attempts, public.quiz_responses,
  public.daily_activity, public.user_achievements, public.user_roles, public.audit_logs from authenticated;
revoke insert, delete on public.profiles from authenticated;
revoke update on public.profiles from authenticated;
grant update (display_name, avatar, daily_goal_lessons, show_on_leaderboards, onboarded, cohort_id, status) on public.profiles to authenticated;

create policy profiles_read on public.profiles for select to authenticated using (id = auth.uid() or public.is_staff());
create policy profiles_update on public.profiles for update to authenticated using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());
create policy roles_read on public.user_roles for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy settings_read on public.app_settings for select to authenticated using (true);
create policy settings_write on public.app_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy cohorts_read on public.cohorts for select to authenticated using (id = (select cohort_id from public.profiles where id = auth.uid()) or public.is_staff());
create policy cohorts_write on public.cohorts for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy invites_admin on public.invite_codes for all to authenticated using (public.is_admin()) with check (public.is_admin() and created_by = auth.uid());

-- content visibility: students see published only, staff see everything
create policy courses_read on public.courses for select to authenticated using (status = 'published' or public.is_staff());
create policy modules_read on public.modules for select to authenticated using ((status = 'published' and exists (select 1 from public.courses c where c.id = course_id)) or public.is_staff());
create policy lessons_read on public.lessons for select to authenticated using ((status = 'published' and exists (select 1 from public.modules m where m.id = module_id)) or public.is_staff());
create policy questions_read on public.questions for select to authenticated using ((status = 'published' and exists (select 1 from public.lessons l where l.id = lesson_id)) or public.is_staff());
create policy options_read on public.question_options for select to authenticated using (exists (select 1 from public.questions q where q.id = question_id));
create policy answers_read on public.question_answers for select to authenticated using (public.is_staff());
create policy reviews_read on public.content_reviews for select to authenticated using (public.is_staff());
create policy reviews_write on public.content_reviews for insert to authenticated with check (public.is_staff() and reviewer_id = auth.uid());

do $$ declare t text; begin
  foreach t in array array['courses','modules','lessons','questions'] loop
    execute format('create policy %1$s_ins on public.%1$I for insert to authenticated with check (public.is_editor())', t);
    execute format('create policy %1$s_upd on public.%1$I for update to authenticated using (public.is_admin() or (public.is_editor() and status in (''draft'',''in_review''))) with check (public.is_admin() or (public.is_editor() and status in (''draft'',''in_review'')))', t);
    execute format('create policy %1$s_del on public.%1$I for delete to authenticated using (public.is_admin())', t);
  end loop;
end $$;
create policy options_ins on public.question_options for insert to authenticated with check (public.is_editor());
create policy options_upd on public.question_options for update to authenticated using (public.is_editor()) with check (public.is_editor());
create policy options_del on public.question_options for delete to authenticated using (public.is_editor());
create policy answers_ins on public.question_answers for insert to authenticated with check (public.is_editor());
create policy answers_upd on public.question_answers for update to authenticated using (public.is_editor()) with check (public.is_editor());
create policy answers_del on public.question_answers for delete to authenticated using (public.is_editor());

-- learner data
create policy enroll_read on public.course_enrollments for select to authenticated using (user_id = auth.uid());
create policy enroll_ins on public.course_enrollments for insert to authenticated with check (user_id = auth.uid()
  and exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
  and exists (select 1 from public.profiles p where p.id = auth.uid() and p.cohort_id is not null and p.status = 'active'));
create policy enroll_del on public.course_enrollments for delete to authenticated using (user_id = auth.uid());
create policy progress_read on public.lesson_progress for select to authenticated using (user_id = auth.uid());
create policy attempts_read on public.quiz_attempts for select to authenticated using (user_id = auth.uid());
create policy responses_read on public.quiz_responses for select to authenticated using (exists (select 1 from public.quiz_attempts a where a.id = attempt_id and a.user_id = auth.uid()));
create policy xp_read on public.xp_events for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy daily_read on public.daily_activity for select to authenticated using (user_id = auth.uid());
create policy achievements_read on public.achievements for select to authenticated using (true);
create policy user_ach_read on public.user_achievements for select to authenticated using (user_id = auth.uid());

create policy reports_ins on public.reports for insert to authenticated with check (reporter_id = auth.uid());
create policy reports_read on public.reports for select to authenticated using (reporter_id = auth.uid() or public.has_role(array['moderator','admin','super_admin']::public.app_role[]));
create policy reports_upd on public.reports for update to authenticated using (public.has_role(array['moderator','admin','super_admin']::public.app_role[]));
create policy ann_read on public.announcements for select to authenticated using (public.is_admin() or (published and (cohort_id is null or cohort_id = (select cohort_id from public.profiles where id = auth.uid()))));
create policy ann_write on public.announcements for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy audit_read on public.audit_logs for select to authenticated using (public.is_admin());
create policy awards_admin on public.monthly_awards for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Function execution: nothing public by default
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.has_role(public.app_role[]), public.is_staff(), public.is_editor(), public.is_admin(),
  public.cohort_tz(), public.local_day(timestamptz), public.week_start(timestamptz),
  public.complete_lesson(uuid), public.submit_quiz(uuid, jsonb), public.redeem_invite(text), public.my_stats(),
  public.leaderboard(text, uuid), public.admin_stats(), public.set_user_role(uuid, public.app_role, boolean) to authenticated;

insert into public.achievements (code, name, description, position) values
 ('first_steps','First Steps','Complete your first lesson.',1),
 ('streak_7','7-Day Streak','Learn on seven consecutive days.',2),
 ('brain_power','Brain Power','Get five perfect quizzes.',3),
 ('perfectionist','Perfectionist','Score 100% on a quiz of 3+ questions.',4),
 ('early_start','Early Start','Complete a lesson before the early-start hour.',5),
 ('century_club','Century Club','Complete 100 lessons.',6),
 ('master_anatomy','Master of Anatomy','Complete every published Anatomy lesson.',7),
 ('master_physiology','Master of Physiology','Complete every published Physiology lesson.',8),
 ('master_biochemistry','Master of Biochemistry','Complete every published Biochemistry lesson.',9),
 ('triple_threat','Triple Threat','Complete a full unit in each of the three courses.',10);
insert into public.cohorts (name, level) values ('Xenia 100L (pilot)', '100L');
