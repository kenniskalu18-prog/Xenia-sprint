-- The free month only starts when the owner says so.
update public.app_settings set paywall_start = null;

create or replace function public._trial_end(p_user uuid) returns timestamptz language sql stable security definer set search_path to 'public' as $$
  select case when a.paywall_start is null then null else greatest(u.created_at, a.paywall_start) + interval '1 month' end
  from auth.users u, (select paywall_start from app_settings limit 1) a where u.id = p_user $$;

create or replace function public._has_access(p_user uuid) returns boolean language sql stable security definer set search_path to 'public' as $$
  select p_user is null
    or (select paywall_start from app_settings limit 1) is null
    or exists (select 1 from user_roles r where r.user_id = p_user and r.role::text <> 'student')
    or exists (select 1 from subscriptions s where s.user_id = p_user and (s.period_end > now()
         or (s.auto_renew and s.auth_code is not null and s.fail_count < 3 and s.period_end > now() - interval '3 days')))
    or coalesce(_trial_end(p_user) > now(), false) $$;
revoke all on function public._trial_end(uuid), public._has_access(uuid) from public, anon, authenticated;
create or replace function public.has_access() returns boolean language sql stable security definer set search_path to 'public' as $$ select public._has_access(auth.uid()) $$;
grant execute on function public.has_access() to anon, authenticated;

-- 1. Study content cannot be read directly, or through a joined query, without a plan.
do $$
declare t text;
begin
  foreach t in array array['flashcards','questions','question_options','lesson_sections','diagram_cards','library_items'] loop
    execute format('drop policy if exists plan_gate on public.%I', t);
    execute format('create policy plan_gate on public.%I as restrictive for select to anon, authenticated using ((select public.has_access()))', t);
  end loop;
end $$;

-- 2. Nor through the functions that serve questions or start games. Checked before every API call.
create or replace function public.api_guard() returns void language plpgsql security definer set search_path to 'public' as $$
declare fn text := substring(coalesce(current_setting('request.path', true), '') from '/rpc/([a-z0-9_]+)$');
begin
  if fn is null or not (fn = any (array['blitz_quiz','quiz_start','quiz_answer','quiz_state','quiz_harder','practice_questions','practice_answer','check_answer','flash_deck',
    'complete_lesson','jump_to_lesson','replay_award','legendary_charge','lobby_create','lobby_create_blitz','lobby_join','lobby_start','lobby_state','lobby_answer','lobby_config',
    'match_start','match_finish','bonus_start','bonus_finish','offline_pack','offline_manifest','topic_quiz','text_set_open','text_set_save','text_set_submit','shared_get','shared_accept','link_result_submit'])) then return; end if;
  if not public._has_access(auth.uid()) then raise sqlstate 'PT402' using message = 'A plan is needed to use this.'; end if;
end $$;
grant execute on function public.api_guard() to anon, authenticated, service_role;
alter role authenticator set pgrst.db_pre_request = 'public.api_guard';
notify pgrst, 'reload config';

-- my_plan: nothing is counted down until the free month has been started.
do $$
declare src text; fixed text;
begin
  src := pg_get_functiondef('public.my_plan()'::regprocedure);
  if position('''off''' in src) > 0 then return; end if;
  fixed := replace(src, 'elsif t > now() then', 'elsif (select paywall_start from app_settings limit 1) is null then st := ''off'';' || chr(10) || '  elsif t > now() then');
  if fixed = src then raise exception 'no change'; end if;
  execute fixed;
  src := pg_get_functiondef('public.sub_create(text,uuid,text,text,boolean)'::regprocedure);
  fixed := replace(src, 'if m is null then raise exception ''unknown plan''; end if;', 'if m is null then raise exception ''unknown plan''; end if;' || chr(10) ||
    '  if (select paywall_start from app_settings limit 1) is null and not exists (select 1 from user_roles r where r.user_id = p_user and r.role::text = ''super_admin'') then raise exception ''not started''; end if;');
  if fixed = src then raise exception 'no change'; end if;
  execute fixed;
end $$;

-- Money: seen by the super admin only.
create table if not exists public.expenses (id uuid primary key default gen_random_uuid(), day date not null default current_date, label text not null, amount_naira int not null check (amount_naira > 0), created_at timestamptz not null default now());
alter table public.expenses enable row level security;

create or replace function public._super_only() returns void language plpgsql security definer set search_path to 'public' as $$
begin if not exists (select 1 from user_roles where user_id = auth.uid() and role::text = 'super_admin') then raise exception 'forbidden'; end if; end $$;
revoke all on function public._super_only() from public, anon, authenticated;

