-- Gem purchases through Paystack. Written only by the server (guarded by the shared server secret); players can only read their own rows.
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  email text,
  pack_id text not null,
  gems integer not null check (gems > 0),
  amount_kobo integer not null check (amount_kobo > 0),
  currency text not null default 'NGN',
  status text not null default 'pending' check (status in ('pending','completed','failed','abandoned','expired')),
  paystack_id text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists purchases_user_idx on public.purchases(user_id, created_at desc);
create index if not exists purchases_pending_idx on public.purchases(created_at) where status = 'pending';
alter table public.purchases enable row level security;
drop policy if exists purchases_own_read on public.purchases;
create policy purchases_own_read on public.purchases for select using (user_id = auth.uid());

create table if not exists public.payment_events (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  reference text,
  event text not null,
  ok boolean not null default true,
  note text
);
alter table public.payment_events enable row level security;   -- no policies: only the functions below touch it

create or replace function public._pay_guard(p_secret text) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if p_secret is distinct from (select v from app_secrets where k = 'cron') then raise exception 'no'; end if;
end $$;

create or replace function public.pay_log(p_secret text, p_ref text, p_event text, p_ok boolean, p_note text default null) returns void
language plpgsql security definer set search_path to 'public' as $$
begin perform _pay_guard(p_secret); insert into payment_events(reference, event, ok, note) values (p_ref, left(p_event, 80), p_ok, left(p_note, 300)); end $$;

-- 1. The server records a pending purchase before it talks to Paystack. The price and gems come from the server's own pack list.
create or replace function public.purchase_create(p_secret text, p_user uuid, p_email text, p_pack text, p_gems int, p_amount_kobo int, p_reference text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  perform _pay_guard(p_secret);
  update purchases set status = 'expired' where status = 'pending' and created_at < now() - interval '1 hour';
  if (select count(*) from purchases where user_id = p_user and created_at > now() - interval '10 minutes') >= 6 then raise exception 'too many attempts'; end if;
  insert into purchases(reference, user_id, email, pack_id, gems, amount_kobo) values (p_reference, p_user, p_email, p_pack, p_gems, p_amount_kobo);
  insert into payment_events(reference, event, note) values (p_reference, 'initialized', p_pack);
end $$;

-- 2. Credit once. The row is locked, the status is checked, the amount must equal what we stored, and gems and status change in the same transaction.
create or replace function public.purchase_credit(p_secret text, p_ref text, p_paystack_status text, p_amount_kobo int, p_currency text, p_paystack_id text) returns text
language plpgsql security definer set search_path to 'public' as $$
declare r purchases%rowtype; g int;
begin
  perform _pay_guard(p_secret);
  select * into r from purchases where reference = p_ref for update;
  if not found then insert into payment_events(reference, event, ok, note) values (p_ref, 'credit_unknown_reference', false, null); return 'unknown'; end if;
  if r.status = 'completed' then insert into payment_events(reference, event, note) values (p_ref, 'duplicate_ignored', null); return 'already'; end if;
  if p_paystack_status is distinct from 'success' then
    update purchases set status = case when p_paystack_status in ('failed','reversed') then 'failed' when p_paystack_status = 'abandoned' then 'abandoned' else status end where reference = p_ref;
    insert into payment_events(reference, event, ok, note) values (p_ref, 'not_successful', false, p_paystack_status); return 'not_success';
  end if;
  if r.status in ('expired','failed') and r.created_at < now() - interval '1 day' then insert into payment_events(reference, event, ok, note) values (p_ref, 'too_old', false, r.status); return 'rejected'; end if;
  if p_amount_kobo is distinct from r.amount_kobo or p_currency is distinct from r.currency then
    insert into payment_events(reference, event, ok, note) values (p_ref, 'amount_mismatch', false, 'got ' || coalesce(p_amount_kobo::text,'?') || ' ' || coalesce(p_currency,'?') || ', expected ' || r.amount_kobo || ' ' || r.currency);
    return 'mismatch';
  end if;
  update purchases set status = 'completed', paid_at = now(), paystack_id = p_paystack_id where reference = p_ref;
  update wallet set gems = gems + r.gems where user_id = r.user_id;
  if not found then insert into wallet(user_id, gems) values (r.user_id, r.gems); end if;
  g := r.gems;
  insert into notifications(user_id, kind, title, body, link, actor_id) values (r.user_id, 'shop', to_char(g, 'FM999,999') || ' diamonds added', 'Thank you. They are in your wallet now.', '/shop', null);
  insert into payment_events(reference, event, note) values (p_ref, 'credited', r.pack_id || ' ' || g);
  return 'credited';
end $$;

-- 3. The player asks how their payment is going (their own purchases only).
create or replace function public.purchase_status(p_ref text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare r purchases%rowtype;
begin
  update purchases set status = 'expired' where status = 'pending' and created_at < now() - interval '1 hour';
  select * into r from purchases where reference = p_ref and user_id = auth.uid();
  if not found then return jsonb_build_object('status', 'unknown'); end if;
  return jsonb_build_object('status', r.status, 'gems', r.gems, 'age', extract(epoch from now() - r.created_at)::int);
end $$;

-- Server-side look-up used for the reconcile step (secret-guarded, returns the stored expectation).
create or replace function public.purchase_lookup(p_secret text, p_ref text, p_user uuid) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare r purchases%rowtype;
begin
  perform _pay_guard(p_secret);
  select * into r from purchases where reference = p_ref and (p_user is null or user_id = p_user);
  if not found then return null; end if;
  return jsonb_build_object('status', r.status, 'amount_kobo', r.amount_kobo, 'age', extract(epoch from now() - r.created_at)::int);
end $$;

create or replace function public.my_purchases() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('reference', reference, 'gems', gems, 'amount_kobo', amount_kobo, 'status', status, 'created_at', created_at) order by created_at desc), '[]'::jsonb)
  from (select * from purchases where user_id = auth.uid() order by created_at desc limit 20) x;
$$;

-- Support view for the super admin.
create or replace function public.admin_purchases() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not exists (select 1 from user_roles where user_id = auth.uid() and role = 'super_admin') then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'purchases', coalesce((select jsonb_agg(jsonb_build_object('reference', p.reference, 'name', pr.display_name, 'email', p.email, 'pack', p.pack_id, 'gems', p.gems, 'amount_kobo', p.amount_kobo, 'status', p.status, 'created_at', p.created_at, 'paid_at', p.paid_at) order by p.created_at desc)
      from (select * from purchases order by created_at desc limit 200) p left join profiles pr on pr.id = p.user_id), '[]'::jsonb),
    'events', coalesce((select jsonb_agg(jsonb_build_object('at', e.created_at, 'reference', e.reference, 'event', e.event, 'ok', e.ok, 'note', e.note) order by e.id desc) from (select * from payment_events order by id desc limit 100) e), '[]'::jsonb));
end $$;

revoke all on function public.pay_log(text,text,text,boolean,text), public.purchase_create(text,uuid,text,text,int,int,text), public.purchase_credit(text,text,text,int,text,text), public.purchase_lookup(text,text,uuid), public._pay_guard(text) from public;
grant execute on function public.pay_log(text,text,text,boolean,text), public.purchase_create(text,uuid,text,text,int,int,text), public.purchase_credit(text,text,text,int,text,text), public.purchase_lookup(text,text,uuid) to anon, authenticated;
grant execute on function public.purchase_status(text), public.my_purchases(), public.admin_purchases() to authenticated;
