-- A phone takes three learner accounts. Staff are not counted and never blocked.
create table if not exists public.device_blocked (user_id uuid not null references auth.users(id) on delete cascade, device_id text not null, label text not null default '', at timestamptz not null default now(), primary key (user_id, device_id));
create table if not exists public.device_allowed (user_id uuid not null references auth.users(id) on delete cascade, device_id text not null, primary key (user_id, device_id));
alter table public.device_blocked enable row level security;
alter table public.device_allowed enable row level security;
revoke all on public.device_blocked, public.device_allowed from anon, authenticated;

create or replace function public._is_learner(p uuid) returns boolean language sql stable security definer set search_path to 'public' as $$
  select not exists (select 1 from user_roles where user_id = p and role::text <> 'student') $$;

create or replace function public._tell_owner(p_title text, p_body text, p_actor uuid) returns void language sql security definer set search_path to 'public' as $$
  insert into notifications(user_id, kind, title, body, link, actor_id) select user_id, 'shop', p_title, p_body, '/admin/phones', p_actor from user_roles where role::text = 'super_admin' $$;

create or replace function public._who(p uuid) returns text language sql stable security definer set search_path to 'public' as $$
  select coalesce(display_name, 'Someone') || ' (@' || coalesce(username, '?') || ', ' || coalesce((select email from auth.users where id = p), 'no email') || ')' from profiles where id = p $$;

create or replace function public._phone_shared() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare others text;
begin
  if not _is_learner(new.user_id) then return new; end if;
  select string_agg(_who(d.user_id), '; ') into others from user_devices d where d.device_id = new.device_id and d.user_id <> new.user_id and _is_learner(d.user_id);
  if others is not null then
    perform _tell_owner('More than one account on one phone', left(_who(new.user_id) || ' signed in on the same phone (' || coalesce(new.label, '') || ') as ' || others, 900), new.user_id);
  end if;
  return new;
end $$;
create or replace trigger phone_shared after insert on public.user_devices for each row execute function public._phone_shared();

-- Called before a device is claimed. null: carry on. 'limit' or 'suspended': sign out.
create or replace function public.account_gate(p_device text, p_label text) returns text language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); n int;
begin
  if uid is null or not _is_learner(uid) then return null; end if;
  if (select status from profiles where id = uid) = 'suspended' then return 'suspended'; end if;
  if p_device is null or char_length(p_device) not between 8 and 80 then return null; end if;
  if exists (select 1 from device_allowed where user_id = uid and device_id = p_device) then return null; end if;
  select count(*) into n from user_devices d where d.device_id = p_device and d.user_id <> uid and _is_learner(d.user_id)
    and d.first_seen < coalesce((select first_seen from user_devices where user_id = uid and device_id = p_device), 'infinity');
  if n < 3 then return null; end if;
  insert into device_blocked(user_id, device_id, label) values (uid, p_device, left(coalesce(p_label, ''), 120)) on conflict do nothing;
  if found then perform _tell_owner('An account was blocked on a phone', _who(uid) || ' tried to be the fourth account on one phone and was blocked.', uid); end if;
  return 'limit';
end $$;

create or replace function public.admin_phones() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  perform _super_only();
  return (with a as (
      select device_id, user_id, label, first_seen from user_devices where _is_learner(user_id)
      union all select device_id, user_id, label, at from device_blocked b where not exists (select 1 from user_devices d where d.user_id = b.user_id and d.device_id = b.device_id)),
    g as (select device_id from a group by device_id having count(distinct user_id) > 1)
    select coalesce(jsonb_agg(x order by x->>'latest' desc), '[]'::jsonb) from (
      select jsonb_build_object('device', a.device_id, 'label', max(a.label), 'latest', max(a.first_seen), 'accounts', jsonb_agg(jsonb_build_object(
        'id', a.user_id, 'name', p.display_name, 'username', p.username, 'email', u.email, 'first', a.first_seen, 'suspended', p.status = 'suspended',
        'blocked', exists (select 1 from device_blocked b where b.user_id = a.user_id and b.device_id = a.device_id)
          and not exists (select 1 from device_allowed w where w.user_id = a.user_id and w.device_id = a.device_id)) order by a.first_seen)) x
      from a join g using (device_id) join profiles p on p.id = a.user_id join auth.users u on u.id = a.user_id group by a.device_id) z);
