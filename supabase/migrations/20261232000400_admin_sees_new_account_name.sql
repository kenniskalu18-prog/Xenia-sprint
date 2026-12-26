-- The super admin sees WHO signed up. At sign-up there is no name yet, so the in-app note appears quietly (no phone push);
-- when the person types their name it is rewritten as "<Name> created an account" and the phone push goes out then.
create or replace function public._tell_admin_signup() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  insert into notifications(user_id, kind, title, body, link, actor_id, ref, pushed)
    select r.user_id, 'admin', 'New account', 'A new learner just created an account.', '/admin/people', null, new.id::text, true
    from user_roles r where r.role::text = 'super_admin';
  return new;
exception when others then
  return new;
end $$;

create or replace function public._tell_admin_named() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.display_name is distinct from old.display_name and old.display_name ~ '^Scholar-[0-9a-f]{5}$' and new.display_name !~ '^Scholar-[0-9a-f]{5}$' then
    update notifications set title = new.display_name || ' created an account', body = new.display_name || ' just signed up to Xenia Sprint.', read = false, pushed = false, created_at = now()
      where kind = 'admin' and ref = new.id::text and title = 'New account';
    insert into notifications(user_id, kind, title, body, link, actor_id, ref)
      select r.user_id, 'admin', new.display_name || ' created an account', new.display_name || ' just signed up to Xenia Sprint.', '/admin/people', null, new.id::text
      from user_roles r where r.role::text = 'super_admin'
        and not exists (select 1 from notifications n where n.user_id = r.user_id and n.kind = 'admin' and n.ref = new.id::text);
  end if;
  return new;
exception when others then
  return new;
end $$;
revoke all on function public._tell_admin_named() from public, anon, authenticated;
drop trigger if exists tell_admin_named on public.profiles;
create trigger tell_admin_named after update of display_name on public.profiles for each row execute function public._tell_admin_named();
