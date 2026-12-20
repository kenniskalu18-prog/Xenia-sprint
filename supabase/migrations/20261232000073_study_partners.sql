-- Reading / accountability partners: two friends share a study plan, each ticks sessions, the other is told.
create table if not exists public.study_partners (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references public.profiles(id) on delete cascade,
  b uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','active')),
  plan jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (a, b), check (a <> b)
);
create table if not exists public.partner_ticks (
  partner_id uuid not null references public.study_partners(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  day date not null, session text not null,
  primary key (partner_id, user_id, day, session)
);
alter table public.study_partners enable row level security;
alter table public.partner_ticks enable row level security;

create or replace function public.partner_invite(p_to uuid, p_plan jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); pid uuid; nm text;
begin
  if me is null then raise exception 'Sign in first'; end if;
  if jsonb_typeof(p_plan) <> 'array' or jsonb_array_length(p_plan) = 0 or jsonb_array_length(p_plan) > 40 or length(p_plan::text) > 40000 then raise exception 'Pick between 1 and 40 sessions'; end if;
  if not exists (select 1 from follows where follower = me and followee = p_to) then raise exception 'Follow them first'; end if;
  if exists (select 1 from user_blocks b where (b.blocker = p_to and b.blocked = me) or (b.blocker = me and b.blocked = p_to)) then raise exception 'You cannot invite them'; end if;
  if exists (select 1 from study_partners where (a = me and b = p_to) or (a = p_to and b = me)) then raise exception 'You already have a plan with them'; end if;
  if (select count(*) from study_partners where a = me or b = me) >= 10 then raise exception 'That is the most partners at once'; end if;
  insert into study_partners(a, b, plan) values (me, p_to, p_plan) returning id into pid;
  select display_name into nm from profiles where id = me;
  insert into notifications(user_id, kind, title, body, link, actor_id) values (p_to, 'partner', coalesce(nm,'A friend') || ' wants to read with you', 'Study the same plan and tick it off together.', '/planner/partners', me);
  return pid;
end $$;

create or replace function public.partner_respond(p_id uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); r study_partners%rowtype; nm text;
begin
  select * into r from study_partners where id = p_id and b = me and status = 'pending';
  if not found then return; end if;
  if not p_accept then delete from study_partners where id = p_id; return; end if;
  update study_partners set status = 'active' where id = p_id;
  select display_name into nm from profiles where id = me;
  insert into notifications(user_id, kind, title, body, link, actor_id) values (r.a, 'partner', coalesce(nm,'Your friend') || ' joined your reading plan', 'You can now see each other tick sessions off.', '/planner/partners', me);
end $$;

create or replace function public.partner_end(p_id uuid) returns void
language sql security definer set search_path = public as $$
  delete from study_partners where id = p_id and (a = auth.uid() or b = auth.uid());
$$;

create or replace function public.partner_tick(p_id uuid, p_day date, p_session text, p_on boolean) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); r study_partners%rowtype; nm text; goal text; other uuid;
begin
  select * into r from study_partners where id = p_id and status = 'active' and (a = me or b = me);
  if not found then return; end if;
  if p_day > current_date + 1 or p_day < current_date - 8 then return; end if;
  if not p_on then delete from partner_ticks where partner_id = p_id and user_id = me and day = p_day and session = p_session; return; end if;
  insert into partner_ticks(partner_id, user_id, day, session) values (p_id, me, p_day, left(p_session, 20)) on conflict do nothing;
  if not found then return; end if;
  other := case when r.a = me then r.b else r.a end;
  if not exists (select 1 from notifications where user_id = other and actor_id = me and kind = 'partner_tick' and created_at > now() - interval '3 hours') then
    select display_name into nm from profiles where id = me;
    goal := coalesce(r.plan -> (case when p_session ~ '^[0-9]+$' then p_session::int else 0 end) ->> 'goal', '');
    insert into notifications(user_id, kind, title, body, link, actor_id) values (other, 'partner_tick', coalesce(nm,'Your partner') || ' just studied', case when goal <> '' then left(goal, 80) else 'Your turn?' end, '/planner/partners', me);
  end if;
end $$;

create or replace function public.partner_list() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', s.id, 'status', s.status, 'mine', s.a = auth.uid(), 'plan', s.plan,
    'other', jsonb_build_object('id', p.id, 'name', p.display_name, 'username', p.username, 'avatar', p.avatar),
    'ticks', coalesce((select jsonb_agg(jsonb_build_object('u', t.user_id, 'day', t.day, 's', t.session)) from partner_ticks t where t.partner_id = s.id and t.day >= current_date - 7), '[]'::jsonb)
  ) order by s.created_at desc), '[]'::jsonb)
  from study_partners s join profiles p on p.id = case when s.a = auth.uid() then s.b else s.a end
  where s.a = auth.uid() or s.b = auth.uid();
$$;
grant execute on function public.partner_invite(uuid, jsonb), public.partner_respond(uuid, boolean), public.partner_end(uuid), public.partner_tick(uuid, date, text, boolean), public.partner_list() to authenticated;
