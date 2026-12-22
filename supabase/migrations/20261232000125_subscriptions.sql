-- Paid plans: one free month, then 1, 3, 6 or 12 month plans with optional automatic renewal.
alter table public.app_settings add column if not exists paywall_start timestamptz;
update public.app_settings set paywall_start = now() where paywall_start is null;

-- People who pay the class rate. The addresses are added by the owner and are never readable by the app.
create table if not exists public.class_rate_emails (email text primary key);
alter table public.class_rate_emails enable row level security;

create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text, plan text, period_end timestamptz,
  auto_renew boolean not null default true,
  auth_code text, card_brand text, card_last4 text, card_exp text,
  fail_count int not null default 0, last_attempt timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.subscriptions enable row level security;   -- no policies: the card token never leaves the functions below

create table if not exists public.sub_payments (
  reference text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null, months int not null, amount_kobo int not null,
  auto boolean not null default true,
  status text not null default 'pending' check (status in ('pending','completed','failed')),
  created_at timestamptz not null default now(), paid_at timestamptz
);
alter table public.sub_payments enable row level security;

create or replace function public._plan_months(p text) returns int language sql immutable as $$
  select case p when 'bronze' then 1 when 'silver' then 3 when 'gold' then 6 when 'diamond' then 12 end $$;
create or replace function public._plan_naira(p text, p_class boolean) returns int language sql immutable as $$
  select case when p_class then case p when 'bronze' then 500 when 'silver' then 1500 when 'gold' then 3000 when 'diamond' then 6000 end
              else case p when 'bronze' then 800 when 'silver' then 2100 when 'gold' then 4080 when 'diamond' then 7872 end end $$;
create or replace function public._class_rate(p_user uuid) returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from auth.users u join class_rate_emails c on c.email = lower(u.email) where u.id = p_user) $$;
-- The free month runs from sign-up, or from the day plans were switched on for people who were already here.
create or replace function public._trial_end(p_user uuid) returns timestamptz language sql stable security definer set search_path to 'public' as $$
  select greatest(u.created_at, coalesce((select paywall_start from app_settings limit 1), now())) + interval '1 month' from auth.users u where u.id = p_user $$;

create or replace function public.my_plan() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); s subscriptions; t timestamptz; c boolean; st text; ends timestamptz;
begin
  if uid is null then return null; end if;
  select * into s from subscriptions where user_id = uid;
  t := _trial_end(uid); c := _class_rate(uid);
  if public.is_staff() then st := 'staff';
  elsif s.period_end is not null and s.period_end > now() then st := 'active'; ends := s.period_end;
  elsif t > now() then st := 'trial'; ends := t;
  -- a short grace while an automatic renewal is being collected
  elsif s.auto_renew and s.auth_code is not null and s.fail_count < 3 and s.period_end > now() - interval '3 days' then st := 'active'; ends := s.period_end;
  else st := 'locked'; end if;
  return jsonb_build_object('state', st, 'ends', ends, 'days_left', case when ends is null then 0 else greatest(0, ceil(extract(epoch from ends - now()) / 86400))::int end,
    'plan', case when s.period_end > now() - interval '3 days' then s.plan end, 'auto_renew', coalesce(s.auto_renew, true),
    'card', case when s.auth_code is not null then jsonb_build_object('brand', s.card_brand, 'last4', s.card_last4, 'exp', s.card_exp) end,
    'class_rate', c,
    'prices', jsonb_build_object('bronze', _plan_naira('bronze', c), 'silver', _plan_naira('silver', c), 'gold', _plan_naira('gold', c), 'diamond', _plan_naira('diamond', c)));
end $$;

create or replace function public.sub_set_auto(p_on boolean) returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then return jsonb_build_object('ok', false); end if;
  update subscriptions set auto_renew = p_on, fail_count = 0, updated_at = now() where user_id = auth.uid();
  return jsonb_build_object('ok', found);
end $$;
create or replace function public.sub_forget_card() returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then return jsonb_build_object('ok', false); end if;
  update subscriptions set auth_code = null, card_brand = null, card_last4 = null, card_exp = null, auto_renew = false, updated_at = now() where user_id = auth.uid();
  return jsonb_build_object('ok', found);
end $$;

-- Server only (shared secret). The price is always worked out here.
create or replace function public.sub_create(p_secret text, p_user uuid, p_plan text, p_reference text, p_auto boolean) returns int language plpgsql security definer set search_path to 'public' as $$
declare m int := _plan_months(p_plan); k int;
begin
  perform _pay_guard(p_secret);
  if m is null then raise exception 'unknown plan'; end if;
  if (select count(*) from sub_payments where user_id = p_user and created_at > now() - interval '10 minutes') >= 6 then raise exception 'too many attempts'; end if;
  k := _plan_naira(p_plan, _class_rate(p_user)) * 100;
  insert into sub_payments(reference, user_id, plan, months, amount_kobo, auto) values (p_reference, p_user, p_plan, m, k, p_auto);
  return k;
end $$;

