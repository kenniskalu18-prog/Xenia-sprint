-- Every new account tells the super admin: an in-app notification, and a phone push through the existing push queue.
create or replace function public._tell_admin_signup() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  insert into notifications(user_id, kind, title, body, link, actor_id)
    select r.user_id, 'admin', 'New account', 'A new learner just created an account.', '/admin/people', null
    from user_roles r where r.role::text = 'super_admin';
  return new;
exception when others then
  return new;   -- never block a signup because of a notification
end $$;
revoke all on function public._tell_admin_signup() from public, anon, authenticated;
drop trigger if exists tell_admin_signup on auth.users;
create trigger tell_admin_signup after insert on auth.users for each row execute function public._tell_admin_signup();
