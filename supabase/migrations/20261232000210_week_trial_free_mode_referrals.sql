-- One week free for everyone, a free mode after it, and refer-a-friend discounts. The payment switch (app_settings.paywall_start) is not touched.

create table if not exists public.referrals (
  referee uuid primary key references auth.users(id) on delete cascade,
  referrer uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), paid_at timestamptz, used_at timestamptz,
  check (referee <> referrer));
create index if not exists referrals_referrer on public.referrals(referrer);
alter table public.referrals enable row level security;
create table if not exists public.referral_free (user_id uuid primary key references auth.users(id) on delete cascade, free_until timestamptz not null);
alter table public.referral_free enable row level security;
revoke all on public.referrals, public.referral_free from anon, authenticated;
alter table public.sub_payments add column if not exists ref_off int not null default 0, add column if not exists ref_credits int not null default 0;

create or replace function public._trial_end(p_user uuid) returns timestamptz language sql stable security definer set search_path to 'public' as $$
  select greatest(
    coalesce((select ends from access_overrides where user_id = p_user),
      (select case when a.paywall_start is null then null else greatest(u.created_at, a.paywall_start) + interval '7 days' end
         from auth.users u, (select paywall_start from app_settings limit 1) a where u.id = p_user)),
    (select max(free_until) from month_prizes where user_id = p_user),
    (select free_until from referral_free where user_id = p_user)) $$;

-- The first lesson of every topic stays open to everyone.
create or replace function public.free_lessons() returns uuid[] language sql stable security definer set search_path to 'public' as $$
  select coalesce(array_agg(id), '{}') from (select distinct on (module_id) id from lessons where status = 'published' order by module_id, position) x $$;
revoke all on function public.free_lessons() from public, anon;
grant execute on function public.free_lessons() to authenticated;

alter policy plan_gate on public.lesson_sections using ((select public.has_access()) or lesson_id = any((select public.free_lessons())::uuid[]));
alter policy plan_gate on public.flashcards using ((select public.has_access()) or lesson_id = any((select public.free_lessons())::uuid[]));
alter policy plan_gate on public.diagram_cards using ((select public.has_access()) or lesson_id = any((select public.free_lessons())::uuid[]));
alter policy plan_gate on public.questions using ((select public.has_access()) or lesson_id = any((select public.free_lessons())::uuid[]));
alter policy plan_gate on public.question_options using ((select public.has_access()) or exists (select 1 from public.questions q where q.id = question_options.question_id));
-- The library list can be seen by anyone signed in; opening its files is checked by the file server.
alter policy plan_gate on public.library_items using (true);

create or replace function public.api_guard() returns void language plpgsql security definer set search_path to 'public' as $$
declare fn text := substring(coalesce(current_setting('request.path', true), '') from '/rpc/([a-z0-9_]+)$');
begin
  perform public.require_email_step();
  if fn is null or not (fn = any (array['blitz_quiz','jump_to_lesson','legendary_charge','lobby_create','lobby_create_blitz','lobby_join','lobby_start','lobby_state','lobby_answer','lobby_config',
    'match_start','match_finish','bonus_start','bonus_finish','offline_pack','offline_manifest','topic_quiz','text_set_open','text_set_save','text_set_submit','shared_get','shared_accept','link_result_submit'])) then return; end if;
  if not public._has_access(auth.uid()) then raise sqlstate 'PT402' using message = 'A plan is needed to use this.'; end if;
end $$;

