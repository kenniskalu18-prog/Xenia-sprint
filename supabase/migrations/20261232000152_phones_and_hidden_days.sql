-- Phone numbers, so prize winners can be reached. Kept apart from profiles so no other learner can ever read them.
create table if not exists public.contact_numbers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  phone text not null check (phone ~ '^\+?[0-9]{10,15}$'),
  updated_at timestamptz not null default now());
alter table public.contact_numbers enable row level security;
revoke all on public.contact_numbers from anon, authenticated;

create or replace function public._clean_phone(p text) returns text language sql immutable set search_path to 'public' as $$
  select case when regexp_replace(coalesce(p, ''), '[\s().-]', '', 'g') ~ '^\+?[0-9]{10,15}$' then regexp_replace(p, '[\s().-]', '', 'g') end $$;
revoke all on function public._clean_phone(text) from public, anon, authenticated;

create or replace function public.has_phone() returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from contact_numbers where user_id = auth.uid()) $$;
create or replace function public.set_phone(p_phone text) returns boolean language plpgsql security definer set search_path to 'public' as $$
declare v text := _clean_phone(p_phone);
begin
  if auth.uid() is null or v is null then return false; end if;
  insert into contact_numbers(user_id, phone) values (auth.uid(), v) on conflict (user_id) do update set phone = excluded.phone, updated_at = now();
  return true;
end $$;
-- Admins only: how to reach each person.
create or replace function public.admin_contacts() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'not allowed'; end if;
  return coalesce((select jsonb_object_agg(u.id, jsonb_build_object('email', u.email, 'phone', c.phone)) from auth.users u left join contact_numbers c on c.user_id = u.id), '{}'::jsonb);
end $$;

-- A number typed on the sign-up form is saved with the new account.
create or replace function public._save_signup_phone() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare v text := public._clean_phone(new.raw_user_meta_data->>'phone');
begin
  if v is not null then insert into public.contact_numbers(user_id, phone) values (new.id, v) on conflict (user_id) do nothing; end if;
  return new;
end $$;
revoke all on function public._save_signup_phone() from public, anon, authenticated;
drop trigger if exists save_signup_phone on auth.users;
create trigger save_signup_phone after insert on auth.users for each row execute function public._save_signup_phone();

-- A prize allows hiding from the General leaderboard on at most 3 days of the month (Lagos days). Any part of a day counts.
create or replace function public._hidden_days(p_user uuid, p_lo timestamptz, p_hi timestamptz) returns int language sql stable security definer set search_path to 'public' as $$
  select count(distinct d)::int from board_hidden h
  cross join lateral (select greatest(h.hidden_at, p_lo) a, least(coalesce(h.shown_at, now()), p_hi - interval '1 second', now()) b) s
  cross join lateral generate_series(date_trunc('day', s.a at time zone 'Africa/Lagos'), date_trunc('day', s.b at time zone 'Africa/Lagos'), interval '1 day') d
  where h.user_id = p_user and s.a <= s.b $$;
revoke all on function public._hidden_days(uuid, timestamptz, timestamptz) from public, anon, authenticated;
create or replace function public.my_hidden_days() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('used', n, 'max', 3, 'left', greatest(3 - n, 0)) from (select public._hidden_days(auth.uid(),
    date_trunc('month', now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos',
    (date_trunc('month', now() at time zone 'Africa/Lagos') + interval '1 month') at time zone 'Africa/Lagos') n) x $$;

revoke all on function public.has_phone(), public.set_phone(text), public.admin_contacts(), public.my_hidden_days() from public, anon;
grant execute on function public.has_phone(), public.set_phone(text), public.admin_contacts(), public.my_hidden_days() to authenticated;

do $do$
declare f text := pg_get_functiondef('public._award_month(date)'::regprocedure);
begin
  if position('_hidden_days' in f) > 0 then return; end if;
  if f !~ 'and coalesce\(p\.show_on_general, true\)' or f !~ 'and not exists \(select 1 from board_hidden h [^\n]*\n' then raise exception '_award_month has changed'; end if;
  f := regexp_replace(f, 'and coalesce\(p\.show_on_general, true\)', '');
  f := regexp_replace(f, 'and not exists \(select 1 from board_hidden h [^\n]*\n', E'and public._hidden_days(r.user_id, lo, hi) <= 3\n');
  execute f;
end $do$;
