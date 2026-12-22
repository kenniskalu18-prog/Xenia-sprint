-- The course a person studies. Private: nobody but the person can read it.
create table if not exists public.user_courses (user_id uuid primary key references auth.users(id) on delete cascade,
  course text not null check (char_length(btrim(course)) between 2 and 80), created_at timestamptz not null default now());
alter table public.user_courses enable row level security;
drop policy if exists own_course_read on public.user_courses;
create policy own_course_read on public.user_courses for select to authenticated using (user_id = auth.uid());
drop policy if exists own_course_add on public.user_courses;
create policy own_course_add on public.user_courses for insert to authenticated with check (user_id = auth.uid());
drop policy if exists own_course_edit on public.user_courses;
create policy own_course_edit on public.user_courses for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.user_courses to authenticated;

-- Bronze back to its real price.
create or replace function public._plan_naira(p text, p_class boolean) returns int language sql immutable as $$
  select case when p_class then case p when 'bronze' then 800 when 'silver' then 2400 when 'gold' then 4800 when 'diamond' then 9600 end
              else case p when 'bronze' then 1600 when 'silver' then 4224 when 'gold' then 8160 when 'diamond' then 15744 end end $$;
revoke all on function public._plan_naira(text,boolean) from public, anon, authenticated;

-- Test switches for one account.
alter table public.access_overrides add column if not exists renew_naira int;
alter table public.access_overrides add column if not exists preview_winners boolean not null default false;

-- A plan renews when it ends (not a day early), and two checks at once cannot take the same one.
create or replace function public.sub_due(p_secret text) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r record; ref text; k int; out jsonb := '[]'::jsonb;
begin
  perform _pay_guard(p_secret);
  for r in select s.*, _class_rate(s.user_id) c, (select o.renew_naira from access_overrides o where o.user_id = s.user_id) test_naira from subscriptions s
    where s.auto_renew and s.auth_code is not null and s.fail_count < 3 and s.period_end <= now()
      and s.period_end > now() - interval '3 days' and (s.last_attempt is null or s.last_attempt < now() - interval '20 hours') limit 200
    for update of s skip locked
  loop
    ref := 'xsp_r_' || replace(r.user_id::text, '-', '') || '_' || to_char(r.period_end, 'YYYYMMDD') || '_' || r.fail_count;
    k := coalesce(r.test_naira, _plan_naira(r.plan, r.c)) * 100;
    insert into sub_payments(reference, user_id, plan, months, amount_kobo, auto) values (ref, r.user_id, r.plan, _plan_months(r.plan), k, true) on conflict (reference) do nothing;
    update subscriptions set last_attempt = now() where user_id = r.user_id;
    out := out || jsonb_build_object('reference', ref, 'email', r.email, 'amount', k, 'auth_code', r.auth_code, 'user', r.user_id);
  end loop;
  return out;
end $$;

create or replace function public.month_winners() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare out jsonb; m date; at_ts timestamptz;
begin
  if auth.uid() is null then return null; end if;
  if exists (select 1 from access_overrides where user_id = auth.uid() and preview_winners) then
    return (select jsonb_build_object('month', date_trunc('month', now())::date, 'fresh', true, 'seen', false, 'preview', true, 'rows', jsonb_build_array(
      jsonb_build_object('place', 1, 'name', p.display_name, 'avatar', p.avatar, 'school', case when p.show_school then p.school end, 'xp', 5240, 'days', 30, 'coins', 35, 'gems', 15, 'is_me', true),
      jsonb_build_object('place', 2, 'name', 'Second learner', 'avatar', 'bee-welcome', 'xp', 4310, 'days', 20, 'coins', 20, 'gems', 7, 'is_me', false),
      jsonb_build_object('place', 3, 'name', 'Third learner', 'avatar', 'bee-reading', 'xp', 3890, 'days', 15, 'coins', 15, 'gems', 3, 'is_me', false)))
      from profiles p where p.id = auth.uid());
  end if;
  select month, max(created_at) into m, at_ts from month_prizes group by month order by month desc limit 1;
  if m is null then return null; end if;
  select jsonb_build_object('month', m, 'fresh', at_ts > now() - interval '10 days',
    'seen', exists (select 1 from month_prize_seen s where s.user_id = auth.uid() and s.month = m),
    'rows', (select jsonb_agg(jsonb_build_object('place', w.place, 'name', p.display_name, 'avatar', p.avatar, 'school', case when p.show_school then p.school end,
        'xp', w.xp, 'days', w.days, 'coins', w.coins, 'gems', w.gems, 'is_me', w.user_id = auth.uid()) order by w.place)
      from month_prizes w join profiles p on p.id = w.user_id where w.month = m)) into out;
  return out;
end $$;
create or replace function public.month_winners_ack(p_month date) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then return; end if;
  if exists (select 1 from access_overrides where user_id = auth.uid() and preview_winners) then
    update access_overrides set preview_winners = false where user_id = auth.uid(); return;
  end if;
  insert into month_prize_seen(user_id, month) values (auth.uid(), p_month) on conflict do nothing;
end $$;
revoke all on function public.month_winners(), public.month_winners_ack(date) from public, anon;
grant execute on function public.month_winners(), public.month_winners_ack(date) to authenticated;