-- Every lesson action goes through here, so this is where a free account is held to the open lessons.
do $do$ declare d text; begin
  d := pg_get_functiondef('public._learner_course(uuid,uuid)'::regprocedure);
  if d not like '%free_lessons%' then
    d := replace(d, E'  return v_course;\nend', E'  if not public._has_access(p_uid) and not p_lesson = any(public.free_lessons()) then\n    raise sqlstate ''PT402'' using message = ''A plan is needed to open this lesson.'';\n  end if;\n  return v_course;\nend');
    if d not like '%free_lessons%' then raise exception 'lesson check not added'; end if;
    execute d;
  end if;
  d := pg_get_functiondef('public.check_answer(uuid,uuid)'::regprocedure);
  if d not like '%free_lessons%' then
    d := replace(d, E'  if not valid then return null; end if;', E'  if not valid then return null; end if;\n  if not public._has_access(uid) and not exists (select 1 from questions q where q.id = p_question and q.lesson_id = any(public.free_lessons())) then return null; end if;');
    if d not like '%free_lessons%' then raise exception 'answer check not added'; end if;
    execute d;
  end if;
  d := pg_get_functiondef('public.flash_deck(uuid[],text,integer,text)'::regprocedure);
  if d not like '%free_lessons%' then
    d := replace(d, $q$where f.lesson_id = any(p_lessons) and l.status = 'published'$q$, $q$where f.lesson_id = any(p_lessons) and l.status = 'published' and (public.has_access() or f.lesson_id = any(public.free_lessons()))$q$);
    if d not like '%free_lessons%' then raise exception 'card check not added'; end if;
    execute d;
  end if;
  -- Ten practice questions a day without a plan, and only from the level the learner is on.
  d := pg_get_functiondef('public.practice_questions(integer)'::regprocedure);
  if d not like '%my_track%' then
    d := replace(d, $q$from questions q join lessons l on l.id = q.lesson_id
    where$q$, $q$from questions q join lessons l on l.id = q.lesson_id join modules m on m.id = l.module_id join courses c on c.id = m.course_id and c.track = public.my_track()
    where$q$);
    d := replace(d, 'limit least(greatest(p_n, 1), 15)) s;', $q$limit case when public._has_access(uid) then least(greatest(p_n, 1), 15)
      else greatest(0, least(p_n, 10 - (select count(*)::int from practice_log p where p.user_id = uid and public.local_day(p.at) = public.local_day(now())))) end) s;$q$);
    if d not like '%my_track%' or d not like '%_has_access%' then raise exception 'practice limit not added'; end if;
    execute d;
  end if;
  d := pg_get_functiondef('public.practice_answer(uuid,uuid)'::regprocedure);
  if d not like '%_has_access%' then
    d := replace(d, '  insert into practice_log(user_id, question_id) values (uid, p_question);', E'  if not public._has_access(uid) and (select count(*) from practice_log where user_id = uid and public.local_day(at) = public.local_day(now())) >= 10 then return null; end if;\n  insert into practice_log(user_id, question_id) values (uid, p_question);');
    if d not like '%_has_access%' then raise exception 'practice answer limit not added'; end if;
    execute d;
  end if;
end $do$;

-- Referrals: 20% of one month off for each friend who pays; the friend gets 20% of one month off the first payment.
create or replace function public._ref_price(p_user uuid, p_plan text, out naira int, out credits int, out off int)
language plpgsql stable security definer set search_path to 'public' as $$
declare k int := _plan_naira(p_plan, _class_rate(p_user)); month int := _plan_naira('bronze', _class_rate(p_user)); friend int; n int;
begin
  friend := case when exists (select 1 from referrals where referee = p_user and paid_at is null)
    and not exists (select 1 from sub_payments where user_id = p_user and status = 'completed') then 1 else 0 end;
  -- Never more than four fifths of a month on one payment: five waiting friends become a free month instead.
  select least(4 - friend, count(*)::int) into n from referrals where referrer = p_user and paid_at is not null and used_at is null;
  credits := n; off := floor(month * 0.2 * (n + friend)); naira := k - off;
end $$;

create or replace function public._deal_naira(p_user uuid, p_plan text) returns integer language sql stable security definer set search_path to 'public' as $$
  select least(case when d.n is null then b.k else least(b.k, ceil(b.k * (_plan_months(p_plan) - 1)::numeric / _plan_months(p_plan))::int + d.n) end,
               (select r.naira from _ref_price(p_user, p_plan) r))
  from (select _plan_naira(p_plan, _class_rate(p_user)) k) b,
       (select min(discount_naira) n from month_prizes where user_id = p_user and reward = 'discount' and used_at is null) d $$;

create or replace function public._ref_stamp() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare r record;
begin
  select * into r from _ref_price(new.user_id, new.plan);
  if r.off > 0 and new.amount_kobo = r.naira * 100 then new.ref_off := r.off; new.ref_credits := r.credits; end if;
  return new;
end $$;
create or replace trigger ref_stamp before insert on public.sub_payments for each row execute function public._ref_stamp();