create or replace function public.admin_expense_add(p_day date, p_label text, p_amount int) returns void language plpgsql security definer set search_path to 'public' as $$
begin perform _super_only(); insert into expenses(day, label, amount_naira) values (coalesce(p_day, current_date), left(trim(p_label), 120), p_amount); end $$;
create or replace function public.admin_expense_remove(p_id uuid) returns void language plpgsql security definer set search_path to 'public' as $$
begin perform _super_only(); delete from expenses where id = p_id; end $$;

create or replace function public.admin_plans() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  perform _super_only();
  return coalesce((select jsonb_object_agg(u.id, jsonb_build_object(
      'plan', case when s.period_end > now() then s.plan end, 'ends', case when s.period_end > now() then s.period_end else _trial_end(u.id) end,
      'state', case when exists (select 1 from user_roles r where r.user_id = u.id and r.role::text <> 'student') then 'staff'
                    when s.period_end > now() then 'paid' when (select paywall_start from app_settings limit 1) is null then 'free'
                    when _trial_end(u.id) > now() then 'trial' else 'locked' end,
      'class', _class_rate(u.id),
      'paid_naira', coalesce((select sum(amount_kobo) / 100 from sub_payments p where p.user_id = u.id and p.status = 'completed'), 0)))
    from auth.users u left join subscriptions s on s.user_id = u.id), '{}'::jsonb);
end $$;

create or replace function public.admin_finance() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare today date := (now() at time zone 'Africa/Lagos')::date; out jsonb;
begin
  perform _super_only();
  with money as (
    select (paid_at at time zone 'Africa/Lagos')::date d, amount_kobo / 100 n, plan k, user_id from sub_payments where status = 'completed'
    union all select (paid_at at time zone 'Africa/Lagos')::date, amount_kobo / 100, 'gems', user_id from purchases where status = 'completed'),
  people as (select value->>'state' st from jsonb_each(admin_plans()))
  select jsonb_build_object(
    'started', (select paywall_start from app_settings limit 1),
    'revenue', jsonb_build_object('today', coalesce(sum(n) filter (where d = today), 0), 'week', coalesce(sum(n) filter (where d > today - 7), 0),
        'month', coalesce(sum(n) filter (where d > today - 30), 0), 'all', coalesce(sum(n), 0)),
    'expenses', jsonb_build_object('month', (select coalesce(sum(amount_naira), 0) from expenses where day > today - 30), 'all', (select coalesce(sum(amount_naira), 0) from expenses)),
    'by_plan', (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from (select k, jsonb_build_object('payments', count(*), 'revenue', sum(n), 'customers', count(distinct user_id)) v from money group by k) x),
    'active_by_plan', (select coalesce(jsonb_object_agg(plan, c), '{}'::jsonb) from (select plan, count(*) c from subscriptions where period_end > now() group by plan) y),
    'customers', jsonb_build_object('total', (select count(*) from auth.users), 'paying', (select count(*) from people where st = 'paid'), 'trial', (select count(*) from people where st = 'trial'),
        'free', (select count(*) from people where st = 'free'), 'locked', (select count(*) from people where st = 'locked'), 'staff', (select count(*) from people where st = 'staff'),
        'ever_paid', (select count(distinct user_id) from money), 'auto', (select count(*) from subscriptions where period_end > now() and auto_renew and auth_code is not null),
        'class_list', (select count(*) from class_rate_emails), 'class_joined', (select count(*) from auth.users u join class_rate_emails c on c.email = lower(u.email))),
    'daily', (select jsonb_agg(jsonb_build_object('day', g::date, 'in', coalesce((select sum(n) from money where d = g::date), 0), 'out', coalesce((select sum(amount_naira) from expenses where day = g::date), 0)) order by g desc) from generate_series(today - 29, today, interval '1 day') g),
    'recent', coalesce((select jsonb_agg(x) from (select jsonb_build_object('name', pr.display_name, 'email', u.email, 'plan', p.plan, 'naira', p.amount_kobo / 100, 'status', p.status, 'at', p.created_at) x
        from sub_payments p join auth.users u on u.id = p.user_id left join profiles pr on pr.id = p.user_id order by p.created_at desc limit 50) r), '[]'::jsonb),
    'spending', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'day', day, 'label', label, 'naira', amount_naira) order by day desc, created_at desc) from (select * from expenses order by day desc, created_at desc limit 100) e), '[]'::jsonb)
  ) into out from money;
  return out;
end $$;
revoke all on function public.admin_expense_add(date,text,int), public.admin_expense_remove(uuid), public.admin_plans(), public.admin_finance() from public, anon;
grant execute on function public.admin_expense_add(date,text,int), public.admin_expense_remove(uuid), public.admin_plans(), public.admin_finance() to authenticated;
