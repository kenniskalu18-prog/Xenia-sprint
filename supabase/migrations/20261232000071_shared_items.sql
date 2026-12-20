create table if not exists public.shared_items (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references public.profiles(id) on delete cascade,
  to_user uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('book','note','timetable')),
  title text not null,
  payload jsonb not null,
  accepted boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists shared_items_to on public.shared_items(to_user, created_at desc);
alter table public.shared_items enable row level security;

create or replace function public.share_item(p_to uuid[], p_kind text, p_title text, p_payload jsonb) returns int
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); t uuid; n int := 0; sid uuid; nm text; lbl text;
begin
  if me is null then raise exception 'Sign in first'; end if;
  if p_kind not in ('book','note','timetable') then raise exception 'Bad kind'; end if;
  if length(p_payload::text) > 800000 then raise exception 'That is too big to send'; end if;
  if (select count(*) from shared_items where from_user = me and created_at > now() - interval '1 hour') > 40 then raise exception 'Slow down a little'; end if;
  select display_name into nm from profiles where id = me;
  lbl := case p_kind when 'book' then 'a notebook' when 'note' then 'a note' else 'a timetable' end;
  foreach t in array p_to loop
    if t = me then continue; end if;
    if not exists (select 1 from follows where follower = me and followee = t) then continue; end if;
    if exists (select 1 from user_blocks b where (b.blocker=t and b.blocked=me) or (b.blocker=me and b.blocked=t)) then continue; end if;
    insert into shared_items(from_user,to_user,kind,title,payload) values (me,t,p_kind,left(p_title,80),p_payload) returning id into sid;
    insert into notifications(user_id,kind,title,body,link,actor_id) values (t,'share', coalesce(nm,'A friend')||' sent you '||lbl, left(p_title,80), '/shared/'||sid, me);
    n := n + 1;
  end loop;
  return n;
end $$;
grant execute on function public.share_item(uuid[], text, text, jsonb) to authenticated;

create or replace function public.shared_get(p_id uuid) returns jsonb
language sql security definer set search_path = public stable as $$
  select jsonb_build_object('id',s.id,'kind',s.kind,'title',s.title,'payload',s.payload,'accepted',s.accepted,'from_name',p.display_name,'from_username',p.username)
  from shared_items s join profiles p on p.id = s.from_user where s.id = p_id and s.to_user = auth.uid();
$$;
grant execute on function public.shared_get(uuid) to authenticated;

create or replace function public.shared_accept(p_id uuid) returns void
language sql security definer set search_path = public as $$
  update shared_items set accepted = true where id = p_id and to_user = auth.uid();
$$;
grant execute on function public.shared_accept(uuid) to authenticated;