create or replace function public._ref_paid() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare who uuid; nm text;
begin
  if new.status = 'completed' and old.status is distinct from 'completed' then
    if new.ref_credits > 0 then
      update referrals set used_at = now() where referee in (select referee from referrals where referrer = new.user_id and paid_at is not null and used_at is null order by paid_at limit new.ref_credits);
    end if;
    update referrals set paid_at = now() where referee = new.user_id and paid_at is null returning referrer into who;
    if who is not null then
      select display_name into nm from profiles where id = new.user_id;
      insert into notifications(user_id, kind, title, body, link, actor_id) values (who, 'shop', 'Your friend paid', coalesce(nm, 'A friend') || ' paid for a plan. You get 20% off your next month.', '/referrals', new.user_id);
      if (select count(*) from referrals where referrer = who and paid_at is not null and used_at is null) >= 5 then
        update referrals set used_at = now() where referee in (select referee from referrals where referrer = who and paid_at is not null and used_at is null order by paid_at limit 5);
        if exists (select 1 from subscriptions where user_id = who and period_end > now()) then
          update subscriptions set period_end = period_end + interval '1 month' where user_id = who;
        else
          insert into referral_free(user_id, free_until) values (who, greatest(now(), coalesce(_trial_end(who), now())) + interval '1 month')
            on conflict (user_id) do update set free_until = greatest(now(), referral_free.free_until) + interval '1 month';
        end if;
        insert into notifications(user_id, kind, title, body, link, actor_id) values (who, 'shop', 'A free month for you', 'Five friends have paid, so your next month is free.', '/referrals', null);
      end if;
    end if;
  end if;
  return new;
end $$;
create or replace trigger ref_paid after update of status on public.sub_payments for each row execute function public._ref_paid();

-- A referral payment must not use up a monthly prize discount.
do $do$ declare d text; begin
  d := pg_get_functiondef('public._use_deal()'::regprocedure);
  if d not like '%ref_off%' then
    d := replace(d, $q$new.status = 'completed' and old.status$q$, $q$new.status = 'completed' and new.ref_off = 0 and old.status$q$);
    if d not like '%ref_off%' then raise exception 'prize check not updated'; end if;
    execute d;
  end if;
  d := pg_get_functiondef('public.invite_accept(text)'::regprocedure);
  if d not like '%referrals%' then
    d := replace(d, '  insert into follows(follower, followee) values', E'  -- A new account that came through a link or code counts as that person''s referral.\n  if exists (select 1 from auth.users where id = uid and created_at > now() - interval ''14 days'')\n     and not exists (select 1 from sub_payments where user_id = uid and status = ''completed'')\n     and not exists (select 1 from referrals where referee = t.id and referrer = uid) then\n    insert into referrals(referee, referrer) values (uid, t.id) on conflict (referee) do nothing;\n  end if;\n  insert into follows(follower, followee) values');
    if d not like '%referrals%' then raise exception 'referral record not added'; end if;
    execute d;
  end if;
  d := pg_get_functiondef('public.my_plan()'::regprocedure);
  if d not like '%ref_off%' then
    d := replace(d, $q$'class_rate', c,$q$, $q$'class_rate', c, 'ref_off', (select r.off from public._ref_price(uid, 'bronze') r),$q$);
    if d not like '%ref_off%' then raise exception 'plan summary not updated'; end if;
    execute d;
  end if;
end $do$;
revoke all on function public._ref_price(uuid, text), public._ref_stamp(), public._ref_paid() from public, anon, authenticated;

create or replace function public.my_referrals() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return null; end if;
  return jsonb_build_object(
    'code', (select username from profiles where id = uid),
    'joined', coalesce((select jsonb_agg(jsonb_build_object('name', p.display_name, 'paid', r.paid_at is not null) order by r.created_at desc)
        from referrals r join profiles p on p.id = r.referee where r.referrer = uid), '[]'::jsonb),
    'waiting', (select count(*) from referrals where referrer = uid and paid_at is not null and used_at is null),
    'off', (select x.off from _ref_price(uid, 'bronze') x),
    'free_until', (select free_until from referral_free where user_id = uid and free_until > now()),
    'used_code', (select p.username from referrals r join profiles p on p.id = r.referrer where r.referee = uid),
    'can_use_code', exists (select 1 from auth.users where id = uid and created_at > now() - interval '14 days') and not exists (select 1 from referrals where referee = uid));
end $$;
revoke all on function public.my_referrals() from public, anon;
grant execute on function public.my_referrals() to authenticated;
