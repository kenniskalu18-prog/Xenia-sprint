-- An account can be held in free mode (to see what learners without a plan see), even while payments are off.
alter table public.access_overrides add column if not exists free_mode boolean not null default false;

do $do$ declare d text; begin
  d := pg_get_functiondef('public._has_access(uuid)'::regprocedure);
  if d not like '%free_mode%' then
    d := replace(d, $q$select p_user is null
    or (select paywall_start from app_settings limit 1) is null
    or exists (select 1 from user_roles r where r.user_id = p_user and r.role::text <> 'student')
    or $q$, $q$select p_user is null
    or exists (select 1 from user_roles r where r.user_id = p_user and r.role::text <> 'student')
    or (not exists (select 1 from access_overrides o where o.user_id = p_user and o.free_mode) and ((select paywall_start from app_settings limit 1) is null
    or $q$);
    d := replace(d, 'coalesce(_trial_end(p_user) > now(), false)', 'coalesce(_trial_end(p_user) > now(), false)))');
    if d not like '%free_mode%' then raise exception 'access check not updated'; end if;
    execute d;
  end if;
  d := pg_get_functiondef('public.my_plan()'::regprocedure);
  if d not like '%free_mode%' then
    d := replace(d, $q$if public.is_staff() then st := 'staff';$q$, $q$if public.is_staff() then st := 'staff';
  elsif exists (select 1 from access_overrides o where o.user_id = uid and o.free_mode) then st := 'locked';$q$);
    if d not like '%free_mode%' then raise exception 'plan summary not updated'; end if;
    execute d;
  end if;
  d := pg_get_functiondef('public.my_referrals()'::regprocedure);
  if d not like '%month_price%' then
    d := replace(d, $q$'code', (select username from profiles where id = uid),$q$, $q$'code', (select username from profiles where id = uid),
    'month_price', _plan_naira('bronze', _class_rate(uid)),$q$);
    if d not like '%month_price%' then raise exception 'referral summary not updated'; end if;
    execute d;
  end if;
end $do$;

-- Levels (200 level medicine, JUPEB and any added later) for the admin pages.
create or replace function public.admin_levels() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'title', t.title, 'open', t.open,
      'subjects', (select count(*) from courses c where c.track = t.id),
      'modules', (select count(*) from modules m join courses c on c.id = m.course_id where c.track = t.id),
      'lessons', (select count(*) from lessons l join modules m on m.id = l.module_id join courses c on c.id = m.course_id where c.track = t.id and l.status = 'published')) order by t.position), '[]'::jsonb) from tracks t);
end $$;
create or replace function public.admin_level_add(p_title text) returns void language plpgsql security definer set search_path to 'public' as $$
declare v text := trim(both '-' from regexp_replace(lower(trim(p_title)), '[^a-z0-9]+', '-', 'g'));
begin
  perform _super_only();
  if char_length(trim(p_title)) < 2 or v = '' then raise exception 'give the level a name'; end if;
  insert into tracks(id, title, open, position) values (v, trim(p_title), false, coalesce((select max(position) from tracks), 0) + 1);
end $$;
create or replace function public.admin_level_open(p_id text, p_open boolean) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  perform _super_only();
  if p_id = 'mbbs' then raise exception 'this level is always open'; end if;
  update tracks set open = p_open where id = p_id;
end $$;
revoke all on function public.admin_levels(), public.admin_level_add(text), public.admin_level_open(text, boolean) from public, anon;
grant execute on function public.admin_levels(), public.admin_level_add(text), public.admin_level_open(text, boolean) to authenticated;