create or replace function public.sub_credit(p_secret text, p_ref text, p_status text, p_amount_kobo int, p_currency text, p_auth jsonb) returns text language plpgsql security definer set search_path to 'public' as $$
declare r sub_payments; base timestamptz; reusable boolean; new_end timestamptz;
begin
  perform _pay_guard(p_secret);
  select * into r from sub_payments where reference = p_ref for update;
  if not found then return 'unknown'; end if;
  if r.status = 'completed' then return 'already'; end if;
  if p_status is distinct from 'success' then
    if p_status in ('failed','reversed','abandoned') then update sub_payments set status = 'failed' where reference = p_ref; end if;
    return 'not_success';
  end if;
  if p_amount_kobo is distinct from r.amount_kobo or p_currency is distinct from 'NGN' then
    insert into payment_events(reference, event, ok, note) values (p_ref, 'amount_mismatch', false, 'plan');
    return 'mismatch';
  end if;
  select greatest(now(), coalesce(s.period_end, now()), _trial_end(r.user_id)) into base from (select 1) x left join subscriptions s on s.user_id = r.user_id;
  new_end := base + make_interval(months => r.months);
  reusable := coalesce((p_auth->>'reusable')::boolean, false) and coalesce(p_auth->>'authorization_code', '') <> '';
  insert into subscriptions(user_id, email, plan, period_end, auto_renew, auth_code, card_brand, card_last4, card_exp)
    values (r.user_id, (select email from auth.users where id = r.user_id), r.plan, new_end, r.auto,
      case when r.auto and reusable then p_auth->>'authorization_code' end, case when r.auto and reusable then p_auth->>'brand' end,
      case when r.auto and reusable then p_auth->>'last4' end, case when r.auto and reusable then (p_auth->>'exp_month') || '/' || (p_auth->>'exp_year') end)
  on conflict (user_id) do update set plan = excluded.plan, period_end = excluded.period_end, auto_renew = excluded.auto_renew, email = excluded.email,
      auth_code = case when excluded.auto_renew then coalesce(excluded.auth_code, subscriptions.auth_code) end,
      card_brand = case when excluded.auto_renew then coalesce(excluded.card_brand, subscriptions.card_brand) end,
      card_last4 = case when excluded.auto_renew then coalesce(excluded.card_last4, subscriptions.card_last4) end,
      card_exp = case when excluded.auto_renew then coalesce(excluded.card_exp, subscriptions.card_exp) end,
      fail_count = 0, updated_at = now();
  update sub_payments set status = 'completed', paid_at = now() where reference = p_ref;
  insert into notifications(user_id, kind, title, body, link, actor_id) values (r.user_id, 'shop', 'Your plan is active', 'Thank you. It runs until ' || to_char(new_end, 'FMDD Month YYYY') || '.', '/plans', null);
  return 'credited';
end $$;

-- Automatic renewals that are due. The reference is fixed per period and attempt, so one period cannot be charged twice.
create or replace function public.sub_due(p_secret text) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r record; ref text; k int; out jsonb := '[]'::jsonb;
begin
  perform _pay_guard(p_secret);
  for r in select s.*, _class_rate(s.user_id) c from subscriptions s
    where s.auto_renew and s.auth_code is not null and s.fail_count < 3 and s.period_end < now() + interval '1 day'
      and s.period_end > now() - interval '3 days' and (s.last_attempt is null or s.last_attempt < now() - interval '20 hours') limit 200
  loop
    ref := 'xsp_r_' || replace(r.user_id::text, '-', '') || '_' || to_char(r.period_end, 'YYYYMMDD') || '_' || r.fail_count;
    k := _plan_naira(r.plan, r.c) * 100;
    insert into sub_payments(reference, user_id, plan, months, amount_kobo, auto) values (ref, r.user_id, r.plan, _plan_months(r.plan), k, true) on conflict (reference) do nothing;
    update subscriptions set last_attempt = now() where user_id = r.user_id;
    out := out || jsonb_build_object('reference', ref, 'email', r.email, 'amount', k, 'auth_code', r.auth_code, 'user', r.user_id);
  end loop;
  return out;
end $$;
create or replace function public.sub_renew_failed(p_secret text, p_reference text) returns void language plpgsql security definer set search_path to 'public' as $$
declare uid uuid;
begin
  perform _pay_guard(p_secret);
  update sub_payments set status = 'failed' where reference = p_reference and status = 'pending' returning user_id into uid;
  if uid is null then return; end if;
  update subscriptions set fail_count = fail_count + 1 where user_id = uid;
  insert into notifications(user_id, kind, title, body, link, actor_id) values (uid, 'shop', 'We could not renew your plan', 'Check your card, or pay again from your plan page.', '/plans', null);
end $$;

revoke all on function public._plan_months(text), public._plan_naira(text,boolean), public._class_rate(uuid), public._trial_end(uuid) from public, anon, authenticated;
revoke all on function public.my_plan(), public.sub_set_auto(boolean), public.sub_forget_card() from public, anon;
grant execute on function public.my_plan(), public.sub_set_auto(boolean), public.sub_forget_card() to authenticated;
revoke all on function public.sub_create(text,uuid,text,text,boolean), public.sub_credit(text,text,text,int,text,jsonb), public.sub_due(text), public.sub_renew_failed(text,text) from public;
grant execute on function public.sub_create(text,uuid,text,text,boolean), public.sub_credit(text,text,text,int,text,jsonb), public.sub_due(text), public.sub_renew_failed(text,text) to anon, authenticated;
