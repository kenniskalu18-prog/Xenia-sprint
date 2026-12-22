-- Gmail ignores dots, so a classmate is matched however their address is typed. The addresses themselves are only in the database.
create or replace function public._email_key(e text) returns text language sql immutable set search_path to 'public' as $$
  select case when split_part(lower(trim(e)), '@', 2) = 'gmail.com'
    then replace(split_part(split_part(lower(trim(e)), '@', 1), '+', 1), '.', '') || '@gmail.com' else lower(trim(e)) end
$$;
create or replace function public._class_rate(p_user uuid) returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from auth.users u join class_rate_emails c on public._email_key(c.email) = public._email_key(u.email) where u.id = p_user)
$$;