end $$;

create or replace function public.admin_phone_action(p_device text, p_user uuid, p_action text) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  perform _super_only();
  if p_action = 'suspend_all' then
    update profiles set status = 'suspended' where id in (select user_id from user_devices where device_id = p_device union select user_id from device_blocked where device_id = p_device) and _is_learner(id);
  elsif p_action = 'suspend' and _is_learner(p_user) then
    update profiles set status = 'suspended' where id = p_user;
  elsif p_action = 'unblock' then
    update profiles set status = 'active' where id = p_user;
    insert into device_allowed(user_id, device_id) values (p_user, p_device) on conflict do nothing;
  end if;
end $$;
revoke all on function public._is_learner(uuid), public._tell_owner(text, text, uuid), public._who(uuid), public._phone_shared() from public, anon, authenticated;
revoke all on function public.account_gate(text, text), public.admin_phones(), public.admin_phone_action(text, uuid, text) from public, anon;
grant execute on function public.account_gate(text, text), public.admin_phones(), public.admin_phone_action(text, uuid, text) to authenticated;

-- Without a plan: one notebook, one page, one sticky note.
create or replace function public._stickies(h text) returns int language sql immutable as $$ select (length(coalesce(h, '')) - length(replace(coalesce(h, ''), 'class="isn"', ''))) / 11 $$;

create or replace function public._free_books() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is not null and not _has_access(auth.uid()) and exists (select 1 from note_books where user_id = new.user_id) then
    raise sqlstate 'PT402' using message = 'Without a plan you can keep one notebook.'; end if;
  return new;
end $$;
create or replace trigger free_books before insert on public.note_books for each row execute function public._free_books();

create or replace function public._free_notes() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare others int; had int := 0; allowed int;
begin
  if auth.uid() is null or _has_access(auth.uid()) then return new; end if;
  if tg_op = 'INSERT' and not new.sticky and exists (select 1 from notes where user_id = new.user_id and not sticky) then
    raise sqlstate 'PT402' using message = 'Without a plan you can keep one page.'; end if;
  select coalesce(sum(case when sticky then 1 else _stickies(html) end), 0) into others from notes where user_id = new.user_id and id <> new.id;
  if tg_op = 'UPDATE' then had := _stickies(old.html); end if;
  if new.sticky then
    if tg_op = 'INSERT' and others >= 1 then raise sqlstate 'PT402' using message = 'Without a plan you can keep one sticky note.'; end if;
  else
    -- Extra stickies are dropped rather than refusing the save, so no writing is ever lost.
    allowed := greatest(had, 1 - others, 0);
    while _stickies(new.html) > allowed loop
      new.html := regexp_replace(new.html, '<span class="isn"[^>]*>[^<]*</span>(?!.*class="isn")', '');
      exit when new.html !~ 'class="isn"';
    end loop;
  end if;
  return new;
end $$;
create or replace trigger free_notes before insert or update of html on public.notes for each row execute function public._free_notes();

create or replace function public._free_share() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if not _has_access(new.from_user) and greatest(
      case when jsonb_typeof(new.payload->'notes') = 'array' then jsonb_array_length(new.payload->'notes') else 0 end,
      case when jsonb_typeof(new.payload->'sessions') = 'array' then jsonb_array_length(new.payload->'sessions') else 0 end) > 1 then
    raise sqlstate 'PT402' using message = 'Without a plan you can share one page at a time.'; end if;
  return new;
end $$;
create or replace trigger free_share before insert on public.shared_items for each row execute function public._free_share();
revoke all on function public._free_books(), public._free_notes(), public._free_share() from public, anon, authenticated;

do $do$ declare d text; begin
  d := pg_get_functiondef('public.api_guard'::regproc);
  if d not like '%tt_create%' then
    d := replace(d, '''link_result_submit''', '''link_result_submit'',''tt_create'',''tt_join'',''tt_update''');
    execute d;
  end if;
end $do$;
