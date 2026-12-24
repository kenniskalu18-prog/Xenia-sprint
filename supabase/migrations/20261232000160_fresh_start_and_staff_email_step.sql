-- 1. Fresh start (applied 2026-12-24, one time only). Copies of everything changed are in schema backup_20261224.
--    Not repeated here so that replaying migrations never wipes progress again.

-- 2. A staff account must finish signing in from its email. A password alone reaches nothing through the API.
create or replace function public.require_email_step() returns void language plpgsql security definer set search_path = public as $$
declare c jsonb := nullif(current_setting('request.jwt.claims', true), '')::jsonb;
begin
  if c is null or c->>'role' is distinct from 'authenticated' then return; end if;
  if exists (select 1 from jsonb_array_elements(coalesce(c->'amr', '[]'::jsonb)) a where a->>'method' in ('otp', 'magiclink', 'recovery', 'email/signup')) then return; end if;
  if not exists (select 1 from public.user_roles where user_id = (c->>'sub')::uuid and role <> 'student') then return; end if;
  raise exception 'Confirm this sign-in from your email first' using errcode = '42501';
end $$;
grant execute on function public.require_email_step() to anon, authenticated, service_role;
-- api_guard is already the request check, so the email step runs first inside it.
do $do$
declare d text := pg_get_functiondef('public.api_guard'::regproc);
begin
  if position('require_email_step' in d) = 0 then
    execute regexp_replace(d, '\nbegin\n', E'\nbegin\n  perform public.require_email_step();\n');
  end if;
end $do$;
notify pgrst, 'reload schema';
