-- Every completed payment tells the super admin.
create or replace function public._tell_admin_paid() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare who text; what text;
begin
  if new.status = 'completed' and old.status is distinct from 'completed' then
    select coalesce(display_name, 'A learner') into who from profiles where id = new.user_id;
    if tg_table_name = 'sub_payments' then what := 'the ' || initcap(to_jsonb(new)->>'plan') || ' plan';
    else what := (to_jsonb(new)->>'gems') || ' diamonds'; end if;
    insert into notifications(user_id, kind, title, body, link, actor_id)
      select r.user_id, 'shop', 'Payment received: N' || to_char(new.amount_kobo / 100, 'FM999,999,999'), coalesce(who, 'A learner') || ' paid for ' || what || '.', '/admin/wallet', null
      from user_roles r where r.role::text = 'super_admin';
  end if;
  return new;
end $$;
revoke all on function public._tell_admin_paid() from public, anon, authenticated;
drop trigger if exists tell_admin_paid on public.purchases;
create trigger tell_admin_paid after update of status on public.purchases for each row execute function public._tell_admin_paid();
drop trigger if exists tell_admin_paid on public.sub_payments;
create trigger tell_admin_paid after update of status on public.sub_payments for each row execute function public._tell_admin_paid();

-- An account can be given its own end of free time (used to lock a test account). Paying still opens it.
create table if not exists public.access_overrides (user_id uuid primary key, ends timestamptz not null, created_at timestamptz not null default now());
alter table public.access_overrides enable row level security;
create or replace function public._trial_end(p_user uuid) returns timestamptz language sql stable security definer set search_path to 'public' as $$
  select greatest(
    coalesce((select ends from access_overrides where user_id = p_user),
      (select case when a.paywall_start is null then null else greatest(u.created_at, a.paywall_start) + interval '1 month' end
         from auth.users u, (select paywall_start from app_settings limit 1) a where u.id = p_user)),
    (select max(free_until) from month_prizes where user_id = p_user)) $$;
revoke all on function public._trial_end(uuid) from public, anon, authenticated;

-- Testing price for Bronze. Put back to 1,600 (class 800) after the test.
create or replace function public._plan_naira(p text, p_class boolean) returns int language sql immutable as $$
  select case when p = 'bronze' then 100
              when p_class then case p when 'silver' then 2400 when 'gold' then 4800 when 'diamond' then 9600 end
              else case p when 'silver' then 4224 when 'gold' then 8160 when 'diamond' then 15744 end end $$;
revoke all on function public._plan_naira(text,boolean) from public, anon, authenticated;

-- Last month's winners, shown to everyone once.
create table if not exists public.month_prize_seen (user_id uuid not null, month date not null, primary key (user_id, month));
alter table public.month_prize_seen enable row level security;
create or replace function public.month_winners() returns jsonb language sql stable security definer set search_path to 'public' as $$
  with m as (select month, max(created_at) at from month_prizes group by month order by month desc limit 1)
  select case when auth.uid() is null then null else (select jsonb_build_object('month', m.month, 'fresh', m.at > now() - interval '10 days',
    'seen', exists (select 1 from month_prize_seen s where s.user_id = auth.uid() and s.month = m.month),
    'rows', (select jsonb_agg(jsonb_build_object('place', w.place, 'name', p.display_name, 'avatar', p.avatar, 'xp', w.xp, 'days', w.days, 'coins', w.coins, 'gems', w.gems, 'is_me', w.user_id = auth.uid()) order by w.place)
             from month_prizes w join profiles p on p.id = w.user_id where w.month = m.month)) from m) end $$;
create or replace function public.month_winners_ack(p_month date) returns void language sql security definer set search_path to 'public' as $$
  insert into month_prize_seen(user_id, month) select auth.uid(), p_month where auth.uid() is not null on conflict do nothing $$;
revoke all on function public.month_winners(), public.month_winners_ack(date) from public, anon;
grant execute on function public.month_winners(), public.month_winners_ack(date) to authenticated;
