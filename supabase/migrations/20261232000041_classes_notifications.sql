-- Classes: owner is always a member, codes may use symbols, class logo in the list, members read from class_members.
create or replace function public.create_class(p_name text, p_code text, p_approval boolean)
returns uuid language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); cid uuid; c text := upper(regexp_replace(trim(p_code),'\s+','','g'));
begin
  if uid is null then raise exception 'not signed in'; end if;
  if length(trim(p_name)) < 2 then raise exception 'Give the class a name'; end if;
  if c !~ '^[A-Z0-9_.!@#$%&*+=-]{4,20}$' then raise exception 'Code must be 4 to 20 letters, numbers or symbols'; end if;
  if exists (select 1 from invite_codes where upper(code)=c) then raise exception 'That code is taken, try another'; end if;
  if exists (select 1 from cohorts where lower(name)=lower(trim(p_name))) then raise exception 'That class name is taken'; end if;
  if (select count(*) from cohorts where owner_id=uid) >= 5 then raise exception 'You can run up to 5 classes'; end if;
  insert into cohorts(name, level, owner_id, join_mode) values (trim(p_name), 'custom', uid, case when p_approval then 'approval' else 'open' end) returning id into cid;
  insert into invite_codes(code, cohort_id, active, created_by) values (c, cid, true, uid);
  insert into class_members(user_id, cohort_id) values (uid, cid) on conflict do nothing;
  update profiles set cohort_id = cid where id = uid and cohort_id is null;
  return cid;
end $$;

create or replace function public.class_set_code(p_cohort uuid, p_code text)
returns void language plpgsql security definer set search_path to 'public' as $$
declare c text := upper(regexp_replace(trim(p_code),'\s+','','g'));
begin
  if not _owns(p_cohort) then raise exception 'not allowed'; end if;
  if c !~ '^[A-Z0-9_.!@#$%&*+=-]{4,20}$' then raise exception 'Code must be 4 to 20 letters, numbers or symbols'; end if;
  if exists(select 1 from invite_codes where upper(code)=c and cohort_id<>p_cohort) then raise exception 'That code is taken'; end if;
  update invite_codes set active=false where cohort_id=p_cohort and upper(code)<>c;
  if exists(select 1 from invite_codes where upper(code)=c) then update invite_codes set active=true where upper(code)=c;
  else insert into invite_codes(code,cohort_id,max_uses,uses,active,created_by) values (c,p_cohort,500,0,true,auth.uid()); end if;
end $$;

insert into class_members(user_id, cohort_id) select owner_id, id from cohorts where owner_id is not null on conflict do nothing;

create or replace function public.my_classes()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'avatar',c.avatar,'join_mode',c.join_mode,'owner', c.owner_id = auth.uid(), 'active', c.id = (select cohort_id from profiles where id = auth.uid()),
    'members',(select count(*) from class_members m where m.cohort_id=c.id),
    'pending',case when c.owner_id = auth.uid() then (select count(*) from join_requests j where j.cohort_id=c.id and j.status='pending') else 0 end,
    'code',case when c.owner_id = auth.uid() then (select i.code from invite_codes i where i.cohort_id=c.id and i.active order by i.created_at desc limit 1) else null end) order by c.created_at),'[]'::jsonb)
  from cohorts c where c.owner_id = auth.uid() or exists (select 1 from class_members m where m.cohort_id = c.id and m.user_id = auth.uid())
$$;

create or replace function public.class_detail(p_cohort uuid)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare r jsonb; adm boolean := _owns(p_cohort); own boolean := _is_owner(p_cohort);
begin
  if not adm and not exists(select 1 from class_members where user_id=auth.uid() and cohort_id=p_cohort) then raise exception 'not allowed'; end if;
  select jsonb_build_object('id',c.id,'name',c.name,'avatar',c.avatar,'join_mode',c.join_mode,'owner_id',c.owner_id,'me',auth.uid(),'is_admin',adm,'is_owner',own,
    'code',case when adm then (select i.code from invite_codes i where i.cohort_id=c.id and i.active order by i.created_at desc limit 1) end,
    'members',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'avatar',p.avatar,'xp',(select coalesce(sum(amount),0) from xp_events x where x.user_id=p.id),
       'admin',(p.id=c.owner_id or exists (select 1 from cohort_admins a where a.cohort_id=c.id and a.user_id=p.id)),'owner',(p.id=c.owner_id)) order by (p.id=c.owner_id) desc, (exists (select 1 from cohort_admins a where a.cohort_id=c.id and a.user_id=p.id)) desc, p.display_name)
       from class_members cm join profiles p on p.id=cm.user_id where cm.cohort_id=c.id),'[]'::jsonb),
    'requests',case when adm then coalesce((select jsonb_agg(jsonb_build_object('id',j.id,'name',p.display_name,'avatar',p.avatar) order by j.created_at) from join_requests j join profiles p on p.id=j.user_id where j.cohort_id=c.id and j.status='pending'),'[]'::jsonb) else '[]'::jsonb end)
  into r from cohorts c where c.id=p_cohort;
  return r;
end $$;

