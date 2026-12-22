-- A student's message from Settings, Feedback arrives in the super admin's notifications.
create or replace function public._tell_admin_feedback() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  insert into notifications(user_id, kind, title, body, link, actor_id)
  select r.user_id, 'shop', 'Message from ' || coalesce((select display_name from profiles where id = new.user_id), 'a student'),
    left(new.message, 900) || E'\n' || coalesce((select email from auth.users where id = new.user_id), ''), '/notifications', new.user_id
  from user_roles r where r.role::text = 'super_admin';
  return new;
end $$;
revoke all on function public._tell_admin_feedback() from public, anon, authenticated;
drop trigger if exists tell_admin_feedback on public.app_feedback;
create trigger tell_admin_feedback after insert on public.app_feedback for each row execute function public._tell_admin_feedback();