-- Every class, for the super admin.
create or replace function public.admin_classes()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not exists (select 1 from user_roles where user_id=auth.uid() and role='super_admin') then raise exception 'forbidden'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'avatar',c.avatar,'created',c.created_at,'owner',(select display_name from profiles where id=c.owner_id),'join_mode',c.join_mode,
    'code',(select i.code from invite_codes i where i.cohort_id=c.id and i.active order by i.created_at desc limit 1),
    'members',(select count(*) from class_members m where m.cohort_id=c.id)) order by c.created_at desc) from cohorts c),'[]'::jsonb);
end $$;

-- Notifications: who did it, which class, and whether a push went out.
alter table notifications add column if not exists actor_id uuid, add column if not exists cohort_id uuid, add column if not exists pushed boolean not null default true;
alter table notifications alter column pushed set default false;
create or replace function public._notif_enrich() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.actor_id is null then new.actor_id := auth.uid(); end if;
  if new.actor_id = new.user_id or new.kind = 'admin' then new.actor_id := null; end if;
  if new.cohort_id is null and new.kind in ('class','join_answer','join_request') then
    select c.id into new.cohort_id from cohorts c where position(c.name in coalesce(new.title,'')||' '||coalesce(new.body,'')) > 0 order by length(c.name) desc limit 1;
  end if;
  return new;
end $$;
drop trigger if exists notif_enrich on notifications;
create trigger notif_enrich before insert on notifications for each row execute function public._notif_enrich();

create or replace function public.my_notifications()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  with n as (select * from notifications where user_id = auth.uid() order by created_at desc limit 50)
  select jsonb_build_object(
    'items', coalesce((select jsonb_agg(jsonb_build_object('id',n.id,'kind',n.kind,'title',n.title,'body',n.body,'link',n.link,'request_id',n.request_id,'read',n.read,'created_at',n.created_at,
        'actor_name',p.display_name,'actor_username',p.username,'actor_avatar',p.avatar,'cohort_id',n.cohort_id) order by n.created_at desc) from n left join profiles p on p.id=n.actor_id),'[]'::jsonb),
    'classes', coalesce((select jsonb_object_agg(c.id::text, jsonb_build_object('name',c.name,'avatar',c.avatar)) from cohorts c where c.id in (select cohort_id from n where cohort_id is not null)),'{}'::jsonb));
$$;
create or replace function public.my_unread_notifications()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',n.id,'title',n.title,'body',n.body,'link',n.link,'actor_avatar',p.avatar,'actor_name',p.display_name,'cohort_id',n.cohort_id) order by n.created_at),'[]'::jsonb)
  from notifications n left join profiles p on p.id=n.actor_id where n.user_id=auth.uid() and not n.read and n.created_at > now() - interval '2 days';
$$;

-- Push queue: anything not yet pushed, with the person's subscriptions. Guarded by the same secret as the daily reminder.
create or replace function public.push_pending(p_secret text)
returns table(nid uuid, title text, body text, link text, endpoint text, p256dh text, auth text)
language plpgsql security definer set search_path to 'public' as $$
begin
  if p_secret is distinct from (select v from app_secrets where k='cron') then raise exception 'no'; end if;
  return query select n.id, n.title, n.body, coalesce(n.link,'/notifications'), s.endpoint, s.p256dh, s.auth
    from notifications n join push_subscriptions s on s.user_id=n.user_id where not n.pushed and n.created_at > now() - interval '1 day';
end $$;
create or replace function public.push_mark(p_secret text)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if p_secret is distinct from (select v from app_secrets where k='cron') then raise exception 'no'; end if;
  update notifications set pushed = true where not pushed;
end $$;
revoke all on function public.push_pending(text), public.push_mark(text) from public;
grant execute on function public.push_pending(text), public.push_mark(text) to anon, authenticated;

-- Admin reset also tells the person.
create or replace function public.admin_reset_user(p_user uuid, p_what text default 'all')
returns void language plpgsql security definer set search_path to 'public' as $$
declare t text;
  xp_tables text[] := array['xp_events','daily_activity','practice_log','league_state','streak_freeze_days'];
  all_tables text[] := array['quiz_attempts','quiz_sessions','quiz_violations','answer_log','lesson_progress','section_progress','check_progress','legendary_done','library_progress','library_totals','usage_minutes','user_achievements','chest_claims'];
begin
  if not public.is_admin() then raise exception 'Administrators only'; end if;
  perform public._admin_claim();
  foreach t in array xp_tables loop execute format('delete from public.%I where user_id = $1', t) using p_user; end loop;
  update public.streak_state set freezes = 0, awarded_upto = 0, seen = 0, saved_days = 0, earned_new = false where user_id = p_user;
  if p_what = 'all' then
    foreach t in array all_tables loop execute format('delete from public.%I where user_id = $1', t) using p_user; end loop;
    update public.wallet set gems = 0, gold = 0 where user_id = p_user;
  end if;
  insert into notifications(user_id, kind, title, body, link) values (p_user, 'admin', case when p_what = 'all' then 'Your account was reset' else 'Your streak and XP were reset' end,
    'An administrator reset your progress. Contact your course team if this is a surprise.', '/learn');
end $$;
